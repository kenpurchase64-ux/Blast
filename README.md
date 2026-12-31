# Tide & Trail (TideTrail)

TideTrail is a marketplace for adventure and sports gear — **land and water** — built around three objectives:

1. **Rent & plan** — travellers and locals find, plan and book adventure gear (kayaks, paddleboards, bikes, camping kit), licensed boat excursions, guided trail hikes and specialist instruction — hourly to monthly, delivery included.
2. **Equipment timeshare for manufacturers** — manufacturers place *new* equipment into the rental pool and earn a return from many customers over the equipment's life, instead of a single sale.
3. **Business-in-a-box** — a platform to start full-time or part-time businesses in equipment hire, skill instruction and skilled guide services — discovery, booking, pricing, payments and scheduling handled for you.

A **manufacturer portal**, **booking & pricing engine**, **campaigns/discounts**, **logistics marketplace**, and **Stripe payments** power it.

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

> **Where commands run:** everything shown as `node …` in this README executes in
> **your local terminal** (VS Code → Terminal, from this repo's root folder).
> The **Supabase SQL Editor** (web dashboard) only ever receives SQL — never
> shell commands.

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

> **Tip — switching projects:** to point the app at a (new or restored)
> Supabase project without hand-editing env files, run:
>
> ```bash
> node scripts/set-supabase-env.js --url https://<ref>.supabase.co --anon <anon-key> --service <service-role-key>
> ```
>
> It writes only the gitignored `backend/.env` and `frontend/.env`, refuses the
> known-dead project ref, and never puts keys in git or source.

Apply the SQL migrations in the **Supabase SQL Editor** (Dashboard → SQL Editor → New query → paste → Run), in this order:

1. `backend/migrations/20261122_initial_schema.sql` — all 11 tables, indexes, `updated_at` triggers, the `filter_gear_by_location` + `create_campaign_with_mappings` RPCs, the auth→profile trigger, RLS policies, and the public `equipment_images` storage bucket
2. `backend/migrations/20261122_seed_demo_data.sql` — demo manufacturer + 6 gear items + an active campaign + fleet items + delivery partners + leads (so the marketplace renders immediately)
3. `backend/migrations/fix_gear_table.sql` and `backend/migrations/20261102_create_campaign_rpc.sql` — legacy migrations; already superseded by (1), only needed on a pre-existing database

**Alternative — apply from the terminal** (no copy-paste). Two supported forms:

```bash
# Form A — paste the dashboard URI (may still contain [YOUR-PASSWORD]) + the raw password:
node backend/scripts/apply-schema.js "postgresql://postgres.<ref>:[YOUR-PASSWORD]@aws-0-<region>.pooler.supabase.com:5432/postgres" --password "<db-password>"

# Form B — build from parts:
node backend/scripts/apply-schema.js --ref <project-ref> --password "<db-password>" --host "aws-0-<region>.pooler.supabase.com"
```

- Add `--seed` to also load demo data (skip it if your project already holds
  data — the schema is additive and never touches existing rows)
- The password is URL-encoded automatically, so special characters are safe
- The script refuses the paused/wrong project (`lopgolvewlpykwpeutxu`), refuses
  placeholder values like `YOUR-REF`, tolerates en-dashes pasted from chat, and
  prints the resulting table list + gear row count as verification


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

CI runs the same checks (backend build, frontend typecheck, secret scan) on
every push — see `.github/workflows/ci.yml`. To also run the secret scan
before every local commit:

```bash
git config core.hooksPath .githooks
```

## Documentation

- **[docs/BUSINESS_ANALYSIS.md](docs/BUSINESS_ANALYSIS.md)** — market, users,
  competition, unit economics, seasonality, go-to-market, risks & KPIs
  *(Mauritius home market)*
- **[docs/PAYMENTS_STRATEGY.md](docs/PAYMENTS_STRATEGY.md)** — banking and
  payment-provider strategy for a Mauritius-based founder, including the
  single-merchant-account insight and phased gateway plan
- **[docs/BUSINESS_ANALYSIS_USA_UK_AU.md](docs/BUSINESS_ANALYSIS_USA_UK_AU.md)**
  — expansion analysis for the US, UK & Australia markets
- **[docs/PAYMENTS_STRATEGY_USA_UK_AU.md](docs/PAYMENTS_STRATEGY_USA_UK_AU.md)**
  — entity + Stripe Connect strategy for the US, UK & Australia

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

- **Supabase project**: two projects were accidentally created; the wrong one
  (`lopgolvewlpykwpeutxu`) has been **deleted** — the kept project
  (`fffoikntlpjnzdnxbrvc`) is canonical and contains all live data. The
  `set-supabase-env.js` / `apply-schema.js` scripts still refuse the deleted
  ref as a tripwire.
- The full database schema now lives in
  `backend/migrations/20261122_initial_schema.sql` (+ demo data in
  `20261122_seed_demo_data.sql`) — run both in the Supabase SQL Editor.
- Auth is wired end-to-end: register/login screens (with role selection and
  AsyncStorage session persistence), JWT attached to every API call
  (fetch + axios), role-protected backend routes enforced, and bookings use
  the signed-in user's id (guests book with a null `user_id`).
- Booking payments use Stripe test flow (`confirmPayment` with the client
  secret returned by `POST /booking`); Connect-based split payouts are stubbed.
- **Website mirrors the app's customer flow**: `/marketplace` (browse, search,
  filters, sort, pagination), `/gear/[id]` (detail, calendar date-range,
  logistics options, price estimate, booking incl. guest checkout), `/login`,
  `/register` (role selection) and `/bookings` (my bookings + cancel). They
  reuse the same services/hooks (`useMarketplaceData`, `bookingService`,
  `AuthContext`) as the app. Card checkout is pending the Stripe launch on
  both platforms. Live data on the deployed site needs the API at a public
  `EXPO_PUBLIC_API_URL` (backend hosting is the pending decision).
- The gear location search uses the `filter_gear_by_location` RPC — included
  in the initial schema migration.


