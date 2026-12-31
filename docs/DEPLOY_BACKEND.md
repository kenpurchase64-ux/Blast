# Deploying the TideTrail Backend

The API (`backend/`) is provider-neutral: one Dockerfile, one production
start command (`npm run start:prod`), no platform-specific code. Pick any of
the three options below — all result in a public `https://…` URL for the API.

## What the service needs (env variables, set in the provider's dashboard)

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key (recommended) |
| `STRIPE_SECRET_KEY` | *(later)* required when payments go live |
| `STRIPE_WEBHOOK_SECRET` | *(later)* set when the Stripe webhook is configured |
| `CORS_ORIGINS` | `https://tidetrailapp.app,https://tidetrailapp.com` *(add your final site origin)* |
| `PORT` | usually injected by the platform; the app also defaults to 3000 |
| `NODE_ENV` | `production` |

Copy the values from `backend/.env` (never commit them to git). Supabase data
stays where it is — the hosted API talks to the same project, so nothing is
migrated.

Region: pick **EU (London/Frankfurt/Paris)** — closest to a UK-registered
business and fine for Stripe UK.

## Option A — Railway (recommended, ~$5/mo, no cold starts)

Dashboard route: `railway.app` → New Project → Deploy from GitHub repo →
select this repo → **Settings → Root Directory = `backend`** → Variables tab:
add the table above → Deploy. Railway injects `PORT`; the app respects it.

CLI route (no GitHub needed) — note the order: `railway up` first creates the
service; variables come after:

```bash
npm i -g @railway/cli
railway login
cd backend
railway init --name tidetrail-api
railway up            # first deploy - creates the SERVICE (may boot without
                      # env vars and crash; that is expected and fine)
railway variables --set "NODE_ENV=production" "CORS_ORIGINS=https://tidetrailapp.app"
railway variables --set "SUPABASE_URL=…" "SUPABASE_ANON_KEY=…" "SUPABASE_SERVICE_ROLE_KEY=…"
                      # variable changes trigger an automatic redeploy
railway domain        # generates the public https://…up.railway.app URL
```

(On Windows, `_railway_setvars.ps1` at the repo root does the variable block
automatically from `backend/.env` — run it after the first `railway up`.)

## Option B — Render (free tier available; spins down when idle)

Dashboard: `render.com` → New → Web Service → connect the repo →
**Root Directory `backend`**, Runtime **Docker** (uses `backend/Dockerfile`) —
or Runtime **Node**: Build `npm ci && npm run build`, Start `npm run start:prod`.
Add the env variables → Create Service → note the `https://…onrender.com` URL.
Free tier sleeps after 15 min idle; the first request then takes ~30 s —
fine for testing, not for launch.

## Option C — Fly.io (more control)

```bash
npm i -g @fly-cli/flyctl   # or install per fly.io docs
cd backend
fly launch --dockerfile    # accept defaults, choose EU region
fly secrets set SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_SERVICE_ROLE_KEY=… NODE_ENV=production
fly deploy
fly status                 # shows the https://…fly.dev URL
```

## Verify the deployment

```bash
curl https://<your-api-url>/health
# {"status":"ok","service":"adventure-share-api","database":"up",…}
curl https://<your-api-url>/marketplace/count
# {"total":6}  ← live Supabase data through the public API
```

## Then wire the frontend (next step after hosting)

1. Set the site's API target to the public URL and re-export:
   `frontend/.env` → `EXPO_PUBLIC_API_URL=https://<your-api-url>` →
   `cd frontend && npx expo export --platform web`
2. Deploy the site itself with `eas deploy --prod` (per AGENTS.md: privacy
   policy is unchanged by this — accounts/bookings were already covered —
   but confirm before the first production deploy).
3. Re-add the phone home-screen icon once — it then points at the permanent
   domain and never needs reinstalling.

## Security notes

- Secrets live only in the provider's env settings — never in git.
- `CORS_ORIGINS` restricts which sites may call the API; without it the API
  prints a production warning and stays open (handy for the first deploy).
- Stripe webhook signature verification is already wired (`rawBody: true`);
  it activates the moment `STRIPE_WEBHOOK_SECRET` is set and Stripe is
  pointed at `https://<your-api-url>/stripe/webhook`.
