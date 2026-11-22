-- ============================================================================
-- AdventureShare — consolidated initial schema
-- Run this FIRST in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- then run 20261122_seed_demo_data.sql.
--
-- Notes:
--  * Idempotent-ish: safe to re-run (IF NOT EXISTS / DROP IF EXISTS / ON CONFLICT).
--  * The backend is a trusted server: with SUPABASE_SERVICE_ROLE_KEY set it
--    bypasses RLS entirely. RLS below still protects direct client access.
--  * profiles.id is intentionally NOT foreign-keyed to auth.users so demo data
--    can be seeded via SQL. A trigger (bottom of this file) keeps profiles in
--    sync whenever a real user signs up through Supabase Auth.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key default gen_random_uuid(),
  email       text unique,
  full_name   text,
  bio         text,
  avatar_url  text,
  role        text not null default 'renter'
              check (role in ('renter','host','delivery_partner','manufacturer')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. gear (marketplace listings; hosts and manufacturers)
-- ----------------------------------------------------------------------------
create table if not exists public.gear (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  model           text,
  description     text,
  category        text,                       -- 'Kayaks', 'Paddleboards', 'Other'
  location_name   text,
  latitude        double precision,           -- used by filter_gear_by_location RPC
  longitude       double precision,
  provider_type   text not null default 'host'
                  check (provider_type in ('host','manufacturer')),
  listing_type    text not null default 'standard'
                  check (listing_type in ('standard','try_out','lease')),
  condition       text not null default 'new'
                  check (condition in ('new','used','well_used')),
  status          text not null default 'available'
                  check (status in ('available','rented','maintenance','inactive')),
  is_available    boolean not null default true,
  is_large_item   boolean not null default false,   -- triggers logistics flow
  price_per_hour  numeric(10,2) not null default 0,
  price_per_day   numeric(10,2) not null default 0,
  price_per_week  numeric(10,2) not null default 0,
  price_per_month numeric(10,2) not null default 0,
  try_out_price   numeric(10,2) not null default 0,
  free_hours      integer not null default 2,       -- free-window used by estimates
  image_url       text,
  image_urls      text[] default '{}',
  manufacturer_id uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. bookings
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id                       uuid primary key default gen_random_uuid(),
  gear_id                  uuid not null references public.gear(id) on delete cascade,
  user_id                  uuid references public.profiles(id) on delete set null,
  start_date               timestamptz not null,
  end_date                 timestamptz not null,
  total_price              numeric(10,2) not null default 0,
  delivery_fee             numeric(10,2) not null default 0,
  status                   text not null default 'pending'
                           check (status in ('pending','confirmed','active','completed','cancelled')),
  logistics_type           text not null default 'standard',
  requires_trailer         boolean not null default false,
  is_large_item            boolean not null default false,
  stripe_payment_intent_id text,
  metadata                 jsonb,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. campaigns + gear mappings (manufacturer promotions)
-- ----------------------------------------------------------------------------
create table if not exists public.campaigns (
  id                  uuid primary key default gen_random_uuid(),
  manufacturer_id     uuid not null references public.profiles(id) on delete cascade,
  name                text not null,
  description         text,
  start_date          timestamptz,
  end_date            timestamptz,
  campaign_type       text check (campaign_type in ('free_trial','discount','seasonal')),
  is_active           boolean not null default false,
  discount_percentage numeric(5,2) not null default 0
                      check (discount_percentage between 0 and 100),
  free_duration_hours numeric(6,2) not null default 0,
  status              text not null default 'draft'
                      check (status in ('draft','active','completed','paused')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists public.campaign_gear_mapping (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  gear_id     uuid not null references public.gear(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (campaign_id, gear_id)
);

-- ----------------------------------------------------------------------------
-- 5. delivery partners (local small businesses fulfilling deliveries)
-- ----------------------------------------------------------------------------
create table if not exists public.delivery_partners (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  phone          text,
  email          text,
  transport_type text default 'standard',
  is_available   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. deliveries (created automatically for large-item bookings)
-- ----------------------------------------------------------------------------
create table if not exists public.deliveries (
  id                  uuid primary key default gen_random_uuid(),
  booking_id          uuid references public.bookings(id) on delete cascade,
  delivery_partner_id uuid references public.delivery_partners(id) on delete set null,
  status              text not null default 'pending'
                      check (status in ('pending','assigned','in_transit','completed','cancelled')),
  transport_type      text not null default 'standard'
                      check (transport_type in ('standard','utility_vehicle','premium_courier','heavy_haul')),
  delivery_type       text check (delivery_type in ('pickup','delivery','round_trip')),
  scheduled_at        timestamptz,
  estimated_cost      numeric(10,2),
  final_cost          numeric(10,2),
  latitude            double precision,           -- live GPS from partner app
  longitude           double precision,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. inventory batches (manufacturer bulk uploads)
-- ----------------------------------------------------------------------------
create table if not exists public.inventory_batches (
  id              uuid primary key default gen_random_uuid(),
  batch_name      text not null,
  manufacturer_id uuid references public.profiles(id) on delete cascade,
  total_items     integer not null default 0,
  status          text not null default 'pending'
                  check (status in ('pending','processing','completed','failed')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. manufacturer contracts
-- ----------------------------------------------------------------------------
create table if not exists public.manufacturer_contracts (
  id              uuid primary key default gen_random_uuid(),
  manufacturer_id uuid references public.profiles(id) on delete cascade,
  contract_type   text,
  description     text,
  start_date      timestamptz,
  end_date        timestamptz,
  status          text not null default 'pending'
                  check (status in ('active','expired','pending','terminated')),
  terms           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. leads (marketing pipeline)
-- ----------------------------------------------------------------------------
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  first_name  text,
  last_name   text,
  email       text,
  phone       text,
  source      text,
  status      text default 'new',
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. fleet items (per-unit tracking for manufacturers)
-- ----------------------------------------------------------------------------
create table if not exists public.fleet_items (
  id                    uuid primary key default gen_random_uuid(),
  manufacturer_id       uuid references public.profiles(id) on delete cascade,
  gear_id               uuid references public.gear(id) on delete cascade,
  current_status        text not null default 'available'
                        check (current_status in ('available','rented','maintenance','inactive')),
  last_maintenance_date date,
  next_maintenance_date date,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2b. UPGRADE EXISTING INSTALLATIONS (safe on projects that already hold data)
--     Adds any missing columns with sensible defaults. Never modifies or
--     drops existing rows. Constraints/FKs below only apply to tables created
--     fresh by this file; run this even if your tables already exist.
-- ----------------------------------------------------------------------------
alter table public.profiles  add column if not exists email      text;
alter table public.profiles  add column if not exists full_name  text;
alter table public.profiles  add column if not exists bio        text;
alter table public.profiles  add column if not exists avatar_url text;
alter table public.profiles  add column if not exists role       text default 'renter';

alter table public.gear      add column if not exists model            text;
alter table public.gear      add column if not exists description      text;
alter table public.gear      add column if not exists category         text;
alter table public.gear      add column if not exists location_name    text;
alter table public.gear      add column if not exists latitude         double precision;
alter table public.gear      add column if not exists longitude        double precision;
alter table public.gear      add column if not exists provider_type    text default 'host';
alter table public.gear      add column if not exists listing_type     text default 'standard';
alter table public.gear      add column if not exists condition        text default 'new';
alter table public.gear      add column if not exists status           text default 'available';
alter table public.gear      add column if not exists is_available     boolean default true;
alter table public.gear      add column if not exists is_large_item    boolean default false;
alter table public.gear      add column if not exists price_per_hour   numeric(10,2) default 0;
alter table public.gear      add column if not exists price_per_day    numeric(10,2) default 0;
alter table public.gear      add column if not exists price_per_week   numeric(10,2) default 0;
alter table public.gear      add column if not exists price_per_month  numeric(10,2) default 0;
alter table public.gear      add column if not exists try_out_price    numeric(10,2) default 0;
alter table public.gear      add column if not exists free_hours       integer default 2;
alter table public.gear      add column if not exists image_url        text;
alter table public.gear      add column if not exists image_urls       text[] default '{}';
alter table public.gear      add column if not exists manufacturer_id  uuid;

alter table public.bookings  add column if not exists total_price               numeric(10,2) default 0;
alter table public.bookings  add column if not exists delivery_fee              numeric(10,2) default 0;
alter table public.bookings  add column if not exists logistics_type            text default 'standard';
alter table public.bookings  add column if not exists requires_trailer          boolean default false;
alter table public.bookings  add column if not exists is_large_item             boolean default false;
alter table public.bookings  add column if not exists stripe_payment_intent_id  text;
alter table public.bookings  add column if not exists metadata                  jsonb;

alter table public.campaigns add column if not exists description          text;
alter table public.campaigns add column if not exists start_date           timestamptz;
alter table public.campaigns add column if not exists end_date             timestamptz;
alter table public.campaigns add column if not exists campaign_type       text;
alter table public.campaigns add column if not exists is_active           boolean default false;
alter table public.campaigns add column if not exists discount_percentage numeric(5,2) default 0;
alter table public.campaigns add column if not exists free_duration_hours numeric(6,2) default 0;
alter table public.campaigns add column if not exists status              text default 'draft';

alter table public.deliveries        add column if not exists booking_id          uuid;
alter table public.deliveries        add column if not exists delivery_partner_id uuid;
alter table public.deliveries        add column if not exists status              text default 'pending';
alter table public.deliveries        add column if not exists transport_type      text default 'standard';
alter table public.deliveries        add column if not exists delivery_type       text;
alter table public.deliveries        add column if not exists scheduled_at        timestamptz;
alter table public.deliveries        add column if not exists estimated_cost      numeric(10,2);
alter table public.deliveries        add column if not exists final_cost          numeric(10,2);
alter table public.deliveries        add column if not exists latitude            double precision;
alter table public.deliveries        add column if not exists longitude           double precision;

alter table public.delivery_partners add column if not exists phone          text;
alter table public.delivery_partners add column if not exists email          text;
alter table public.delivery_partners add column if not exists transport_type text default 'standard';
alter table public.delivery_partners add column if not exists is_available   boolean default true;

alter table public.inventory_batches add column if not exists manufacturer_id uuid;
alter table public.inventory_batches add column if not exists total_items     integer default 0;
alter table public.inventory_batches add column if not exists status          text default 'pending';

alter table public.manufacturer_contracts add column if not exists contract_type   text;
alter table public.manufacturer_contracts add column if not exists description     text;
alter table public.manufacturer_contracts add column if not exists start_date      timestamptz;
alter table public.manufacturer_contracts add column if not exists end_date        timestamptz;
alter table public.manufacturer_contracts add column if not exists status          text default 'pending';
alter table public.manufacturer_contracts add column if not exists terms           text;
alter table public.manufacturer_contracts add column if not exists manufacturer_id uuid;

alter table public.leads       add column if not exists first_name text;
alter table public.leads       add column if not exists last_name  text;
alter table public.leads       add column if not exists email      text;
alter table public.leads       add column if not exists phone      text;
alter table public.leads       add column if not exists source     text;
alter table public.leads       add column if not exists status     text default 'new';

alter table public.fleet_items add column if not exists manufacturer_id       uuid;
alter table public.fleet_items add column if not exists gear_id               uuid;
alter table public.fleet_items add column if not exists current_status        text default 'available';
alter table public.fleet_items add column if not exists last_maintenance_date date;
alter table public.fleet_items add column if not exists next_maintenance_date date;

-- Legacy reconciliation:
-- a) a pre-existing profiles.role may be a custom enum (user_role); the app
--    writes plain text roles, so convert the column to text (values preserved).
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles'
               and column_name = 'role' and data_type = 'USER-DEFINED') then
    alter table public.profiles alter column role type text;
  end if;
end $$;

-- b) legacy gear tables may carry a hard-NOT-NULL base_price column; the app
--    prices via price_per_hour/day/week/month, so make the legacy one optional.
-- b) legacy gear tables may carry a hard-NOT-NULL base_price column; the app
--    prices via price_per_hour/day/week/month, so make the legacy one optional.
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'gear'
               and column_name = 'base_price') then
    alter table public.gear alter column base_price drop not null;
    alter table public.gear alter column base_price set default 0;
  end if;
end $$;

-- c) legacy tables may lack the standard Supabase role privileges.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 11. indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_gear_category          on public.gear(category);
create index if not exists idx_gear_manufacturer      on public.gear(manufacturer_id);
create index if not exists idx_gear_provider_listing  on public.gear(provider_type, listing_type);
create index if not exists idx_bookings_gear_status   on public.bookings(gear_id, status);
create index if not exists idx_bookings_dates         on public.bookings(start_date, end_date);
create index if not exists idx_campaigns_manufacturer on public.campaigns(manufacturer_id);
create index if not exists idx_mapping_gear           on public.campaign_gear_mapping(gear_id);
create index if not exists idx_deliveries_status      on public.deliveries(status, transport_type);
create index if not exists idx_deliveries_partner     on public.deliveries(delivery_partner_id);
create index if not exists idx_fleet_manufacturer     on public.fleet_items(manufacturer_id);
create index if not exists idx_batches_manufacturer   on public.inventory_batches(manufacturer_id);
create index if not exists idx_contracts_manufacturer on public.manufacturer_contracts(manufacturer_id);

-- ----------------------------------------------------------------------------
-- 12. updated_at triggers
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
declare
  has_col boolean;
begin
  -- Tolerant of legacy tables that lack an updated_at column.
  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = TG_TABLE_NAME
      and column_name = 'updated_at'
  ) into has_col;
  if has_col then
    NEW.updated_at := now();
  end if;
  return NEW;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','gear','bookings','campaigns','campaign_gear_mapping',
    'delivery_partners','deliveries','inventory_batches',
    'manufacturer_contracts','fleet_items'
  ] loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- 13. RPC: filter_gear_by_location (haversine distance in km)
--     Called by GearService.searchGear with named args:
--     { lat, lng, radius, category, provider_type }
-- ----------------------------------------------------------------------------
create or replace function public.filter_gear_by_location(
  lat           double precision,
  lng           double precision,
  radius        double precision,
  category      text default null,
  provider_type text default null
)
returns setof public.gear
language sql stable
as $$
  select g.*
  from public.gear g
  where g.latitude is not null
    and g.longitude is not null
    and (category is null or g.category = category)
    and (provider_type is null or g.provider_type = provider_type)
    and (
      6371 * acos(
        least(1, greatest(-1,
          cos(radians(g.longitude) - radians(lng)) *
          cos(radians(lat)) * cos(radians(g.latitude)) +
          sin(radians(lat)) * sin(radians(g.latitude))
        ))
      )
    ) <= radius
  order by
    6371 * acos(
      least(1, greatest(-1,
        cos(radians(g.longitude) - radians(lng)) *
        cos(radians(lat)) * cos(radians(g.latitude)) +
        sin(radians(lat)) * sin(radians(g.latitude))
      ))
    ) asc;
$$;

-- ----------------------------------------------------------------------------
-- 14. RPC: create_campaign_with_mappings (atomic campaign + mapping creation)
--     Called by CampaignsService.createCampaign:
--     { campaign_data: jsonb, gear_ids: uuid[] }
-- ----------------------------------------------------------------------------
create or replace function public.create_campaign_with_mappings(
  campaign_data jsonb,
  gear_ids      uuid[]
)
returns jsonb
language plpgsql
as $$
declare
  new_campaign_id uuid;
begin
  insert into public.campaigns (
    manufacturer_id, name, description, start_date, end_date,
    campaign_type, is_active, discount_percentage, free_duration_hours, status
  )
  values (
    (campaign_data->>'manufacturer_id')::uuid,
    campaign_data->>'name',
    campaign_data->>'description',
    (campaign_data->>'start_date')::timestamptz,
    (campaign_data->>'end_date')::timestamptz,
    campaign_data->>'campaign_type',
    (campaign_data->>'is_active')::boolean,
    (campaign_data->>'discount_percentage')::numeric,
    (campaign_data->>'free_duration_hours')::numeric,
    campaign_data->>'status'
  )
  returning id into new_campaign_id;

  if gear_ids is not null and array_length(gear_ids, 1) > 0 then
    insert into public.campaign_gear_mapping (campaign_id, gear_id)
    select new_campaign_id, unnest(gear_ids);
  end if;

  return (select to_jsonb(c) from public.campaigns c where c.id = new_campaign_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 15. Auto-create a profile row whenever a user signs up via Supabase Auth
--     (role can be requested through signup metadata: { role: 'manufacturer' })
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'renter')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 16. Row Level Security
--     The backend (service-role key) bypasses RLS. These policies govern
--     direct client access from the app / browsers.
-- ----------------------------------------------------------------------------
alter table public.profiles              enable row level security;
alter table public.gear                  enable row level security;
alter table public.bookings              enable row level security;
alter table public.campaigns             enable row level security;
alter table public.campaign_gear_mapping enable row level security;
alter table public.delivery_partners     enable row level security;
alter table public.deliveries            enable row level security;
alter table public.inventory_batches     enable row level security;
alter table public.manufacturer_contracts enable row level security;
alter table public.leads                 enable row level security;
alter table public.fleet_items           enable row level security;

-- profiles: users manage their own row
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- gear: public marketplace reads; signed-in users may list/edit gear
drop policy if exists gear_public_read on public.gear;
create policy gear_public_read on public.gear
  for select using (true);
drop policy if exists gear_auth_write on public.gear;
create policy gear_auth_write on public.gear
  for all to authenticated using (true) with check (true);

-- bookings: renters see their own bookings; signed-in users can create
drop policy if exists bookings_select_own on public.bookings;
create policy bookings_select_own on public.bookings
  for select using (auth.uid() = user_id);
drop policy if exists bookings_insert_auth on public.bookings;
create policy bookings_insert_auth on public.bookings
  for insert to authenticated with check (true);

-- campaigns + mappings: public reads (marketplace pricing), owners manage
drop policy if exists campaigns_public_read on public.campaigns;
create policy campaigns_public_read on public.campaigns
  for select using (true);
drop policy if exists campaigns_owner_write on public.campaigns;
create policy campaigns_owner_write on public.campaigns
  for all to authenticated using (true) with check (true);
drop policy if exists mapping_public_read on public.campaign_gear_mapping;
create policy mapping_public_read on public.campaign_gear_mapping
  for select using (true);
drop policy if exists mapping_owner_write on public.campaign_gear_mapping;
create policy mapping_owner_write on public.campaign_gear_mapping
  for all to authenticated using (true) with check (true);

-- logistics: partners and renters browse delivery state
drop policy if exists deliveries_public_read on public.deliveries;
create policy deliveries_public_read on public.deliveries
  for select using (true);
drop policy if exists deliveries_auth_write on public.deliveries;
create policy deliveries_auth_write on public.deliveries
  for all to authenticated using (true) with check (true);
drop policy if exists partners_public_read on public.delivery_partners;
create policy partners_public_read on public.delivery_partners
  for select using (true);
drop policy if exists partners_auth_write on public.delivery_partners;
create policy partners_auth_write on public.delivery_partners
  for all to authenticated using (true) with check (true);

-- manufacturer back-office: authenticated users (portal uses service role)
drop policy if exists batches_auth_all on public.inventory_batches;
create policy batches_auth_all on public.inventory_batches
  for all to authenticated using (true) with check (true);
drop policy if exists contracts_auth_all on public.manufacturer_contracts;
create policy contracts_auth_all on public.manufacturer_contracts
  for all to authenticated using (true) with check (true);
drop policy if exists fleet_auth_all on public.fleet_items;
create policy fleet_auth_all on public.fleet_items
  for all to authenticated using (true) with check (true);

-- leads: anyone can submit a lead; signed-in staff can read them
drop policy if exists leads_anon_insert on public.leads;
create policy leads_anon_insert on public.leads
  for insert to anon with check (true);
drop policy if exists leads_auth_read on public.leads;
create policy leads_auth_read on public.leads
  for select to authenticated using (true);

-- ----------------------------------------------------------------------------
-- 17. Storage bucket for gear images (public read)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('equipment_images', 'equipment_images', true)
on conflict (id) do nothing;

drop policy if exists "Public read equipment_images" on storage.objects;
create policy "Public read equipment_images" on storage.objects
  for select using (bucket_id = 'equipment_images');

-- ----------------------------------------------------------------------------
-- Done. Verify with:
--   select table_name from information_schema.tables
--    where table_schema = 'public' order by table_name;
--   select proname from pg_proc where pronamespace = 'public'::regnamespace;
-- ============================================================================
