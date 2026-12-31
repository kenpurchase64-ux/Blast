# UK Entity Setup — TideTrail Ltd (operational how-to)

*Practical guide for incorporating and operating a UK Ltd with a Mauritius-based
founder (no Mauritian business-permit change required — the company is
UK-registered and foreign-owned). Companion to `PAYMENTS_STRATEGY.md` and
`PAYMENTS_STRATEGY_USA_UK_AU.md`. Indicative guidance and fees as of December
2026 — verify current terms. Not legal/tax advice.*

## 0. Name & trademark position

- **Companies House search for "tidetrail" returned zero matches** —
  `TideTrail Ltd` is available for registration (checked 2026-12).
- UK trademark "Trail and Tide" covers classes 18/25 (apparel/bags) only —
  see `TRADEMARK_SCREEN.md`. No conflict for a software marketplace; classes
  9/39/41 remain available for our own filings.

## 1. Why UK is the fastest route

| Requirement | UK position |
|---|---|
| Resident director | **None** — founder may be sole director, resident anywhere |
| Mauritian permit impact | **None** — separate foreign-owned entity |
| Incorporation | Online, hours–24h, **£50** |
| Stripe + Connect + Stripe Tax | Full |
| Boots on the ground | Founder's family in the UK |

## 2. Gather first (15 minutes)

- **Passport** + a proof of address (utility bill/bank statement) — needed for
  Companies House ID verification, the bank, and Stripe KYC
- **Mauritius residential address** — fine as the director's correspondence address
- Share structure decision: simplest is **100 ordinary £1 shares, founder 100%**
  (founder is the PSC — Person with Significant Control)

## 3. The 8 steps

| # | Step | Cost | Time |
|---|---|---|---|
| 1 | **Registered office** service (1st Formations, Companies Made Simple, etc.) — must be an "appropriate address" under the 2024+ ECCTA rules | £10–50/yr | 10 min |
| 2 | **Director identity verification** (ECCTA) via GOV.UK One Login, using passport | Free | 15 min |
| 3 | **Incorporate online** at Companies House (or formation agent, same price, bundles registered office): name `TideTrail Ltd`, SIC ~62090/63110 (software/online platform), model articles, 100 × £1 ordinary shares, PSC = founder | **£50** | **hours–24h** |
| 4 | Company number issued; HMRC posts the UTR (corporation tax reference) | — | automatic |
| 5 | **Business bank: Wise Business** — the proven route for non-resident directors (KYC: passport + address proof; GBP account details + multi-currency). Tide as fallback; traditional banks need UK presence — skip remotely | Free | 1–3 days |
| 6 | HMRC corporation tax registration (activate online services when UTR arrives) | — | 15 min |
| 7 | **Stripe UK** — company details (company number ✓), director/UBO KYC (passport), payouts to Wise GBP account, website (tidetrailapp.app — live ✓) → enable **Connect + Stripe Tax** | Free | 1–3 days |
| 8 | **ICO data-protection registration** (UK personal data is processed) | £40–60/yr | 10 min |

**End-to-end ≈ 1 week** to a fully operational entity + bank + Stripe account,
ready for live payments (Phase 1) and Connect payouts (Phase 2).

## 4. Ongoing compliance (light for a micro-entity)

- **Confirmation statement** £34/yr
- **Accounts**: micro-entity filing, DIY-able, first due ~21 months after incorporation
- **Corporation tax**: 19% small-profits rate (due 9 months + 1 day after year-end)
- ICO + registered office renewals
- Optional accountant £300–800/yr — recommended for year one

**First-year mandatory outlay ≈ £150–250** (plus optional accountant).

## 5. The two snags (neither blocks)

1. **Company tax residency**: a UK company *managed and controlled from
   Mauritius* can be argued Mauritian tax-resident. The UK–Mauritius
   double-taxation treaty exists for this; a one-hour advisor call at
   incorporation sets the structure (later: real UK decision-making via family).
   **Update (Dec 2026): the founder holds a UK work & residency permit
   (expires end-2027) — this snag is largely dissolved, see §8.**
2. **CRA 2015**: UK consumers have a 14-day cancellation right on distance
   contracts — booking UX and the refund policy must accommodate it (build it
   into the payments phase).

## 6. Interaction with Apple (separate track)

The Apple Developer enrollment is a **personal/individual** account ($99) —
independent of any entity and sufficient for own-device testing + TestFlight.
Once TideTrail Ltd exists, an optional later move is an **Organization**
developer account (requires the company + a D-U-N-S number) with app transfer —
nice-to-have, not required.

## 7. What this unlocks, in order

Entity + bank + Stripe keys → **Phase 1**: live renter charges (1–2 days dev) →
**Phase 2**: Connect payouts to manufacturers/hosts (1.5–2 weeks dev; objectives
2 & 3) → **Phase 3**: taxes/disputes/receipts polish (2–4 days dev).

## 8. Founder holds a UK work & residency permit (expires end-2027)

*Added December 2026. Confirmed with an immigration adviser before acting on §8.5.*

### 8.1 What this changes for the better

1. **Snag #1 (tax residency) largely dissolves.** With the right to work and
   reside in the UK, the founder can lawfully manage the company *from the UK*,
   so "central management & control" sits in the UK and TideTrail Ltd is
   unambiguously UK tax-resident. No treaty gymnastics needed.
2. **Banking options widen.** In-person UK banks (Barclays, HSBC, Tide,
   Starling) become viable alongside Wise. Wise remains the fast first choice;
   the in-person route is now a strong fallback rather than unavailable.
3. **Registered office could be a family address (free)** — trade-off: it
   appears on the public register. A £10–50/yr service address keeps it private.
4. **Apple Organization developer account later is smoother** (UK entity +
   UK presence; a D-U-N-S number is still required).
5. **Stripe KYC position is stronger** (UK work & residency + passport).

### 8.2 Personal tax residency (watch the day count)

Under the Statutory Residence Test, spending ~183+ days (or fewer, with ties)
in the UK makes the founder personally UK tax-resident — worldwide income then
taxed in the UK with Mauritius treaty reliefs. Living mainly in Mauritius with
UK visits can keep personal residency in Mauritius. Either way works; have the
accountant align personal + company planning from day one.

### 8.3 Permit expiry (end-2027) is NOT a company risk

UK directors do not need to be UK residents. If the permit is not renewed, the
company continues exactly under the original non-resident plan (§1, §3–§5).
No structural dependence on the permit.

### 8.4 ⚠️ The one check that matters — working for your own company

Most UK work permits (e.g. Skilled Worker) allow the holder to be a **director
and shareholder** of their own company and receive **dividends**, but do **not**
permit **employment by their own company** (drawing salary, or performing
day-to-day work for TideTrail as its employee). The standard permitted pattern:

- Founder = director + shareholder of TideTrail Ltd
- Payment to self = **dividends** (permitted); salary only from the sponsoring
  employer
- If active self-employment for TideTrail is wanted later, visa routes exist
  (e.g. Innovator Founder; self-sponsorship) — separate decisions for later

**Confirm with an immigration adviser what activities this specific permit
allows before taking any role beyond director.**
