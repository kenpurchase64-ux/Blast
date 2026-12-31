# TideTrail phone-dev launcher
# Starts the backend API, the exported website server and Cloudflare tunnels,
# waits for tunnel URLs, syncs frontend/.env + re-exports when the API host
# changes, and prints phone-ready URLs + QR codes.
#
#   Run:            powershell -ExecutionPolicy Bypass -File _phone_dev.ps1
#   Stop services:  powershell -ExecutionPolicy Bypass -File _phone_dev.ps1 -Stop
param(
  [switch]$Stop,
  [switch]$NoWait
)
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$cf = Join-Path $root '_cloudflared.exe'

if ($Stop) {
  Get-Process _cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force
  foreach ($p in 3000, 3001, 8081) {
    netstat -ano | Select-String ":$p\s" | Select-String 'LISTENING' | ForEach-Object {
      $procId = ($_.Line.Trim() -split '\s+')[-1]
      if ($procId -match '^\d+$') { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue }
    }
  }
  Write-Host 'All TideTrail dev services stopped.'
  exit 0
}

# 1) Free our ports from any stale listeners.
foreach ($p in 3000, 3001, 8081) {
  netstat -ano | Select-String ":$p\s" | Select-String 'LISTENING' | ForEach-Object {
    $procId = ($_.Line.Trim() -split '\s+')[-1]
    if ($procId -match '^\d+$') { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue }
  }
}

# 2) Backend API (built output). Rebuild if dist is missing.
if (-not (Test-Path (Join-Path $root 'backend\dist\main.js'))) {
  Write-Host 'Building backend...'
  Push-Location (Join-Path $root 'backend'); npm run build 2>&1 | Out-Host; Pop-Location
}
Start-Process node -ArgumentList 'dist/main.js' -WorkingDirectory (Join-Path $root 'backend') `
  -WindowStyle Hidden -PassThru `
  -RedirectStandardOutput (Join-Path $root '_pd_api.log') -RedirectStandardError (Join-Path $root '_pd_api_err.log') | Out-Null

# 3) Exported website server (frontend/dist).
Start-Process node -ArgumentList '_serve_static.js' -WorkingDirectory $root `
  -WindowStyle Hidden -PassThru `
  -RedirectStandardOutput (Join-Path $root '_pd_site.log') -RedirectStandardError (Join-Path $root '_pd_site_err.log') | Out-Null

# 4) Cloudflare quick tunnels for API + site.
Start-Process $cf -ArgumentList 'tunnel', '--url', 'http://localhost:3000', '--no-autoupdate' `
  -WindowStyle Hidden -PassThru `
  -RedirectStandardOutput (Join-Path $root '_pd_t_api.log') -RedirectStandardError (Join-Path $root '_pd_t_api_e.log') | Out-Null
Start-Process $cf -ArgumentList 'tunnel', '--url', 'http://localhost:3001', '--no-autoupdate' `
  -WindowStyle Hidden -PassThru `
  -RedirectStandardOutput (Join-Path $root '_pd_t_site.log') -RedirectStandardError (Join-Path $root '_pd_t_site_e.log') | Out-Null

function Get-TunnelUrl([string[]]$files) {
  foreach ($f in $files) {
    $raw = Get-Content $f -Raw -ErrorAction SilentlyContinue
    if ($raw) {
      $u = [regex]::Match($raw, 'https://[a-z0-9-]+\.trycloudflare\.com').Value
      if ($u) { return $u }
    }
  }
  return $null
}

Write-Host 'Waiting for tunnel URLs...'
$apiUrl = $null; $siteUrl = $null
foreach ($i in 1..40) {
  Start-Sleep -Seconds 3
  if (-not $apiUrl) { $apiUrl = Get-TunnelUrl @((Join-Path $root '_pd_t_api.log'), (Join-Path $root '_pd_t_api_e.log')) }
  if (-not $siteUrl) { $siteUrl = Get-TunnelUrl @((Join-Path $root '_pd_t_site.log'), (Join-Path $root '_pd_t_site_e.log')) }
  if ($apiUrl -and $siteUrl) { break }
}
Write-Host "API tunnel : $apiUrl"
Write-Host "Site tunnel: $siteUrl"
if (-not $apiUrl -or -not $siteUrl) { Write-Host 'Tunnels failed to register - check the _pd_t_*.log files.' }

# 5) Wait until each URL actually resolves (DNS propagation can lag).
if ($siteUrl) {
  Write-Host 'Waiting for the site tunnel to go live...'
  foreach ($i in 1..40) {
    Start-Sleep -Seconds 6
    try {
      $r = Invoke-WebRequest ($siteUrl + '/marketplace') -TimeoutSec 15 -UseBasicParsing
      if ($r.StatusCode -eq 200) { Write-Host 'Site tunnel is LIVE.'; break }
    } catch { }
  }
}

# 6) Keep frontend/.env pointing at the live API tunnel; re-export when it changes.
if ($apiUrl) {
  $envPath = Join-Path $root 'frontend\.env'
  $envText = Get-Content $envPath -Raw
  if (-not $envText.Contains($apiUrl)) {
    Write-Host 'API tunnel host changed - updating .env and re-exporting the site...'
    ($envText -replace 'EXPO_PUBLIC_API_URL=https://[a-z0-9-]+\.trycloudflare\.com', "EXPO_PUBLIC_API_URL=$apiUrl") |
      Set-Content $envPath -NoNewline
    Push-Location (Join-Path $root 'frontend')
    npx expo export --platform web 2>&1 | Select-Object -Last 3 | Out-Host
    Pop-Location
  } else {
    Write-Host '.env already points at the live API tunnel.'
  }
}

# 7) QR codes for the phone.
if ($siteUrl) {
  qrcode $siteUrl -o (Join-Path $root '_qr_site.png') --width 400
  Write-Host "Scan _qr_site.png or open: $siteUrl"
}

Write-Host ''
Write-Host 'TideTrail phone dev is running. Keep this window open (services keep running).'
Write-Host 'Stop everything later:  powershell -ExecutionPolicy Bypass -File _phone_dev.ps1 -Stop'
if (-not $NoWait) { while ($true) { Start-Sleep -Seconds 60 } }