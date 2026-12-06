# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Retail investors, institutional analysts, and professionals at private equity
funds, investment banks, valuation firms and CA firms, anywhere in the world.
Finance students and candidates are one group among them, not the whole of it.
What they share is needing a valuation they can defend: they open a listed
company to see how a three-statement model and DCF are built from its filings,
change the judgements and record why, and take the workbook away to use, extend
or hand to a reviewer.

## Product Purpose

Marginalia values listed companies from what they filed: income statements,
balance sheets and cash flow statements feed a three-statement forecast and a
discounted cash flow, with the equity bridge, sensitivities and a reverse DCF
alongside. Success is a model the user can follow line by line and trust to be
either right about what the filing supports or explicit that it can't say.

## Positioning

- **Refuses rather than guesses.** Where the filing cannot support a valuation
  (a balance sheet that doesn't balance, a missing valuation input, a claim on
  equity with no amount, a listing whose currency or share basis can't be
  established), the company is refused with a stated reason instead of being
  valued on an approximation.
- **All workings visible.** Every forecast figure comes from a named, editable
  assumption, and the whole model exports to a live Excel workbook whose
  formulas recalculate and whose Checks rows must be zero.
- **No verdict.** The gap between the model's value and the market price is
  shown; the product never labels a company buy, hold or sell.

## Operating Context

- Company search, the palette, the menu and a coverage directory all lead into
  a company the same way: they open that company's page at its Overview tab
  (`/company/<ticker>/overview`). The qualitative questions are part of
  BUILDING a model, reached from the Model tab, not a toll gate on the way in.
  (Until 12 November 2026 every route passed through the questions first, so a
  reader who chose a company was asked ten judgements before seeing it.)
- The company view pairs historical statements with the forecast, driver
  sliders, the DCF and bridge, market-approach comparables, residual income for
  banks, and "how it's calculated" views of the working.
- The Excel export is a primary deliverable, not a side feature: users study
  and extend it outside the site.
- Data comes from SEC XBRL filings and Yahoo Finance at request time
  (`api/company.js`), deployed on Vercel.

## Capabilities and Constraints

- Figures a filing does not report are shown as "not reported", never as zero.
- A model with a nonzero balance check is never shown with a valuation.
- Known defects and limitations are tracked in `KNOWN_ISSUES.md`; the modelling
  conventions it is audited against are in `CONVENTIONS.md` and
  `CONVENTIONS_AUDIT.md`. Interface copy must not claim more accuracy than those
  record.
- Terms in use: equity bridge, net debt, minority interests, refusal, reported
  vs forecast years, perpetuity and exit-multiple terminal values.

## Brand Commitments

- Name: Marginalia, from the "financial marginalia": the workings behind the
  headline figures.
- Tagline in use: "A Ledger That Never Lies".

## Evidence on Hand

- Real outputs for the covered companies, reproducible from filings.
- `public/og.png`, favicons and app icons.
- No testimonials, customer names, usage figures or accuracy benchmarks exist;
  future work must not invent them.

## Standing Rules

**Keep the code structured and clean at all times: no dead code, no leftover
settings, no duplicate logic.** Nihar, 5 December 2026.

Not a tidying preference — a correctness rule, because every one of these has
already cost a session here. A leftover setting describes a rule the screen
does not follow, so the code stops being evidence of what the site does:
twenty-three responsive type ladders were written against sizes the
stylesheet never gave them, and the closing line of the landing page was set
as the largest type on the site while rendering no larger than a mid-page
subhead. Duplicate logic drifts: a second green a shade off the palette's, a
row map kept in two files, a sheet seeded from the engine's own answer
(`KI-4`). Dead code is read as live by the next person and defended as though
it mattered.

How it is applied, so it is a rule and not an intention:

- **Delete, do not comment out.** The history keeps what was there.
- **One definition.** If two places have to agree, one of them reads the
  other, and a check compares them where they cannot.
- **A setting that changes nothing is removed, not documented.**
- **Prefer a check to a note.** The ratchets — `LEGACY_HEX_COUNT`,
  `TYPE_RATCHET` — exist so a debt can only shrink. A debt with a number on it
  is being paid down; a debt in a comment is being kept.
- **Tidy the thing you are already holding.** Cleaning one component while
  editing it is the job; a repository-wide sweep is its own job, with its own
  commit.

## Product Principles

1. The filing is the authority: a number the filing doesn't support doesn't
   appear.
2. Say no out loud: a refusal with its reason beats a plausible-looking value.
3. Show the working: any figure can be traced to its assumption or its filed
   source.
4. Inform, don't advise: present value against price without a recommendation.
