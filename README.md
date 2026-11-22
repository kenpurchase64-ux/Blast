# AdventureShare

A marketplace for renting adventure gear — with a **manufacturer portal**, **booking & pricing engine**, **campaigns/discounts**, **logistics marketplace**, and **Stripe payments**.

| Layer    | Stack                                                                  |
| -------- | ---------------------------------------------------------------------- |
| Mobile   | Expo (React Native) + React Navigation + Stripe React Native           |
| API      | NestJS (TypeScript) + Supabase JS + Stripe                             |
| Database | Supabase (Postgres, Auth, Storage)                                     |

## Repository layout

```
backend/    NestJS API (15 feature modules: auth, booking, gear, marketplace,
            campaigns, pricing, inventory, logistics, fleet, manufacturer portal,
            profiles, leads, stripe, storage, health)
frontend/   Expo React Native app (marketplace, booking flow, logistics,
            manufacturer portal, campaign management)
docs/       (reserved for docs)
```

## Prerequisites

- Node.js 18+
- npm 9+
- A Supabase project (URL + anon key; service-role key recommended for the API)
- A Stripe account (test keys are fine for development)

## 1. Backend setup

```bash
cd backend
npm install
copy .env.example .env     # then fill in SUPABASE_URL, SUPABASE_ANON_KEY,
                           # SUPABASE_SERVICE_ROLE_KEY (recommended), STRIPE_SECRET_KEY
npm run start:dev          # serves on http://localhost:3000
```

Environment variables (`backend/.env`):

| Variable                    | Purpose                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `SUPABASE_URL`              | Supabase project URL                                           |
| `SUPABASE_ANON_KEY`         | Supabase anon key                                              |
| `SUPABASE_SERVICE_ROLE_KEY` | *Recommended*: lets the API bypass RLS for trusted writes       |
| `STRIPE_SECRET_KEY`         | Creates PaymentIntents when bookings are made                   |
| `STRIPE_WEBHOOK_SECRET`     | Verifies Stripe webhook signatures (`POST /stripe/webhook`)     |
| `PORT`                      | API port (default 3000)                                         |

Apply the SQL migrations under `backend/migrations/` in the Supabase SQL editor
(`fix_gear_table.sql`, `20261102_create_campaign_rpc.sql`).

## 2. Frontend setup

```bash
cd frontend
npm install
npm start                  # Expo dev server (press i/a for iOS/Android, w for web)
```

Environment variables (`frontend/.env`) — `EXPO_PUBLIC_*` are inlined at bundle time:

| Variable                        | Purpose                              |
| ------------------------------- | ------------------------------------ |
| `EXPO_PUBLIC_API_URL`           | NestJS API base URL (default `http://localhost:3000`) |
| `EXPO_PUBLIC_SUPABASE_URL`      | Supabase project URL                 |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key                    |
| `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key          |

> **Note for Android emulators:** `localhost` inside the emulator refers to the
> emulator itself. Use `http://10.0.2.2:3000` as `EXPO_PUBLIC_API_URL` when
> running on the Android emulator.

## Key API endpoints

| Area           | Endpoints                                                                 |
| -------------- | ------------------------------------------------------------------------- |
| Health         | `GET /health`                                                             |
| Auth           | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (Bearer token)  |
| Marketplace    | `GET /marketplace/discovery`, `GET /marketplace/price-preview`            |
| Gear           | `GET /gear`, `GET /gear/search`, `POST /gear` (host/manufacturer roles)   |
| Booking        | `POST /booking`, `GET /booking/search`, `PATCH /booking/:id/status`       |
| Campaigns      | `POST /manufacturer/portal/campaigns/:manufacturerId`, plus mapping routes under `/campaigns/:manufacturerId/:campaignId/gear` |
| Inventory      | `POST /inventory/batches/upload`, `/inventory/contracts`                  |
| Logistics      | `GET /logistics/pending`, `POST /logistics/accept`, `GET /logistics/requests/:id` |
| Fleet          | `GET /fleet/stats`, `GET /fleet/items`                                    |
| Payments       | `POST /stripe/webhook` (signature-verified)                               |

Role-protected endpoints (`host`, `manufacturer`) read the Supabase JWT from the
`Authorization: Bearer <token>` header; the role is resolved from the user's row
in the `profiles` table.

## Verification

```bash
cd backend  && npm run build      # compiles the API
cd frontend && npm run typecheck  # type-checks the app
curl http://localhost:3000/health # {"status":"ok","database":"up",...}
```

## Security rules

Secrets must **never** be hardcoded into source files — especially frontend files:

| Material                                        | Where it may live                       |
| ----------------------------------------------- | --------------------------------------- |
| `TOGETHER_API_KEY` (or any LLM provider key)     | `backend/.env` only — read via `ConfigService` |
| Supabase `sb_secret_…` / `SUPABASE_SERVICE_ROLE_KEY` | `backend/.env` only                |
| Stripe secret keys (`sk_live_…` / `sk_test_…`)   | `backend/.env` only                     |
| Supabase **anon** key / Stripe **publishable** key | `frontend/.env` via `EXPO_PUBLIC_*` (public by design) |

- Frontend code must reference secrets **only** through `process.env.EXPO_PUBLIC_*`.
- Real env files are gitignored (`.gitignore` covers `backend/.env`, `frontend/.env`);
  only `*.env.example` placeholders are committed.
- Verify compliance before committing:

```bash
node scripts/check-secrets.js   # exit 1 if any secret is hardcoded in source
```


## Current status / known limitations

- **Supabase connectivity**: the project URL in `backend/.env`
  (`https://lopgolvewlpykwpeutxu.supabase.co`) currently fails DNS resolution
  (`ENOTFOUND`) even though `supabase.co` itself is reachable. The project was
  likely **deleted or the reference changed** — log into the Supabase dashboard,
  confirm/create the project, and update `SUPABASE_URL`, `SUPABASE_ANON_KEY`
  and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env` (and `frontend/.env`).
  Once the URL is valid, `GET /health` should report `"database": "up"`.
- Booking payments use Stripe test flow (`confirmPayment` with the client
  secret returned by `POST /booking`); Connect-based split payouts are stubbed.
- `user_id` for bookings currently comes from the client; wire it to the
  authenticated user (`req.user.id`) once an auth context is added to the app.
- The gear location search relies on the `filter_gear_by_location` RPC — create
  it in Supabase if GPS search returns errors.

