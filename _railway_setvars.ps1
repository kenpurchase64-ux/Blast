# Pushes every variable from backend/.env into the linked Railway project
# (skips comments, empty values, and PORT - Railway injects its own).
# Also sets NODE_ENV and CORS_ORIGINS.
#
# ORDER MATTERS: run this AFTER the first `railway up` (the first deploy
# creates the service; variables need a service to attach to).
#   powershell -ExecutionPolicy Bypass -File _railway_setvars.ps1
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location (Join-Path $root 'backend')

Write-Host 'Setting NODE_ENV=production'
railway variables --set 'NODE_ENV=production'

Write-Host 'Setting CORS_ORIGINS'
railway variables --set 'CORS_ORIGINS=https://tidetrailapp.app,https://tidetrailapp.com'

foreach ($line in Get-Content (Join-Path $root 'backend\.env')) {
  if ($line -match '^\s*#') { continue }
  if ($line -notmatch '=') { continue }
  $k = ($line -split '=', 2)[0].Trim()
  $v = ($line -split '=', 2)[1].Trim()
  if (-not $k -or -not $v) { continue }
  if ($k -eq 'PORT') { continue }
  Write-Host "Setting $k"
  railway variables --set ('{0}={1}' -f $k, $v)
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "Failed to set $k - if the message says 'Project has no services', run 'railway up' once first, then re-run this script"
  }
}

Write-Host ''
Write-Host 'Done. Next steps (from backend/):'
Write-Host '  railway up        # deploys the backend'
Write-Host '  railway domain    # generates your public https URL'
Pop-Location