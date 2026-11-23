# Business Analysis — AdventureShare

*Working document for founder decision-making. Figures are indicative and
should be validated with current local sources and professional advice.*

## 1. The opportunity

Mauritius welcomes ~1.3M+ tourists annually (recovering to and beyond
pre-pandemic levels), dominated by high-willingness-to-pay European source
markets (France, Réunion, UK, Germany, Switzerland) plus South Africa. The
island is a world-class water-sports destination — Le Morne is a global
kitesurfing mecca — and offers kayaking, SUP, diving, fishing, hiking and
boat trips.

Gear rental today is **fragmented, informal and offline**: beach operators,
hotel water-sport desks, and small local shops rely on walk-ins and cash.
There is no dominant online platform for adventure-gear rental in Mauritius
(boat marketplaces like GetMyBoat don't cover personal gear; general
classifieds don't handle availability, delivery or trust).

## 2. Target users

| Segment | Needs | Willingness to pay |
|---|---|---|
| Tourists (primary) | Book before flying or on-island; delivery to hotel; quality assurance; short 1–3 day rentals | High — vacation spending mindset, card-paying |
| Local residents (secondary) | Weekend/occasional rentals; lower prices; pickup or delivery | Medium — price-sensitive |
| Hosts / suppliers | Fill idle inventory; reach tourists; no website needed | Platform takes commission only |

Supplier personas: beach operators, guesthouses/apartments with idle gear,
water-sports schools, independent guides, manufacturers/wholesalers with
stock overhang.

## 3. Competitive landscape

- **Direct competitors**: none digitised at platform level in Mauritius.
- **Adjacent**: GetMyBoat / Boatsetter (boats only), local classifieds
  (no availability calendar, no trust layer), hotel concierge desks
  (limited inventory, hotel margins).
- **Moat to build**: verified supply density in one beach region first
  (quality over quantity), plus delivery logistics and deposit/insurance
  handling that informal operators can't replicate.

## 4. Value proposition

1. **Pre-book before you fly** — certainty on arrival.
2. **Delivery to hotel/villa** — the single strongest differentiator.
3. **Verified gear + condition transparency** (the condition/listing-type
   model already in the app).
4. **Multi-day pricing** (hour/day/week/month tiers already implemented).

## 5. Business model & unit economics (sketch)

- **Take rate**: 15–20% platform commission on rental value.
- **Illustrative basket**: 3-day kayak rental at $30/day ≈ $90 →
  $13–18 platform revenue per booking.
- **Delivery/logistics fee** is already priced in-app (standard $10,
  premium $30, utility $50, heavy-haul $100 tiers) — can carry a margin
  on top of courier cost.
- **Host side**: incremental occupancy on idle gear — the "airbnb for gear"
  story; beach operators gain tourist demand they currently miss.

## 6. Seasonality

- **Kitesurf/wind season**: roughly June–August (Le Morne peaks).
- **General beach/SUP season**: Southern-hemisphere summer Nov–Apr,
  which coincides with European winter holiday booking waves.
- Marketing calendar should target European winter (Nov–Feb) pre-arrival
  bookings; plan supply ramp before each wave.

## 7. Go-to-market (validation-first)

1. Interview 10–20 beach operators/suppliers in ONE region
   (Le Morne / Flic-en-Flac / Grand Baie) — confirm inventory + commission
   appetite.
2. Seed 50–100 **high-quality listings** in that region (photos, prices).
3. Concierge MVP: handle delivery + disputes manually; measure search→
   booking→completion conversion.
4. Paid acquisition only after organic/conversion signals (target:
   pre-arrival Google/Instagram searches "kayak rental Mauritius").

## 8. Growth path

Mauritius → Réunion (French-speaking, near-identical market) → Seychelles →
Indian Ocean resorts → coastal mainland Africa. Same codebase; only supply
and payment rails change (see PAYMENTS_STRATEGY.md).

**Stripe-market expansion (family advantage).** The founder also has family
in the UK and Australia, which materially lowers the entry cost of those two
markets: the UK is the cheapest Stripe entity to register (£ Ltd) with local
help for supplier scouting and market validation, and Australia's
resident-director rule — the usual blocker — can be satisfied by an
Australia-resident family director. See BUSINESS_ANALYSIS_USA_UK_AU.md §5
for the updated sequencing.

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Informal competition (price) | Win on trust, delivery, pre-booking certainty |
| Gear damage / disputes | Deposit handling + condition documentation (schema already supports condition states) |
| Liability / regulation | Require hosts to hold valid tourism-authority licenses/insurance; get local advice (EDB) |
| Logistics on an island | Start with 1–2 beach corridors; partner couriers |
| Seasonality cashflow | Pre-arrival bookings smooth demand; diversify with locals |
| Payment rails (founder in Mauritius) | See PAYMENTS_STRATEGY.md — single merchant account where the entity lives |

## 10. KPIs

Supply: listings count & quality score · Demand: search→booking conversion,
booking completion rate · Money: GMV, take-rate revenue, delivery margin ·
Quality: dispute rate, NPS, repeat-booking rate.

## 11. Payments & banking

See **[PAYMENTS_STRATEGY.md](PAYMENTS_STRATEGY.md)** — including the
single-merchant-account insight and the Mauritius-specific options.
