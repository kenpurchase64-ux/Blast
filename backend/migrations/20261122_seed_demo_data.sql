-- ============================================================================
-- AdventureShare — demo seed data
-- Run AFTER 20261122_initial_schema.sql in the Supabase SQL Editor.
-- Idempotent: ON CONFLICT (id) DO NOTHING everywhere (fixed UUIDs).
--
-- Seeded demo logins used by the app flows:
--   manufacturer profile : manufacturer@adventureshare.test
--   renter profile       : renter@adventureshare.test
-- (These are profiles only — to also have working Supabase Auth users, use
--  POST /auth/register on the backend with these emails, or Auth → Add user.)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
insert into public.profiles (id, email, full_name, role, bio) values
  ('11111111-1111-1111-1111-111111111111', 'manufacturer@adventureshare.test', 'Lakeside Gear Co.', 'manufacturer', 'Kayaks, SUPs and boats for every adventure.'),
  ('22222222-2222-2222-2222-222222222222', 'renter@adventureshare.test', 'Demo Renter', 'renter', 'Loves weekend paddling trips.')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. gear (categories match the marketplace filter chips)
-- NOTE: the legacy schema links gear.manufacturer_id -> manufacturers(id),
-- so a matching manufacturers row is inserted first.
-- ----------------------------------------------------------------------------
insert into public.manufacturers (id, name, is_verified) values
  ('11111111-1111-1111-1111-111111111111', 'Lakeside Gear Co.', true)
on conflict (id) do nothing;

insert into public.gear
  (id, name, model, description, category, location_name, latitude, longitude,
   provider_type, listing_type, condition, status, is_available, is_large_item,
   price_per_hour, price_per_day, price_per_week, price_per_month, try_out_price,
   free_hours, manufacturer_id)
values
  ('aaaaaaaa-0000-0000-0000-000000000001',
   'Sea Kayak Pro', 'AquaGlide X2',
   'Lightweight touring kayak with rudder — perfect for lake days.',
   'Kayaks', 'Lake Tahoe, CA', 39.0968, -120.0324,
   'manufacturer', 'standard', 'new', 'available', true, false,
   12, 60, 240, 700, 0, 2,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000002',
   'Tandem Fishing Kayak', 'Old Reliable',
   'Two-seater fishing kayak, a few honest scratches but paddle-perfect.',
   'Kayaks', 'Lake Tahoe, CA', 39.1010, -120.0450,
   'manufacturer', 'standard', 'used', 'available', true, false,
   10, 50, 200, 600, 0, 2,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000003',
   'Inflatable SUP', 'WaveRider 10',
   'Beginner-friendly inflatable stand-up paddleboard, rolls into a backpack.',
   'Paddleboards', 'Lake Tahoe, CA', 39.0880, -120.0200,
   'manufacturer', 'standard', 'new', 'available', true, false,
   8, 40, 160, 500, 0, 2,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000004',
   'Touring SUP Carbon', 'GlideMaster 12.6',
   'Carbon touring board — try it out before you commit to a lease.',
   'Paddleboards', 'Lake Tahoe, CA', 39.0900, -120.0150,
   'manufacturer', 'try_out', 'new', 'available', true, false,
   10, 55, 220, 650, 15, 2,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000005',
   'Fishing Boat 16ft', 'SeaQuest 20',
   '16ft fishing boat with trailer. Large item — delivery by logistics partners.',
   'Other', 'Lake Tahoe Marina', 39.1100, -120.0480,
   'manufacturer', 'standard', 'used', 'available', true, true,
   40, 220, 900, 2800, 0, 2,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000006',
   'Camping Gear Bundle', 'TrailPack Complete',
   'Tent, sleeping bags, stove and cooler — everything for a lakeside weekend.',
   'Other', 'Lake Tahoe, CA', 39.0950, -120.0300,
   'manufacturer', 'standard', 'new', 'available', true, false,
   15, 70, 280, 800, 0, 2,
   '11111111-1111-1111-1111-111111111111')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 3. active campaign mapped to two gear items (15% off, 2 free hours)
-- ----------------------------------------------------------------------------
insert into public.campaigns
  (id, manufacturer_id, name, description, start_date, end_date,
   campaign_type, is_active, discount_percentage, free_duration_hours, status)
values
  ('bbbbbbbb-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111111',
   'Summer Paddle Promo',
   '15% off kayaks and SUPs with 2 free hours on every rental.',
   now() - interval '7 days', now() + interval '60 days',
   'discount', true, 15, 2, 'active')
on conflict (id) do nothing;

insert into public.campaign_gear_mapping (campaign_id, gear_id) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000003')
on conflict (campaign_id, gear_id) do nothing;

-- ----------------------------------------------------------------------------
-- 4. fleet items for the manufacturer dashboard
-- ----------------------------------------------------------------------------
insert into public.fleet_items
  (id, manufacturer_id, gear_id, current_status, last_maintenance_date, next_maintenance_date)
values
  ('cccccccc-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
   'available', current_date - 30, current_date + 60),
  ('cccccccc-0000-0000-0000-000000000002',
   '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000002',
   'rented', current_date - 15, current_date + 45),
  ('cccccccc-0000-0000-0000-000000000003',
   '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000004',
   'maintenance', current_date - 5, current_date + 7)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 5. delivery partners (for the logistics marketplace screen)
-- ----------------------------------------------------------------------------
insert into public.delivery_partners
  (id, name, phone, email, transport_type, is_available)
values
  ('dddddddd-0000-0000-0000-000000000001', 'Tahoe Haulers', '+1-555-0101', 'dispatch@tahoehaulers.test', 'heavy_haul', true),
  ('dddddddd-0000-0000-0000-000000000002', 'Lakeside Couriers', '+1-555-0102', 'hello@lakesidecouriers.test', 'premium_courier', true)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 6. one completed inventory batch (shows on the portal dashboard)
-- ----------------------------------------------------------------------------
insert into public.inventory_batches
  (id, batch_name, manufacturer_id, total_items, status)
values
  ('eeeeeeee-0000-0000-0000-000000000001',
   'Summer 2026 Kayaks', '11111111-1111-1111-1111-111111111111', 6, 'completed')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 7. marketing leads
-- ----------------------------------------------------------------------------
insert into public.leads (id, first_name, last_name, email, phone, source, status) values
  ('ffffffff-0000-0000-0000-000000000001', 'Jordan', 'Lee', 'jordan.lee@example.test', '+1-555-0201', 'instagram', 'new'),
  ('ffffffff-0000-0000-0000-000000000002', 'Sam', 'Rivera', 'sam.rivera@example.test', '+1-555-0202', 'web', 'contacted')
on conflict (id) do nothing;

-- ============================================================================
-- Done. Verify with:
--   select count(*) from public.gear;                 -- expect 6
--   select count(*) from public.campaigns;           -- expect 1
--   select manufacturer_id, count(*) from public.gear
--     where manufacturer_id = '11111111-1111-1111-1111-111111111111'
--     group by manufacturer_id;                      -- expect 6
-- ============================================================================
