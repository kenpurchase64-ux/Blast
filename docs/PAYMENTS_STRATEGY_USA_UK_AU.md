# Payments Strategy — USA, UK & Australia (Stripe markets)

*Indicative guidance, not legal/tax advice. Fees, thresholds and incorporation
rules change — verify current terms. Companion to
PAYMENTS_STRATEGY.md (Mauritius) and BUSINESS_ANALYSIS_USA_UK_AU.md.*

## 0. The headline difference vs Mauritius

All three countries are **Stripe-supported**, so the Mauritius constraints
(manual settlement, no Connect) disappear. In each of these markets you can:

1. Register a platform entity locally,
2. Open a local Stripe account with **full Connect marketplace tooling**,
3. Pay hosts in **100+ countries** via Connect cross-border payouts —
   including Mauritius hosts, from any of these entities.

So the decision is purely: *which market to enter first and what entity it
needs* — payments stop being the blocker.

## 1. Entity & Stripe comparison for a Mauritius-based founder

| | USA | UK | Australia |
|---|---|---|---|
| Entity | LLC or C-corp (Stripe Atlas ≈ US$500 turnkey, incl. EIN + bank setup) | Ltd (Companies House ≈ £50 online + registered-office service) | Pty Ltd (ASIC; registration fee + annual review) |
| Resident-director requirement | **None** | **None** | **Yes — but satisfiable here: the founder has a daughter ordinarily resident in Australia who could serve as director (real duties — get advice)** |
| Banking for the entity | Mercury/Atlas partners | Wise/Tide/Starling (works for non-resident directors) | Local bank — typically needs the resident director |
| Stripe pricing (indicative) | 2.9% + US$0.30 domestic cards | 1.4% + £0.20 UK/EU cards (2.9% + £0.20 non-EU) | 1.75% + A$0.30 domestic cards (2.9% + A$0.30 international) |
| Connect marketplace tooling | Full | Full | Full |
| Host payouts (cross-border) | 100+ countries | 100+ countries | 100+ countries |
| Ongoing compliance | Registered agent; franchise tax (DE LLC ≈ US$300/yr); 5472 + pro-forma 1120 for foreign-owned SMLLC | Annual accounts + confirmation statement; corporation tax 19–25% | ASIC annual review; tax resident via management — get advice |
| Taxes on bookings | State **sales tax** — marketplace-facilitator rules mean the platform collects/remits (use Stripe Tax) | **VAT 20%** — VAT rules for facilitation/hosts need structuring (use Stripe Tax + an accountant) | **GST 10%** — registration at A$75k turnover; platform/EDP GST rules |

## 2. Country playbooks

### USA
1. **Entity**: Stripe Atlas (LLC) — turnkey EIN + Mercury bank account; or DIY
   Delaware LLC + registered agent. Foreign founders are routine.
2. **Stripe**: enable **Connect** (Express accounts for hosts = fastest
   onboarding; Standard for established outfitters). Platform fee via
   `application_fee` + `transfer_data` on the existing PaymentIntent flow.
3. **Taxes**: enable **Stripe Tax** — marketplace-facilitator rules mean the
   platform collects/remits sales tax on host rentals in most states.
4. **Reporting**: 1099-K to hosts (thresholds phasing in — verify current
   IRS figure); collect host W-9s during onboarding.
5. **Insurance**: partner for damage protection (a strong trust feature).

### UK
1. **Entity**: Ltd via Companies House (~£50) + registered-office service
   (≈£50/yr) + Wise/Tide business account (non-resident directors are fine —
   the bank account is the usual snag, Wise solves it). Operational how-to:
   see **`UK_ENTITY_SETUP.md`** (name availability verified 2026-12).
2. **Stripe UK**: Connect + Stripe Tax; UK pricing is among the cheapest
   (1.4% + 20p on UK/EU cards).
3. **Taxes**: VAT 20% — the treatment of marketplace rentals (agent vs
   principal, host VAT status) needs an accountant; corporation tax 19–25%.
4. **Consumer law**: **CRA 2015** gives consumers a 14-day cancellation right
   for distance contracts — design booking UX and refund policy around it.
5. **Data**: UK GDPR/ICO registration if handling host/consumer data.

### Australia
1. **Entity constraint, mostly solved**: Pty Ltd needs a director ordinarily
   resident in Australia. The founder's daughter is resident there, so
   appointing her as the local director is the natural route — she takes on
   genuine ASIC duties and personal legal responsibility, so this should be
   her decision and she should get advice (a paid nominee/partner
   arrangement is the fallback).
2. **Stripe AU**: Connect + Stripe Tax; GST registration at A$75k turnover;
   **GST 10%** applies to rental services (platform/EDP rules may shift
   collection to you — verify with an accountant).
3. **Consumer law**: **ACL consumer guarantees** apply — cannot contract out;
   build refund/replacement flows accordingly.
4. **Reporting**: sharing-economy reporting to the ATO is rolling out for
   platforms — plan host data capture accordingly.
5. **Distances**: outside metros, pickup + local delivery beats courier.

## 3. Connect architecture (works identically in all three)

The codebase already creates **PaymentIntents per booking**. To go
marketplace-native, add host Connect accounts:

```
1. Host onboards → Stripe Connect Express account (KYC handled by Stripe)
2. Booking created  → PaymentIntent with:
     application_fee_amount  = platform take-rate (15–20%)
     transfer_data.destination = host's connected_account_id
3. Host payouts     → Stripe pays out to the host's bank in their country
```

`StripeService.createSplitPayment` is already stubbed as the seam for this.
Cross-border payouts then let a US/UK platform pay Mauritius hosts and hosts
in 100+ other countries — one entity, many markets.

## 4. Decision matrix

| If your priority is… | Choose |
|---|---|
| Cheapest entity + trusted local support | **UK Ltd (family on the ground)** |
| AU demand + proven P2P market | **Australia — resident-director requirement can be met by the founder's daughter (get advice on duties)** |
| Largest market + fastest turnkey entity | **USA (Atlas + Connect)** — most expensive to run with no local presence |
| Minimal cost while validating | Stay on Mauritius manual settlement; expand when revenue justifies |

## 5. Action checklist

1. Pick the first expansion market from the business analysis doc.
2. Open the entity + Stripe account; enable **Connect + Stripe Tax**.
3. Implement host Connect onboarding (Express) + switch the booking flow to
   `application_fee` + `transfer_data` (small change to `BookingService`).
4. Turn on Stripe Tax; capture host tax IDs at onboarding.
5. Revisit the PaymentProvider interface (payments doc) — Stripe stays the
   provider; Mauritius manual settlement becomes a legacy mode.
