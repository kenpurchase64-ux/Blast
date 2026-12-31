# Payments & Banking Strategy — Mauritius-based founder

*Indicative guidance for founder planning, not legal/tax advice. Gateway fees,
country lists and incorporation requirements change — verify current terms
before committing.*

## 0. The key insight (this simplifies everything)

A **marketplace does not need banking in every country it serves.**

- Customers pay **the platform** — so you need exactly **one merchant
  account, in the country where your platform entity is registered**.
- **Hosts get paid out** by the platform afterwards — via Stripe Connect,
  local bank transfer, Wise, or Payoneer, whichever fits each host.

So the real question is: *"Where should the AdventureShare platform entity
be registered, given the founder is based in Mauritius?"* — not "how do I
get banks in every country?"

## 1. Option comparison for the platform entity

| Option | Setup | Ongoing | Pros | Cons |
|---|---|---|---|---|
| **A. Mauritius entity + local gateway** (DPO/Network International + MCB/SBM/ABC merchant account) | Fastest — real local entity, EDB-friendly | Bank + gateway fees (~3–4% + fixed) | Local currency settlement (MUR + multi-currency), local support, no offshore complexity | No Stripe Connect-style split automation → host payouts are manual/local; gateway fees higher than Stripe |
| **B. US entity via Stripe Atlas** (~US$500 one-time) | Remote incorporation (LLC/C-corp) + EIN + US bank (e.g. Mercury) | US tax filings (5472 + pro-forma 1120 for foreign-owned SMLLC), registered agent | **Full Stripe + Connect** (the code already works with Stripe!) | US compliance overhead; cross-border founder complexity; get an accountant |
| **C. UK Ltd + Stripe UK** | Remote incorporation (Companies House) + Wise/Tide account | Annual filings; tax-residency planning (management & control) | Full Stripe + Connect; familiar jurisdiction | UK reporting; needs professional tax advice |
| **D. Estonia e-Residency + Stripe** | Fully remote | Annual reports | Remote-friendly, EU entity | Stripe availability/verification for e-Resident companies must be confirmed; EU VAT registration triggers at EU sales thresholds |
| **E. Merchant-of-Record** (Paddle / Lemon Squeezy) | Minimal — they are the merchant | ~5% + fixed per sale | They handle global card compliance + tax | Not marketplace-native (no host splits); verify payout support to Mauritius; fees highest |
| **F. MVP manual settlement** (any single gateway, or even manual invoices for early hosts) | Days | None | **Zero dependency** — validate demand first; hosts paid by bank transfer / Wise / Payoneer with an in-app settlement ledger | Doesn't scale past a handful of hosts |

## 2. Recommended phased approach

**Phase 1 — validate (now).** Keep the existing Stripe **test-mode**
integration (it already works in the code) and/or run Option F: take
payments through whatever single rail you can open fastest (even manual
invoices for a handful of host partnerships), settle hosts manually.
Goal: prove demand conversion before paying for structures.

**Phase 2 — first real revenues (Option A).** Register the Mauritius entity
if not already done, open a MCB/SBM/ABC e-commerce merchant account +
**DPO Group** as gateway (DPO is Mauritius-headquartered, pan-African,
supports international Visa/Mastercard/Amex — exactly what tourists carry).
Integrate DPO behind the provider interface (below). Host payouts stay
manual/local with the settlement ledger.

**Phase 3 — scale & automation (Option B, C or D).** Once volume justifies
it, register in a Stripe country (Atlas/US, UK, or e-Residency/Estonia) and
switch payments to **Stripe Connect** — host onboarding, KYC, split payments
and payouts become automated, and the platform take-rate flows to the
platform account automatically. **The Stripe code in this repo is
Connect-ready already** (`StripeService.createSplitPayment` is stubbed and
bookings already create PaymentIntents), so the migration cost is low.
Among the Stripe countries, the **UK is the natural first pick** (cheapest
entity to register + the founder has family there for local support), and
**Australia is now viable** — the resident-director rule can be met by the
founder's daughter who lives there (see PAYMENTS_STRATEGY_USA_UK_AU.md).
The UK incorporation how-to, including ECCTA identity verification and the
non-resident bank route, is in **`UK_ENTITY_SETUP.md`**.

## 3. Architecture: keep payments swappable

The booking flow currently creates a Stripe PaymentIntent directly. To make
the provider choice non-blocking, wrap it behind a small interface:

```ts
interface PaymentProvider {
  createPaymentIntent(amountMinor: number, currency: string, metadata: any): Promise<{ id: string; clientSecret: string }>;
  refund(paymentIntentId: string): Promise<void>;
}
```

`StripeProvider` implements it today; a `DpoProvider` (or MCB) implements it
in Phase 2; the booking service calls the interface only. This means the
business decision (entity location, gateway) never blocks development.

## 4. Compliance & tax flags (verify locally)

- **Holding host funds** can look like payment intermediation — ask the
  **EDB fintech desk / FSC** about e-commerce and settlement rules; prompt
  manual payouts reduce exposure in Phase 1–2.
- **Mauritius corporate tax** 15% with partial-exemption regimes for certain
  income; **VAT 15%** on local services; cross-border digital-service rules
  depend on where customers are — a local accountant should structure this.
- **Tourism regulation**: rental hosts may need tourism-authority licensing
  and insurance — make it a host-onboarding requirement (also a trust
  feature in-product).
- **Tourist payments**: international card acquiring (DPO/local banks)
  covers Visa/Mastercard/Amex — the tourist segment is not blocked by any
  of the founder-location constraints.

## 5. Currency note

Pricing is currently stored as plain numbers and displayed as USD. For a
Mauritius launch, plan a `currency` column + display format (MUR for
locals, USD/EUR for tourists) — a small schema + UI change best done when
the real gateway/currency is chosen.

## 6. Action checklist

1. Keep Stripe test-mode as-is for development.
2. Book a call with the **EDB fintech desk** + a Mauritius accountant
   (entity + settlement + tax questions).
3. Talk to **DPO Group** and **MCB/SBM/ABC** about e-commerce merchant
   accounts (fees, multi-currency, settlement time) — compare against the
   Stripe-country options' total cost.
4. Decide entity location when the decision costs less than the revenue it
   unlocks — don't pre-pay for Phase 3 structures before validation.
