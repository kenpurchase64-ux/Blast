# Business Analysis — USA, UK & Australia expansion markets

*Indicative working document — statistics are approximations and change;
validate current figures before investor or board use. Companion to
BUSINESS_ANALYSIS.md (Mauritius home market) and PAYMENTS_STRATEGY_USA_UK_AU.md.*

## 1. Why these three markets

All three are **Stripe countries** (full Connect marketplace tooling), are
English-speaking, have very large outdoor-recreation economies, and are major
inbound-tourism destinations. Expansion there also unlocks **Stripe Connect
multi-country host payouts** from a single platform entity.

| | USA | UK | Australia |
|---|---|---|---|
| Population | ~335M | ~68M | ~27M |
| Outdoor recreation economy | ~$1.1T gross output (BEA) | Large but not formally sized (outdoors is a lifestyle staple) | Strong surf/camp/4WD culture; Camplify proves P2P rental demand |
| Annual outdoor participants | ~170M+ (54%+ of population) | Hiking/DofE/cycling mainstream | Beach/surf/camping mainstream |
| Inbound tourists/yr | ~66–80M | ~38M | ~7–9M |
| Cross-vertical gear-rental platform | Fragmented verticals — no dominant player | Fragmented local shops | Fragmented; Camplify (vans) proves the model |
| Seasonality | Regional rotation — year-round demand | Summer + ski + festival seasons | Southern-hemisphere flip (summer Dec–Feb) |
| Entity difficulty for a Mauritius founder | Low (Stripe Atlas) | **Lowest** (£ Ltd, no resident-director rule) | **Medium — resident-director rule, but family on the ground can satisfy it** (see §5 and the payments doc) |

## 2. USA

**Market.** The US outdoor recreation economy generates **~$1.1 trillion in
gross output** (BEA), with 160–175M Americans participating annually. Gear
rental demand concentrates in: ski (10–15M skiers/season), camping (~90M
households camp), water sports (lakes/coast), and national-park trips
(~300M recreation visits to NPS units).

**Competition.** Vertically fragmented — no cross-vertical winner:
- *Arrive Outdoors* — premium camping-gear rental, delivery + park partnerships (validates the delivery model)
- *Kit Lender* / *Black Tie Ski Rentals* — winter-gear rental with door-to-hotel delivery (validates ski logistics)
- *Outdoorsy / RVshare / GetMyBoat* — RV & boat P2P marketplaces (adjacent, prove supply-onboarding at scale)
- Local rental shops (reverb.com is used gear *sales*, not rental)

**Entry playbook.** One region first — **Lake Tahoe** (matches the app's seed
data): year-round (ski winter / lake summer), dense tourist flow from the Bay
Area, delivery radius ~1 hour. Seed 100+ listings via local outfitters on
revenue share. Sales tax is handled for you: **marketplace facilitator laws**
exist in essentially every sales-tax state, so the platform collects/remits
on host rentals — use Stripe Tax.

**Economics sketch.** Higher prices than Mauritius ($40–80/day ski gear,
$25–60/day water sports) → 15–20% take rate yields strong per-booking
revenue; delivery fees $15–40 are normalised for tourists.

**Watch-outs.** 1099-K reporting for hosts (thresholds phasing in — verify
current IRS rule); state-by-state deposit/liability-waiver rules; national
park vendor permits for delivery partners.

## 3. UK

**Market.** 68M population with mainstream outdoors participation: National
 Parks (~15M visits/yr?), hiking/hillwalking culture, **Duke of Edinburgh**
 expeditions (youth gear rental spikes Apr–Sep), festival season (camping
 gear for Glastonbury-class events), coastal water sports, plus domestic ski
 trips (Scotland) and European ski holidays.

**Competition.** Local shops (ski hire, Cornish surf hire) and council
"equipment libraries"; P2P general rental (**Fat Llama**) exited consumer
P2P — a lesson: **unmanaged P2P is hard; a managed, delivery-backed B2C
marketplace is the viable shape**. No national cross-vertical platform.

**Entry playbook.** **Lake District** (year-round hiking + water sports,
dense supply) or **Cornwall** (summer surf). Festival gear rental as a
beachhead — festivals concentrate demand spatially and temporally (perfect
for delivery + pickup logistics).

**Watch-outs.** **Consumer Rights Act 2015**: 14-day cancellation rights for
distance contracts with consumers (build this into booking UX); VAT 20%
(consider UK Ltd + VAT registration mechanics); DAC7-style platform
reporting; gear standards (PFDs, helmet norms).

## 4. Australia

**Market.** 27M population with peak outdoor participation: surf, camping,
4WD/touring, fishing, hiking. Proof-point: **Camplify** (P2P caravan/van
rental) listed on the ASX — P2P outdoor rental works here. Tourist flows
~7–9M inbound/yr plus a huge domestic-drive market.

**Competition.** Camplify (vans) and GetMyBoat (boats) are adjacent;
surf/camp gear hire is local-shop territory; no cross-vertical platform.

**Entry playbook.** **Gold Coast / Byron Bay** (surf + camping + tourism
density) or Sydney Harbour (kayak/SUP). Note distances: outside metros,
**pickup + local delivery beats courier** (similar to Mauritius dynamics).

**Watch-outs.**
- **Resident-director rule**: an Australian Pty Ltd needs at least one
  director *ordinarily resident in Australia*. A solo Mauritius founder
  would normally need a local co-founder or partner entity — **but the
  founder has a daughter resident in Australia, who could serve as the
  local director** (subject to her willingness: directorship carries real
  ASIC duties and personal responsibility — get advice before appointing;
  see payments doc).
- **ACL consumer guarantees** apply to rental services; state PFD/licensing
  rules; **GST 10%** (registration at A$75k turnover; platform GST rules);
  sharing-economy reporting to the ATO is phasing in.

## 5. Sequencing recommendation

1. **Mauritius first** (home advantage, lowest CAC, existing supply).
2. **UK second** — cheapest entity to stand up (£ Ltd) **plus family on the
   ground** for supplier scouting, market-validation visits and host
   hand-holding; UK is also Stripe's cheapest pricing tier (1.4% + 20p on
   UK/EU cards).
3. **Australia third** — previously ranked last purely because of the
   resident-director rule; **the founder's daughter in Australia can
   satisfy that requirement** (with her consent — real duties), and
   Camplify already proves P2P rental demand. Southern-hemisphere season
   (summer Dec–Feb) nicely complements European demand.
4. **USA last** — largest market, but the most expensive to run without any
   local presence (Atlas ≈ US$500 + US tax filings) and no family support;
   enter when revenue justifies it.

**The family network changes the calculus.** The biggest hidden cost of
early international expansion is trusted local presence — supplier
onboarding, market visits, operational troubleshooting. The UK and
Australia now have that for free. (Directorships or operational roles the
daughters take on should be formalised properly — they carry real legal
duties, and it should be their decision.)

Connect from a US/UK platform entity can pay hosts in **100+ countries** —
meaning one entity serves many source markets, and your Mauritius hosts keep
getting paid without a Mauritius entity ever being required.

## 6. Shared KPIs

Same as the main business analysis (listings density, conversion, GMV, take
rate, completion rate, NPS) — tracked per region.

=== PART 2 BELOW ===
