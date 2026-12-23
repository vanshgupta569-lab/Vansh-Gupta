# Marginalia — Roadmap

The forward plan for Marginalia: what is built, what is next, what is waiting and why, and what was decided against. Statuses current as of 28 September 2026.

**This file is the plan. It is not the defect list.** Things that are wrong with what already exists live in `KNOWN_ISSUES.md`. How the engine actually works lives in `METHODOLOGY.md`. Modelling standards live in `CONVENTIONS.md`, and how the code measures against them in `CONVENTIONS_AUDIT.md`. What the sources do not publish lives in `DATA_CONSTRAINTS.md`. The house rules every session reads first are in `CLAUDE.md`. Read those alongside this one.

**The product plan behind this file is `docs/VISION.md` and `docs/FEATURES.md`** (converted 17 October 2026 from the Word originals kept in `docs/plan/`). VISION is what Marginalia is, who it serves, the platform structure and every planned item with its status. FEATURES is every feature of the 27 studied tools plus FRED and Yahoo Finance, how Marginalia provides each, and the 30 combined features no single tool offers. **Where this file and those two disagree, those two are the plan and this file is behind** — say so rather than reconciling them quietly.

## How to maintain this file

- When an item ships, change its status to LIVE and move it to the Shipped log at the bottom, with the commit hash.
- When a new idea is raised, add it as IDEA in the right section. It stays IDEA until Nihar decides to build it.
- Never delete an item silently. Something not being built goes to "Decided against" with the reason.
- If a planned item turns out to be already built, mark it LIVE and say so — several were found this way.
- Keep `KNOWN_ISSUES.md` and this file separate. A defect found while building a roadmap item goes there, not here.

## Status words

**The plan's words, from `docs/VISION.md`.** Sections 13 onward use these, and
new entries anywhere should. The older sections keep the words they were written
with; the mapping is below rather than a rewrite, because rewriting a hundred
existing lines would lose the dates and hashes attached to them.

| Status | Meaning |
|---|---|
| Built | Live on the site and verified. |
| In flight | Part-built. |
| Now | Next six months. |
| Next | Six to twelve months. |
| Later | Waits on another piece being built first. |
| Paid · last | Needs money — licensed data or paid services. Built and tested on a small or free sample now; the paid part bought just before public launch. |
| Idea | Raised, not yet decided. |
| Dropped | Decided against, with the reason. |

**Nothing waits on SEBI.** A regulated feature — ratings, target prices,
recommendations, research carrying an opinion — is built now with the
regulations designed in, and switched on at launch once the licence is in hand.
There is no "blocked on SEBI" status because there is no such item.

| Older word, used in sections 1–12 | The plan's word |
|---|---|
| LIVE | Built |
| IN FLIGHT | In flight |
| NEXT | Now |
| QUEUED | Next, or Later where it names what it waits on |
| BLOCKED | Later, with the thing it waits on named |
| IDEA | Idea |
| DROPPED | Dropped |

---

## The design rule

**The machine does the arithmetic; the human keeps the judgement.**

Financial modelling has not been automated because it is not arithmetic — it is a sequence of judgements. Whether a carpentry expense is direct or indirect. Whether a legal settlement recurs. Whether a lease is debt. Whether last year's margin or a five-year average is the fair base.

So every judgement in the model is surfaced, given a default drawn from the filings, made overridable, and recorded with its basis and the user's reason. Section 2 is that layer. It is the centre of the product rather than a feature within it, and it is what makes a model defensible line by line.

This is a design principle, not copy. It belongs in this file and in the shape of the product. It does not belong on the site or in a workbook: a deliverable that argues for itself is not one a professional will send to a client.

## Standing decisions

These shape everything below. Changing one is a decision for Nihar, not a code change.

- **Models are built by the engine only.** No hand-built company models on the site. The hand-built Apple data file remains a test fixture and a verification reference, not a product.
- **Judgements belong to the user; arithmetic belongs to the engine.** Where a modelling choice exists, the site states the default, says where the default came from, and lets the user change it. It never hides a judgement inside a calculation.
- **Every module is verified before it ships.** The engine was verified against a hand-built workbook across 369 checks; the harness in `verify/` now does this continuously. A new module is verified first against its own internal arithmetic — the identities that must hold in any correct model, whoever built it — and second against published worked examples, as a cross-check rather than an authority. Where ours and a published example disagree, investigate; do not defer. *(Replaces the former rule that nothing ships before Nihar has built it by hand. Retired 28 September 2026: the standard stays, the wait does not.)*
- **Never blend valuation methods.** The three approaches are shown side by side. The perpetuity and exit-multiple terminal values are shown separately, never averaged (`933fc2c`).
- **Refuse rather than approximate.** A company the engine cannot honestly model gets a plain-English refusal naming what is missing, not a number. Missing data is never silently treated as zero.
- **Reported, corrected, reclassified and modelled are four visibly separate states.** A corrected figure is never shown as filed; a reclassified one is never shown as reported.
- **Explain mechanics, not merit.** A fact plus a definition is education; calling a number a warning sign is an opinion on a security.
- **No false or unverifiable claims.** Anything not built is labelled as being built.
- **Use AI only where its output can be checked against a source.** Extraction with the sentence quoted and its page number is fine; generating a judgement is not.

---

## Launch principles

Decided 12 October 2026. These govern the order of work, not its content, and
they are the reason several items below read "built now, switched on later".

1. **Nothing waits on SEBI.** Every feature is built now on the private site,
   including ratings, recommendations and research that carries an opinion, with
   the regulations designed in from the start. Building it later would mean
   designing the disclosure, the track record and the audit trail later, which
   is how they get bolted on badly.
1. **The site goes public only after the licences are received.** Private until
   then. A regulated feature is built and left switched off; the switch is the
   licence, not the code.
1. **Paid items are built last**, just before launch: licensed global prices,
   live options data, analyst estimates, WhatsApp message delivery, document
   storage for uploads, AI document reading at full scale, MCA document fees at
   scale. Each is built and tested on a small or free sample first, so the money
   buys coverage rather than discovery.
1. **Not wanted at all**: scraped contact databases, and placing trades. See
   section 12.
1. **Outreach to users starts once the product is fully developed.** Not before.

---

## Now and next

1. **`KNOWN_ISSUES.md` holds two screen faults and nothing that moves a valuation.** `KI-27` — a saved model storing its sliders and not the judgements it was built on — was opened 10 October 2026 and closed 12 October 2026. `KI-25` and `KI-26` remain, both faults on the screen rather than in a number. The list reaching zero is the work, not the milestone, and the history of this item is the reason: it stood empty from 2026-09-27, and building the Assumptions sheet on 2026-09-28 opened five and closed all five the same day: assumptions with no recorded basis (`KI-22`), the operating margin slider under-moving (`KI-23`), the discount rate and growth fade the workbook held still where the engine recomputes them (`KI-20`, `KI-21`), and the cost of debt found by sweeping for the same pattern (`KI-24`). All five are the `KI-4` shape — a workbook seeded from the engine's answer, right at rest and wrong on the first edit. Nineteen numbered defects were opened between 22 and 27 September: fourteen fixed, three established as things the filings cannot settle, one needing disclosure. The list staying empty is the work, not the milestone, and a sheet whose job is to write down what every number rests on is the kind of work that refills it.
2. **NEXT — Primary-filings data layer** (section 1). The largest piece of work and the foundation for almost everything below.
3. **IN FLIGHT — The judgement layer** (section 2). Expense classification shipped 10 October 2026 and built the layer's machinery with it; the adjusted EBITDA bridge shipped 11 October 2026 and is the artefact it produces. The one to take next is **what counts as non-recurring, item by item** — an exclusion today is set aside in every reported year, which is the right unit for a line a company should not have and the wrong one for a settlement it paid once, and the bridge says so on its own face.
4. **LIVE — Standard chart of accounts** (section 4, `4a61ac2`, 10 October 2026). It was the cheap item several later ones depended on, and three of them have since been built on it: peer spreading, the house template and the EBITDA bridge.
5. **Built — `CLAUDE.md` house-rules file** (section 8, 17 October 2026). The house rules every session reads first: one job per session, the three-document split, the standing decisions, the traps, the launch principles, and the first design principle.
6. **Now — the new product plan** (`docs/VISION.md`, `docs/FEATURES.md`, brought into the repository 17 October 2026). Sections 13–18 are the new areas: global company pages and the screener, research, the investor area, the deals site, the add-in and API, macro.
7. **Next — the four decisions of 17 October 2026** (section 19): one system as an open planning item, the figures screen redesigned around model heads, the loading screen rebuilt on the company's own numbers, and the first design principle. Two of them reverse things that are Built, which section 19 says plainly.

---

## 1. Primary-filings data layer

**Status: NEXT.** Raised 21 September 2026. Broadened from India-first to international on 28 September 2026.

### Why

For US companies the site already reads the company's own filing: SEC XBRL, primary data, not a third party. For every other company it reads Yahoo Finance, which licenses fundamentals from vendors who extract them from the same filings. That extra layer produced the worst defects of September 2026: statements in yen labelled as dollars, ADR share counts scaled inconsistently, Brazilian companies whose currency field contradicted every figure. The fix at the time was to refuse 38 US-listed foreign companies.

**What it would remove, counted.** `DATA_CONSTRAINTS.md` records five vendor gaps that reading filings directly would close outright: stock compensation never broken out (17 valued companies), bank dividends not split between common and preferred (18), depreciation not separated from amortisation (9), the depositary-receipt ratio (38 refused listings), a reporting currency stated two ways (3 refused).

Three further advantages: figures extracted from public filings are **ours to redistribute**, which licensed data is not; the data arrives **in our own shape** with provenance per line; and the standardised statements are **a product in their own right** (stages 2 and 3).

### What stays the same

Much of September's engine work was not caused by the source. Home Depot's debt tag containing its leases, Wells Fargo reporting common-only dividends, American Express filing preferred at par — all in the companies' own SEC filings. Companies tag the same thing differently everywhere. The standardisation layer in `deriveModel.js` is the real asset and is kept.

### Sources, by jurisdiction

Availability and terms of use must be confirmed per source before building. A working map, not verified fact.

| Market | Primary source | Status |
|---|---|---|
| United States | SEC XBRL company facts | LIVE |
| India | BSE and NSE results in XBRL; MCA filings | First target |
| European Union | Annual reports in iXBRL under ESEF | Second |
| United Kingdom | Companies House and RNS iXBRL | Third |
| Japan | EDINET XBRL | Fourth |
| Australia | ASX and ASIC | Fifth |
| Canada | SEDAR+ | Sixth |
| Elsewhere | Varies | Current path or refused until a primary source exists |

**Ordering principle:** by likely paying users, not by ambition. India first because Reliance and TCS are refused today and it is the market Nihar can check by eye. The order after India is open and should follow where demand appears.

### Stages

1. **India from exchange filings.** Replace the Yahoo path for NSE and BSE companies. Measure against current Yahoo figures before switching, so every difference is explained rather than silently introduced. Currency and share count come from the filing itself.
2. **Standardised reported statements, downloadable on their own.** For a user who does not want a model. Every line traced to its filing, provenance per line, "not reported" where the filing is silent — never a zero. Unblocks the house template upload (section 9).
3. **Reclassification layer.** See section 2 — this is where the judgement layer meets the data.
4. **Other jurisdictions**, in the order above.

### The Indian risk-free rate

**Built, monthly, from two publishers** (`23b472b`, and the OECD made primary on 2026-10-25). The item said
BLOCKED and it is no longer true: every INR company is valued. The rate is the OECD’s Main Economic
Indicators long-term interest rate for India — monthly, CC BY 4.0 since 1 July 2024 — read from the
OECD’s own API, with FRED’s republication of the identical series kept behind it. Both carry 178 months
from 2011-12, 175 of them identical to the last digit, so whichever answers gives the same rate.

**What is still open, and it is smaller than it was.** The rate is *monthly*, not daily: the cost of that is
measured in `DATA_CONSTRAINTS.md` (monthly sampling itself moves a one-year mean by 0.1–0.3bp on the two
currencies where both series exist; the real unknown is whether the OECD’s Indian series is constructed
like FBIL’s, and there is no reachable Indian daily series to measure that against). The published
benchmark is FBIL’s 10-year G-Sec par yield and showing it on a website needs a **paid licence — Paid ·
last**. RBI republishes the latest observation with no history; CCIL’s terms forbid automated collection;
NSE publishes a total-return index rather than a yield. A daily Indian series is what would close it.

### Constraints

- Each jurisdiction is its own integration with its own taxonomy. Ind AS, IFRS and US GAAP tag the same item differently; each mapping is built and verified separately. **Outsourceable**: the tag-mapping research needs no repository access.
- Confirm terms of use permit redistribution before stage 2 goes public.
- Every rule in `CONVENTIONS.md` and every refusal applies unchanged. A new source is not a reason to relax one.

---

## 2. The judgement layer

**Status: IN FLIGHT.** Raised 28 September 2026. The centre of the product.
Expense classification, the first structural judgement, is LIVE (`9980f72`,
10 October 2026) and the layer's four rules are built with it: a default that
says where it came from, an optional one-line reason, a visible return to the
default, and an immediate rebuild with the previous value still beside it. Each
judgement below inherits that machinery rather than rebuilding it.

The **adjusted EBITDA bridge** is LIVE with it (11 October 2026): the artefact
the layer produces, naming what the reader has built out of a correction and an
exclusion, on the screen and as its own sheet in the workbook. It is the first
place the layer stops being a set of controls and becomes something a firm
sends to a client.

Financial modelling resists automation because it is a chain of judgements, not a calculation. This layer makes every one explicit, defaulted, overridable and recorded.

### The rules

- Every judgement has a **default drawn from the filings or a stated convention**, and the default says where it came from.
- Every override takes an **optional one-line reason**. Without it a model is traceable in its figures but not in its decisions.
- Every override has a visible **return to default**. Without it people stop experimenting.
- Changing a judgement **rebuilds the model immediately**, with the previous value still visible beside it.
- A judgement is never applied silently. `METHODOLOGY.md` names the default for each.

### The structural judgements

| Judgement | Status | Notes |
|---|---|---|
| Expense classification — direct, indirect, selling and distribution, administrative, excluded | **LIVE** | The example that started this. On the figures screen, between reported and modelled. Four lines classifiable, typically three per company; the default for each states where it came from, and the engine's treatment stays beside the user's. Moving a line between the four operating categories moves no figure (nil drift, measured); excluding one is the choice with arithmetic in it (Reliance 706.52 → 1,683.09). Reported operating profit ties to the filing under every classification. Carried into the workbook's two reserved Assumptions columns. `METHODOLOGY.md` §22d. |
| What counts as non-recurring | QUEUED | Currently a median rule, plus a whole-line exclusion from expense classification. Still needs the per-item, per-year choice: a line excluded today is excluded in every reported year, which suits a cost the business no longer carries and not a settlement paid once. |
| **Operating versus non-operating** | **LIVE** | The below-the-line hook, 4 November 2026 (§19b). A cost moved to other income and expense or to finance cost leaves the forecast operating base and is charged below the line; operating profit and EBITDA rise by the amount and pretax profit does not. Cost of sales is refused, measured: the forecast derives it from the gross margin rather than carrying its own amount. `METHODOLOGY.md` §22d. |
| Capitalise or expense | QUEUED | |
| Which working-capital line follows revenue and which follows cost of sales | QUEUED | The engine already declares its rule (`c60cb3a`); this exposes it. |
| Whether a lease is debt | **LIVE** | The debt hook, 4 November 2026 (§19b). The engine's rule is the default and is stated on the line: a finance lease is debt because operating profit carries only its depreciation, and a US GAAP operating lease is not, because the rent is already charged in full against the cash flow the enterprise value is built from. Either can be moved onto or off the debt head, and net debt follows. `METHODOLOGY.md` §22d. |
| What else is debt-like — pensions, provisions, contingent consideration | QUEUED | **The machinery is built** (the debt hook, §19b): any balance-sheet line can be moved onto the debt head and net debt follows, and payables already can be. What is missing is the DATA — neither free source returns a pension deficit, a provision or contingent consideration as its own field, so there is no line to offer. It arrives with the primary-filings data layer (§1). |
| How much cash is surplus rather than operating | QUEUED | Default is the company's own lowest filed cash-to-revenue ratio (`a061abc`). |
| Effective or marginal tax rate | QUEUED | |
| Useful lives | QUEUED | |
| Forecast basis — last year, average, minimum, median | QUEUED | Currently the last reported year, recorded as design choice D1. |
| Segment aggregation | BLOCKED | Needs segment data (section 1 or item 13/14). |
| Peer set | IN FLIGHT | Fifteen candidates returned and the user picks (item 16, LIVE). **Extend**: search and add any company, remove any, exclude a peer from the median while keeping it visible, and a reason per inclusion or exclusion — which is also the comparables justification sheet (section 9). |
| Terminal method and rate | QUEUED | Both methods already shown separately; which one drives the headline is currently our choice. |
| Share count — filed or rebuilt by the treasury method | QUEUED | |
| Promoter salary and related-party rent normalisation | QUEUED | Private companies. |

### The smaller ones

Each is a few lines of work and disproportionately useful.

| Judgement | Status |
|---|---|
| Which historical years to include — exclude a COVID year or a one-off peak from every average | QUEUED |
| Which year is the base for margins | QUEUED |
| How growth is measured — median, compound, last year, or typed | QUEUED |
| Per-line forecast method, so cost of sales can follow revenue while SG&A follows a growth rate | QUEUED |
| Editing a forecast cell directly, with the driver recomputed behind it | QUEUED |
| Forecast length — five, seven or ten years | QUEUED |
| Mid-year or year-end discounting | QUEUED |
| Beta — own, peer-derived, or typed | QUEUED |
| Exit on EV/EBITDA, EV/EBIT or P/E | QUEUED |
| Whether a control premium applies | QUEUED |
| A restated year read as restated or as originally filed | QUEUED |
| Trailing twelve months or last full year as the base period | QUEUED |

### What turns the list into a product

| Item | Status | Notes |
|---|---|---|
| **Adjusted EBITDA bridge** | **LIVE** | Reported EBITDA from the filing, every correction and every exclusion as its own line with the reader's reason, adjusted EBITDA at the foot, per reported year. Three live ties, its own workbook sheet. The artefact a valuer, a lender or a buyer actually receives. `METHODOLOGY.md` §22e. |
| **Named policies** | QUEUED | Save a set of judgements and apply it to any company. A firm sets its house view once and every analyst inherits it. This is the switching cost, and it arrives through the feature people most want. |
| **Decision trail** | QUEUED | Who chose what, when and why, exported with the workbook. The auditable model: not only figures traced to filings, but decisions traced to people. |
| **What others chose** | IDEA | Once enough people have classified the same line, show the distribution, anonymised. Grows with use; cannot be bought or prompted into existence. Needs a privacy position first. |
| **Corrections database** | QUEUED | Item 11a already captures corrections to extracted figures; nothing currently learns from them. Every correction says a tag was wrong for a company. After a thousand, a normalisation library nobody can replicate. Anonymised and aggregated, never republished per user. |

---

## 3. Engine and valuation methods

### Income approach

| Item | Status | Notes |
|---|---|---|
| DCF, operating companies | LIVE | |
| Residual income, banks and financials | LIVE | Parent's common-shareholder basis (`e277bf5`, `2d02f95`). |
| Reverse DCF | LIVE | Solves against the perpetuity value. **Surface it for retail** (section 7): "at today's price, buyers are assuming X% growth for ten years; it has managed Y%." |
| Refusal logic | LIVE | |
| ~~Health score~~ | **DECIDED AGAINST** | Removed 4 November 2026 (`docs/STUDIO_SPEC.md` S2). The score, its radar and its badge go; the five ratios behind them stay, as plain ratios with their formulas. Section 12 carries the reason. |
| Batch mode | LIVE | |
| Terminal values shown separately | LIVE | `933fc2c` |
| Systematic company sweep | LIVE | `verify/`, `48c95b6` |
| The rendered page checked against the engine | LIVE | `verify:dashboard`, `43b6fee`. Drives the real site in a real browser and compares every figure a reader acts on against what the engine returns in the same process, as formatted rather than as numbers. Covers the refusal path — a refused company must show its reason and no value anywhere, including the football field, the batch screen and the downloaded workbook — and now also the loading screen and the contrast of every element holding text. **This was carried as an IDEA in the previous version of this file and had already shipped.** Restored 28 September 2026. |
| Depreciation on the asset base | LIVE | `4cdec07` |
| Company-specific beta | QUEUED | Asset beta of 1.0 relevered; a real lookback is missing (L25). Becomes a judgement (section 2). |
| Monte Carlo simulation | IDEA | Thousands of runs, inputs drawn from ranges, a spread rather than one figure. Every range must come from the company's own filed history — never arbitrary assumptions, or it is false precision. Five years is a thin base, so show the width of the evidence beside the spread. Build after 9 + 12b. |
| Segment revenue | BLOCKED | Unblocked by the data layer or item 13/14. |

### Market approach

| Item | Status | Notes |
|---|---|---|
| Market approach as a stated method | LIVE | `ac400b6` |
| Choose the comparables (16) | LIVE | Extended by the peer judgement in section 2. |
| Market range on the football field | LIVE | |
| Precedent transactions | BLOCKED | Licensed data cannot be redistributed. |
| Hand-built precedent database | QUEUED | Open offer letters, exchange announcements, annual reports. Every row links to its filing. Unblocked by the data layer. |
| Written redistribution permission from a vendor | QUEUED | Ask before signing any seat licence. |

### Asset approach

| Item | Status | Notes |
|---|---|---|
| Book, tangible book and net current asset value | LIVE | |
| Liquidation value with user-set recovery rates | IN FLIGHT | |
| Method suitability stated on screen | LIVE | `b8e7615`. **Already built, found on checking 28 September 2026** — it predates this file. Property, plant and inventory as a share of total assets decides it at a 20% threshold, and the sentence states which case the company is in rather than leaving the reader to assume: for an asset-light one, that these figures "are correct and largely beside the point. They are shown as a floor, not as a valuation." |
| Three-approaches summary on the company screen | QUEUED | The football field already draws all three side by side. What does not exist is the summary block. |

### Committed backlog

| Item | Status | Notes |
|---|---|---|
| 11a — correct the extracted figures | LIVE | |
| Mark a corrected figure on the historicals table | QUEUED | The one gap left from 11a. |
| 12a — rule-based flags, no AI | QUEUED | Seven checks over data already fetched. States what the numbers do; never characterises them. |
| 9 + 12b — scenario comparison side by side | QUEUED | Runs on the corrected figures and the flags. |
| 13 + 14 — AI reads the filed documents | QUEUED | Related parties, contingent liabilities, litigation as disclosed, auditor qualifications, CARO remarks, segment revenue. Extraction with quote and page number only. Roughly ₹15–60 a company. **This is where n8n earns its place** (section 8). |
| 17.1 — debt capacity and covenant headroom | QUEUED | Shares machinery with the LBO module; building it first makes the LBO cheaper. |
| 10b — more qualitative factors | LIVE | Twenty-three questions, from ten. |
| 17.4 — industry research reports | QUEUED | Written, not computed. |
| 17.3 — FP&A, narrow version | QUEUED | Budget alongside actuals. |
| 11b — upload a financials file | BLOCKED | Needs paid hosting, a parsing budget and a written data policy. Partly superseded by the data layer. |

---

## 4. The workbook and exports

The Excel export is what a paying user is most likely to value. Nobody else supplies a ready-built, convention-formatted, live three-statement workbook for a listed company.

| Item | Status | Notes |
|---|---|---|
| Live working model | LIVE | |
| Ten sheets, statements and annexures linked live | LIVE | |
| Checks sheet | LIVE | |
| Sources sheet | LIVE | |
| Ratios sheet with data bars | LIVE | |
| Circularity switch | LIVE | Verified converging in real Excel. |
| Revolver as a proper roll-forward | LIVE | |
| **Assumptions sheet** | LIVE | Every assumption on one sheet, with the value used and the basis it was derived on, second in the tab order after the Cover. Each value is a live link to the cell it comes from rather than a copy, and each basis is read from the engine's own `provenance` and declarations rather than composed by the sheet — the `KI-4` rule applied to prose. It did force the engine to state a basis it had been leaving out, which was the point of building it: four provenance sentences named a measurement where a clamp or a fallback had quietly replaced it, and two assumptions had no basis at all (`KI-22`, written and retired in the same commit). Writing the buyback sentence established that a derived company's "authorised ceiling" is its own spend and its percentage exactly 1.0, correcting `METHODOLOGY.md` §10. Following each value to the cell it drives turned up `KI-20` and `KI-21`; renaming a field to match what it holds turned up `KI-23`. The two judgement-layer columns are headed and left empty. |
| **Standard chart of accounts** | QUEUED | A rigid schema so every company's line items sit at identical row positions. Sounds dull; is the most commercially valuable item here. A firm writes a macro once and runs it on every model we produce. Nothing a chatbot outputs is positionally stable, and a standard is hard to leave. Do this before the peer workbook and the template upload, which both depend on it. |
| **Cell-level deep linking** | QUEUED | A hyperlink inside each historical cell opening the filing it came from. The provenance exists; this exposes it in the file itself. |
| **Tamper highlighting** | QUEUED | Conditional formatting marking a cell where a formula has been overwritten with a typed number. The workbook enforcing its own integrity after it leaves us. |
| **Dynamic scenario manager** | QUEUED | A dropdown switching Base, Bull and Bear across every schedule. Pairs with 9 + 12b. |
| Named ranges and input validation | QUEUED | |
| Automated calendarisation | QUEUED | Align differing fiscal year ends to a common twelve months. Needed by the peer workbook. |
| Native Excel charts | BLOCKED | ExcelJS has no chart API. Data bars are the substitute; hand-written chart XML is the route if it matters. |
| Tearsheet, the one-pager | QUEUED | A print layout over figures already computed, which computes nothing itself. **D1 confirmed 4 November 2026** (`docs/TEARSHEET_SPEC.md`): the THREE APPROACHES SIDE BY SIDE on the one-pager, ownership on the two-pager. One layout in a shared 680 × 943px box for A4 and US Letter (D2); rupee companies in crore and everything else in million or billion (D3); the browser's print-to-PDF first and a server download after (D6). |
| **Peer spreading workbook** | QUEUED | Target and up to ten peers on identical formula-driven tabs. Depends on the standard chart of accounts. |
| **Excel add-in** | IDEA | Professionals live in Excel, not in browser tabs. Refresh a model, pull a figure, set a judgement, from inside the sheet. This is how the terminals became habits rather than websites. |
| Excel round trip | IDEA | Take the model out, work on it, bring it back. |
| Batch export | IDEA | Twenty companies at once. |

---

## 5. LBO, private companies and professional modules

**No longer gated on the learning track.** Each is verified against its own internal arithmetic and cross-checked against published worked examples (see standing decisions).

| Item | Status | Notes |
|---|---|---|
| **LBO module** | QUEUED | Entry multiple, debt quantum and exit multiple in; five-year debt sweep, IRR and money multiple out. Reads the engine's forecast cash flows. The biggest single differentiator. **Verification**: sources equal uses; the debt schedule rolls; cash available ties to the cash flow statement; the exit bridge reconciles; IRR and money multiple agree with each other and with the cash flows. Every one holds in any correct LBO, whoever built it — a downloaded example failing them is wrong, not us. |
| LBO refusals | QUEUED | None for banks, NBFCs or insurers; none where cash flows cannot service the debt. Find the failure point by running it at 4x and 6x deliberately. |
| Label the LBO as a hypothetical take-private | QUEUED | On screen, or it becomes a claim the site cannot stand behind. |
| **Debt capacity and covenant headroom (17.1)** | QUEUED | Build before the LBO; shares its machinery. |
| Typed-input private company form | QUEUED | Owner types revenue, costs, working capital and debt. Runs in the browser; nothing uploaded, stored or transmitted, and the page can say so. |
| Same engine, same schema | QUEUED | If private companies need their own code path, the design is wrong. |
| **Private company comparables from registers** | IDEA | A PE firm looking at an unlisted target has no comparables, because nobody has structured private company filings. MCA in India, Companies House in the UK, ASIC in Australia — all public. Build it as a pattern rather than an India project. Listed comps are a commodity; unlisted comps are not. |
| Document upload for private companies | BLOCKED | Needs paid hosting, a retention and deletion policy, and a confirmation step showing extracted figures against the source page. |
| **Model auditor** | QUEUED | Upload any model — ours or anyone's — and get back: hardcoded values inside formula rows, formulas breaking their pattern across a row, circular references, broken links, whether the balance sheet ties and the cash flow reconciles, sign errors, references to the wrong column. Every associate has been burned by a model that looked fine. Our unfair advantage is the catalogue of failure modes earned finding nineteen of them in our own engine. Hard to copy for that reason. |
| 15 — reformat a user's model to convention | QUEUED | Formatting only, never a number. In the browser via exceljs, so the file never leaves their machine. |
| **Quarterly refresh** | IDEA | A saved model re-runs when new results are filed and says what moved. Turns a purchase into a subscription. **Now buildable**: a saved model carries every judgement, so re-running one against fresh filings is the restore path with a new payload, and the saved list already prints what an entry was saved at beside what it reopens at when the filings behind it have changed (`METHODOLOGY.md` §22f). |
| **Portfolio monitoring** | IDEA | Covenant headroom across ten companies, flagged before a breach. For PE. |
| **Diligence reader** | IDEA | A 200-page annual report in; related-party transactions, contingent liabilities and auditor remarks out, each with a page link. Overlaps 13 + 14. |
| Method-specific outputs | IDEA | Net asset value in the shape Rule 11UA expects; ESOP valuation; purchase price allocation; fairness opinion; impairment testing. Each is a document someone is paid to produce. Nihar to say which comes up most. |
| MD&A and risk-factor diff | IDEA | Red and green comparison of management discussion between two annual reports. Depends on holding both documents. |

---

## 6. The screener — competing with Yahoo and Screener

The data layer makes this possible; this section is what to do with it. International from the start, in the order of section 1.

| Item | Status | Notes |
|---|---|---|
| Reported filings displayed, every line traced | NEXT | Stage 2 of the data layer. **Click-to-source drawer**: the XBRL tag, the filing date, a link to the filing itself. Credibility no competitor offers. |
| **1-click data to model** | QUEUED | A button converting ten years of history into a live model. The handoff between the two halves of the product. |
| **Interactive EBITDA normalisation** | QUEUED | Toggle non-recurring items below the reported statement and watch adjusted EBITDA, margins and multiples recompute. The judgement layer applied to the screener. |
| **Segment and geographic tabs** | BLOCKED | Needs segment data. |
| Computed beta, with its window stated | QUEUED | From price history we hold, not bought. |
| Price and dividend history | QUEUED | |
| Screening across the universe | QUEUED | On figures we extracted, not licensed — so redistributable. |
| **Governance and risk badges** | QUEUED | Auditor qualifications and resignations, CARO remarks, contingent liabilities above a stated share of net worth, related-party transactions as a share of revenue over time. **In India these are the best early warnings available and no free source surfaces them.** Wording must state what the filing says, never characterise it. |
| Promoter pledging, and its change quarter on quarter | QUEUED | India. Among the most predictive disclosures there is. |
| Shareholding pattern changes | QUEUED | India. |
| Credit rating actions, bulk and block deals, board changes | IDEA | India. |
| Restatement history | IDEA | What a year said when first filed against what it says now. A by-product of holding filings, not a feature built for its own sake. |

---

## 7. Content, education and the naive investor

| Item | Status | Notes |
|---|---|---|
| Margin Notes, 19 notes and screen | LIVE | |
| Buffett lens callouts | LIVE | Thresholds deliberately excluded; the book credited. |
| Eight SEO explainer pages | LIVE | `/learn/`, static HTML at build time. |
| Did you know, on the loading screen | LIVE | 53 notes. |
| **Naive investor section** | QUEUED | For someone who invests on instinct and wants a better-informed one. **The trap is that "insights" becomes recommendations**, which breaks explain-mechanics-not-merit and moves toward SEBI's definition of a research report. The version that does not: explain the company's own history back to them, in plain language, every number traceable. Show where the money comes from by segment and geography; who else has a claim on it before shareholders; **what the market is currently assuming**, from the reverse DCF, against what the company has actually managed; three sliders for growth, margin and discount rate with "move these until you believe them"; how steady the business has been over ten years; and what the accounts do not tell you, from `DATA_CONSTRAINTS.md` in plain English. **Build after the data layer** — pointing it at vendor data for Indian companies means showing wrong numbers to the people least able to spot them. |
| Landing page rewrite | QUEUED | Less theory; a clearer statement of what the site does. |
| Explainer video | QUEUED | Record once, when nothing significant is left to add. Screen capture of the real product, with cursor-tracking zoom added in post. |
| Animated advertisement | IDEA | |
| Damodaran resources | IDEA | Check what is freely usable and under what terms. |
| MCQ platform | IDEA | A separate product. |

---

## 8. Distribution, site, workflow and housekeeping

| Item | Status | Notes |
|---|---|---|
| **Chrome extension** | IDEA | A sidebar on a financial site showing our reverse DCF, valuation range and a one-click model download; a peer matrix built from companies selected while browsing; a red-flag marker on the scrollbar of an open annual report PDF. **Two cautions before building**: injecting into third-party sites is a terms-of-service question worth settling first, and an overlay breaks whenever those sites change their markup. The PDF highlighter has neither problem — it works on a file the user opened — and is the part worth building first. |
| Security: validation, headers, CSP, CORS, cache | LIVE | |
| Favicon, link preview, typography, brand assets | LIVE | |
| How this was calculated, as a plain-English explainer | LIVE | |
| Qualitative questions before the model is built | LIVE | Twenty-three of them. |
| Red square in one component | LIVE | `src/design/Mark.tsx`; verify fails if the margin changes. |
| Contrast fix and shared tokens | LIVE | `src/design/tokens.ts`; every token measured against every ground. |
| Privacy and terms footnotes | LIVE | |
| `CLAUDE.md` house-rules file | QUEUED | The standing decisions, Inter and Playfair, costs-are-negative, verify-by-recalculating. The palette and the square no longer need writing down — the suite enforces them. |
| README verdict badge | QUEUED | A public claim that isn't true. |
| Commit the lockfile | QUEUED | `package.json` is tracked and was last committed in `239ccae`. Only `package-lock.json` is still untracked. |
| Development in Cursor with Claude Code | LIVE | Planning and judgement in chat; code in Claude Code, one session per job; content jobs in other accounts. |
| **n8n** | QUEUED | Build it as part of item 13 + 14, not before. It earns its place for work that is long-running, scheduled or calls paid APIs: AI document extraction, quarterly refresh, batch exports. **Not** for routing business logic — refusals and method selection belong in the engine, inside the verification harness. |
| Antigravity for design | IDEA | Proposed split: Claude Code owns the engine and workbook; Antigravity takes screens. Nothing touching the engine or export ships without the suite and every Checks row at zero, whichever tool builds it. |
| One commit per job | LIVE | |

---

## 9. Making it a paid product

The wedge: nobody supplies a ready-built, convention-formatted, live three-statement workbook for a listed company — and nobody at all exposes the judgements behind it. The buyer is the independent valuer, the CA firm and the boutique advisory shop, who need a model that survives scrutiny and currently rebuild one each time. What they buy is defensibility and time, not the number.

| Item | Status | Notes |
|---|---|---|
| Sources and Checks sheets | LIVE | The two sheets that make the workbook defensible. |
| Standardised reported statements download | NEXT | Stage 2 of the data layer. |
| Reclassification layer | NEXT | Section 2. |
| **House template upload** | QUEUED | A firm uploads its Excel layout once; every export arrives in its format. Depends on stage 2 and the standard chart of accounts. Strongest retention feature on the list. |
| Model versioning and freeze | QUEUED | **Half of it is built** (`37c899e`): a set of drivers can be saved under a name with a note, dated, carrying the value per share at the time, and the whole set exports to a file and imports again — in the browser, per device, which is stated on screen. What is missing is the freeze. It stores the drivers, not the filings they ran on, so reopening it after a refresh will not reproduce the number. That missing half is what would make it an audit file, and it is why this stays QUEUED. |
| Comparables justification sheet | QUEUED | Why each peer was included and each rejected — produced by the peer judgement in section 2 rather than built separately. |
| Draft valuation report in Word | IDEA | The deliverable they are paid for, figures traced to workbook cells. |
| Refresh on new results | IDEA | Turns a purchase into a subscription. |
| Invert the product | IDEA | If the workbook is what people pay for, the site is where a model is configured and checked. Changes what the landing page says. |
| Watch two numbers, not visitors | IDEA | How many people correct a figure; how many open a second company. |
| **SEBI research analyst question** | QUEUED | The definition of a research report covers an opinion as to the value of a security, and the site prints a target price. One question for someone qualified **before any money is taken**. |
| Cost of being paid | IDEA | Uptime, support, refunds, invoices, GST. Price high to few rather than low to many. |
| Paid domain and data provider | IDEA | The data layer may make a paid provider unnecessary for filed figures; prices and market data still need a source. |

---

## 10. The learning track

**No longer a gate on anything.** Retained because it makes the work better, not because the build waits for it. CFA Level II moves this section; it does not move the roadmap.

| Item | Status |
|---|---|
| Comparable companies and precedent transactions | QUEUED |
| LBO | QUEUED |
| Quality of earnings | QUEUED |
| Private company modelling | QUEUED |
| Deal structuring | QUEUED |

---

## 11. Raised, not yet scoped

| Item | Status | Notes |
|---|---|---|
| Risk and debt syndication | IDEA | |
| Industry research as a product | IDEA | Overlaps 17.4. One thing or two? |
| Find comparables as a standalone tool | IDEA | |
| Reading about new startups outside India | IDEA | Input, not a feature. |

---

## 12. Decided against

| Item | Reason |
|---|---|
| ~~Point-in-time filings archive~~ **— reversed 12 October 2026** | Dropped 28 September 2026 on the reasoning that a figure is restated because the first one was wrong, so modelling from superseded numbers is modelling from a known error. **The new plan reverses it** (`docs/VISION.md` §5b, `docs/FEATURES.md` Part D): as-first-reported against restated, with a restatement tracker, is in section 13 as Next. The reversal does not contradict the original reasoning — the model is still built on the current figures — it adds the earlier version as a FACT ABOUT THE COMPANY: a company that quietly revises its history is worth knowing about. Kept here rather than deleted, because the 28 September reasoning is still the reason the model does not forecast from superseded numbers. |
| Branding the output ("prepared using Marginalia") | A customer who must advertise the tool could have used the tool themselves. It devalues the deliverable. Dropped 28 September 2026. |
| Take-private screening filter | Needs a full universe of fundamentals we will not have until the data layer is complete. Revisit then. |
| Scraping court records for litigation | Replaced by what the company disclosed in its own filings. |
| The financial health score, its radar and its badge | **Dropped 4 November 2026** (`docs/STUDIO_SPEC.md` S2, approved by Nihar). A score is an OPINION ON A SECURITY wearing the clothes of a measurement: five ratios went in, one shape and one letter came out, and nothing on the screen could say what the weighting was or why those five were the five. Standing decision 6 is to explain mechanics, not merit, and `docs/FEATURES.md` had already answered Simply Wall St's snowflake with factual checks rather than a scored shape; `docs/VISION.md` never mentioned it at all. **The five ratios stay** — each as a plain ratio with its formula and its own figures, which is the part a reader can check. It was listed LIVE in section 3 and is struck through there. |
| Averaging the three approaches, or the two terminal values | They answer different questions. Side by side, always. |
| Licensed precedent data displayed on the site | Unless a written derived-data permission exists. |
| Hand-built company models on the site | Models are engine-built only. |
| Flooring WACC | A floor is a number chosen to hide a problem. Relevering beta fixed the cause (`5ecd822`). |
| Treating a missing filed figure as zero | Zero is a claim the company reported zero. Show "not reported" or refuse. |
| Gating the build on Nihar having learned the module first | Retired 28 September 2026, and again as "learn it by hand in Excel first" on 11 October 2026. The verification standard replaces it (see standing decisions): verified against the identities a correct model must satisfy, then against published worked examples. |
| Scraped or bought contact databases | Illegal or high-risk under data protection law — Lusha was fined €2 million in Italy in 2026 — and controversial with the investment banking and private equity professionals who would be in them. Replaced by an opted-in verified buyer network. Dropped 12 October 2026. |
| Copying another database (Venture Intelligence, Tracxn) | Build from primary sources only: filings and official registers, each item linked to its own document. A database copied from a database inherits its errors and its licence. Dropped 12 October 2026. |
| Placing trades, or any order execution | Marginalia is not a broker and does not want to be. Every tool that would need it — TradingView's broker integration, Composer's automated execution, paper trading with real accounts — is deliberately not followed. Dropped 12 October 2026. |
| A floor on forecast capital spending | Built, measured and rejected. A floor is a number chosen to hide a problem; the same reasoning as flooring WACC. |
| Exit multiple taken from peer medians | Built, measured and rejected. |
| "No student-built tool has this" as marketing copy | Cannot be verified, so it cannot be said. Dropped 12 October 2026. |
| Third-party ESG and governance risk scores | Shown by Yahoo and Simply Wall St; a score is somebody else's opinion wearing a number's clothes. Replaced by the company's own ESG filings — BRSR in India, ESEF and CSRD in Europe. |
| PowerPoint deck-building tools (agendas, pagination, shapes) | Macabacus does this well and it is not core. Partner instead. |
| Unchecked AI scores or opinions | DeepFundamental's paid AI scores showed NVIDIA's text on Apple's page. AI is used only where its output can be checked against a source. |

---

## 13. Global company pages and the screener

**Status: Now.** From `docs/VISION.md` §5b and `docs/FEATURES.md` Part A. This
supersedes section 6, which was written when the screener was India-only;
section 6 is kept because its entries carry their own history, and where the two
differ this section is the plan.

**The correction that matters:** the screener and the company pages cover
**every listed company in the world**, not only India. A user types a company
name and gets everything Yahoo Finance shows, plus what Yahoo does not — actual
reported financials with a link to the filing, a beta and cost of capital whose
method is shown, the country's macro picture, and an editable model.

| Item | Status | What it is |
|---|---|---|
| **The company page as the hub** | **In flight** | **Built on 2026-10-22**: one web address per company and per tab — `/company/RELIANCE.NS/overview` — with all nine tabs in `src/data/companyRoute.ts`, which the page, the router and the browser check all read rather than keeping their own lists. **Overview and Model are built**; the other seven show one line naming what they will carry and nothing that could be mistaken for data. A deep link renders the company rather than the landing page, an unknown tab lands on the Overview, and `vercel.json` rewrites `/company/*` so a shared link works off a cold load. **Searching a ticker lands here** rather than inside the figures editor (2026-10-24); the figures stay one click away on the Model tab, and the payload the search fetched travels with it so the hub does not fetch again. |
| **Quote strip and key statistics** | **Now** | Price, ranges, volume, market cap, enterprise value, the multiples with their quarterly history, margins, returns, per-share figures, growth, leverage, averages, float, holdings, dividends, splits and bonuses. |
| **Chart** | **Now** | 1D to All, line or candles, compared with index or peers, annotated with filings and events, moving averages, total return including dividends. |
| **Risk and cost-of-capital card** | **Built** | **Built on 2026-10-29** on the Overview tab of every company page. Beta calculated here against a broad index for the market the share trades on, with the recipe, the window, the frequency and all five diagnostics shown; the risk-free rate, the mature-market equity risk premium and the country risk premium, each with its publisher and its date; the cost of equity, the cost of debt, the tax rate, the weights and the WACC. Every input editable, and every edit run back through the engine with the value per share beside it. **The two defaults were decided on 2026-10-30** (rule 9 forbids changing them silently): the model keeps its asset beta of 1.0, because switching to the measured slope moves the value per share by a median 2% and by as much as 515% where the fit explains almost nothing, and the measured figure is offered per company with a warning where the fit is too loose to carry it; the **country risk premium is now added by default**, by country of incorporation until revenue-by-country data exists, which costs the 50 companies that carry one a median 4.1% of value. **The cost of debt became a rating on 2026-10-31** (`KI-29` fixed): the currency-matched risk-free rate plus a default spread for a synthetic rating read off interest coverage, from Damodaran's published table, with his separate ladder for financial service firms; the historical effective rate is shown beside it as the cross-check rule 18 allows. **What is not here and says so**: there is no peer-average alternative, because a derived company carries no comparable set; and no rating is an issuer's own, because no free source publishes one. `KI-30` was fixed with it on 2026-10-31: a share count tagged in millions is settled against the filing's own cover page before anything is multiplied by it. |
| **Financials, ten-plus years, every number clickable to its filing** | **Now** | Annual and quarterly, as reported and standardised, TTM, units and currency switch, Sankey and waterfall. Reported, corrected and modelled side by side. |
| **Click any number to see its filing** | **Now** | Source image or page on hover. |
| **Profile, holders, news and filings timeline** | **Now** | Description, sector, employees, fiscal year end, executives and their pay, board, auditors; major holders, insiders, institutions; one timeline of announcements, results, transcripts and filings. |
| **Compare up to ten companies** | **Now** | Any metric, side by side. Ten rather than Yahoo's four. |
| **Data status panel** | **In flight** | **"Where this came from" is built** on the Overview tab: the price and ranges, the statements, the profile and the price history each name their source and the date they are as at. Which automated checks each piece passed is not shown yet. |
| **Screener, worldwide** | **In flight** | **Built on 2026-11-02** at `/screener`, following `docs/SCREENER_SPEC.md` (build step 4). **Built**: a universe picker (one listing per company, banks in or out or only, country, exchange); filters as removable chips with a live match count; a text-query view that is the same set of filters written out; ratios of the reader’s own, previewed before they are kept and usable as a column, a filter and a sort key; six column sets; sorting on every column with a figure that is not a figure always last; **"N companies excluded: figure missing"**; and the screen in its own web address, so the link in the bar is the screen. 16 metrics over 178 companies, each column publishing its formula, its source and the period each figure covers. **Not built and said so on the screen**: no download, because 93 of the 178 rows carry vendor figures this site is not licensed to redistribute and a file that quietly left them out would be worse than none; saved screens are in this browser only until accounts arrive in step 7; and the nightly precompute rule 10 asks for is a script run by hand (`npm run screener:table`) rather than a schedule. **Section C is enforced in code, not trusted to a label**: the banned-word list is the spec’s own and is checked against every label, formula, source, operator, column set, absence reason and the screen’s rendered words; the presets are named by their rules ("Return on equity > 15% and Debt / equity < 0.5"); and there is no composite score, so none can be the default sort. **A limit renamed rather than papered over**: nothing either source publishes says which listing of a company is primary, so the flag is called `homeListing` and means the listing quoted in the currency the company reports in — right for Reliance, RBC, HDFC Bank and Vale, wrong for HSBC, which reports in dollars so New York beats London. It hides 24 duplicate listings and hides nobody in the 3 groups it cannot place. **Proved by breaking**: a missing figure made to fail a filter quietly (13 faults, 57 companies dropped on EV/EBITDA alone without being counted); the not-meaningful rule removed so banks are asked what banks cannot answer (430, and the table’s n.m. count falls from 288 to 0); a banned word put in a column label; and the match count knocked off by one (513 between them, both also reported in the browser). **Still Next**: AND/OR logic, a pivot view, rank-within-screen, alerts, and the ownership, insider, short-float, earnings-date and volatility filters, none of which the data layer carries yet. |
| **Company FAQ pages** | **Now** | "What is Reliance's debt?" answered on the page with its source. Brings search traffic. |
| **Seasonality, returns against industry and market** | **Next** | Average returns by month; how the stock compares. |
| **Point-in-time: as first reported against restated** | **Next** | Each figure as originally reported and as later restated, with a restatement tracker — FRED's ALFRED applied to filings. **This reverses the 28 September 2026 decision in section 12**; see the note there. |
| **ESG from the company's own filings** | **Later** | BRSR in India, ESEF and CSRD in Europe. Never a third-party score. |
| **Global prices with display rights** | **Paid · last** | Built and tested on free development data; licensed end-of-day prices bought before launch, delayed intraday after. |
| **Analyst estimates and consensus** | **Paid · last** | Licensed before launch. The screens that compare estimate, guidance and the user's own assumption are built now. |
| **Options chain and implied volatility** | **Paid · last** | End-of-day first from NSE files; live data needs a display licence from an authorised vendor. |

**Where the data comes from, by country** (FEATURES Part A): United States — SEC
XBRL, free, already used. India — NSE and BSE XBRL, MCA for private companies.
European Union and UK — ESEF filings via filings.xbrl.org, Companies House for
UK accounts. Japan — EDINET, free API. South Korea — OpenDART, free API. Then
Canada (SEDAR+), Brazil (CVM), China (CNINFO), Taiwan (MOPS), Australia (ASX).
Risk-free rates and macro from FRED, central banks, IMF and the World Bank.
Equity and country risk premiums from Damodaran's free annual publication, cited
and dated, user-overridable.

**Every page says which stage its country is at.** Full global coverage is a
multi-stage build and prices are a real cost; the order follows the data.

### 13a. What every company page must carry

**Status: the list is agreed; the items carry their own statuses.** Recorded
2026-10-20. Section 13 above says what the company page *is* — one address per
company, a tab per section. This is the contents: the information a page must
provide before it is finished.

**The bar is Screener.in, matched or exceeded**, because that is the tool an
Indian user already has and the one they will compare against. Every status
below was read out of the code rather than remembered, and the sources are named
so the next session can check them rather than trust them.

**Stage 1 shipped on 2026-10-22**: the hub, its addresses, and the Overview tab
with the summary figures, the price chart and its five overlays, the about
block and the freshness line. The statuses below are as at that commit.

**Where this page already exceeds Screener**, and these are not in the list
because they are not Screener features: an editable model with every judgement
visible and its default stated, provenance per line, a cost of capital whose
method and window are shown, the adjusted EBITDA bridge, the model heads, the
four visible states, and a workbook with live formulas rather than pasted
values.

| What the page must provide | Status | Where it stands today |
|---|---|---|
| **Summary ratios** at the top of the page | **Built** | **Twelve figures on the Overview tab** (`src/data/companyOverview.ts`): price, change on the day, market capitalisation, the 52-week high and low, P/E, book value per share, P/B, dividend yield, ROCE, ROE, and face value. Each carries a ⓘ with its formula, the filing it was taken from and its source. **Every ratio comes from one filing** — the newest year reporting both halves of it — so no figure is divided by another year’s share count. Face value is a dash with the reason: neither source publishes one, and the SEC’s par value is a different figure. The nine ratios in `src/data/ratios.js` are still the set behind the Ratios tab of the model. |
| — **user-added ratios** | **Now** | Not built. `RATIO_DEFINITIONS` is a fixed list; nothing lets a reader add one. The definition shape already carries a formula string, so a user-defined ratio has somewhere to live. |
| — **alerts on a ratio** | **Next** | Not built. Needs an account and a scheduled job, neither of which exists; the same scheduler the data layer needs (`docs/DATA_LAYER_PLAN.md` §6.2). |
| **Price chart** | **Built** | **The series is kept** from `payloadVersion.ts` v5: ten years of daily closes and a monthly series back to the listing’s start, as the exchange quoted them. Ranges 1M, 6M, 1Y, 3Y, 5Y, 10Y and Max, measured back from the last close rather than from the clock. Drawn as plain SVG in `src/components/priceChart.tsx`. The prices are Yahoo’s and are **development-only** until a licensed feed is bought (`DATA_CONSTRAINTS.md`). |
| **Ratio charts over time** — P/E, EV/EBITDA, P/B, market cap to sales | **Built** | All four, as overlays on the price chart, **computed from this company’s own filings** and never fetched (`src/data/priceSeries.ts`). Each point divides by the filing that was the latest one on that day and says which, so the line steps at a year end rather than sliding; a day before the earliest filing held draws no point at all, and a loss year draws no P/E. `npm run verify` checks thirteen of these against figures worked out by hand. |
| **Sales and margin chart** | **Built** | The fifth overlay: revenue and operating margin, one point per filed year at that year’s end, each on its own scale, not interpolated between them. |
| **About the company** | **Built** | Description, sector, industry, head count and named officers, from the profile fetch in `api/company.js` `fetchProfile`. |
| **Key points** | **In flight** | The qualitative screen carries factors and a revenue CAGR line (`src/components/qualitativeIntro.tsx`); there is no curated key-points block. |
| **Pros and cons, factual only** | **In flight** | The qualitative factors are built, and **standing decision 6 binds this item**: explain mechanics, not merit. A fact plus a definition is allowed; "a strong balance sheet" is an opinion on a security and is not. Screener's own pros and cons mix the two, so this is a place to diverge deliberately rather than match. |
| **Peers** | **In flight** | Peer gathering and a ten-company spread to a workbook are built (`src/data/peerSpreading.ts`, `MAX_PEERS = 10`, `api/comps.js`). There is no peers table on the page itself. |
| — **sector path** (sector → industry → sub-industry) | **Now** | Not built as a path. The two levels that exist — sector and industry — are now shown on the Overview tab; the hierarchy between them is not. |
| — **index membership** | **Now** | Not built. No index constituent list is held. |
| — **editable columns** on the peer table | **Next** | Not built; waits on the peers table existing. |
| **Quarterly results** | **Built** | **1577 quarters and 291 half-years across 176 companies** (2026-10-26). For an SEC filer they come from the 10-Q and 10-K facts, with Q4 worked out as the year less the nine months and every cash flow quarter as this year to date less the last — each one labelled derived and carrying **both** filings. For a vendor payload it is whatever the feed gives, which is about five quarters of income and less of anything else. Up to thirteen are shown, as Screener does. The controls appear only where the periods exist, and a company that files quarterly income but not a quarterly balance sheet is told which of the two it is. The old note, kept because it is still true of the depth: the fetcher reads annual periods only — `extractUSFact` takes annual facts, and `YEARS_WANTED = 5` applies to years. Quarterly XBRL is published for India (`docs/DATA_LAYER_PLAN.md` §2.3) and for the SEC. |
| — **segment results** | **Later** | Not built. Waits on the data layer: the Indian results XBRL carries revenue, result, assets and liabilities by segment on four axes, but **not the segment names** (`docs/DATA_LAYER_PLAN.md` §3), so a table could be drawn with the right figures and no labels. |
| — **raw filing link** beside each quarter | **In flight** | One link per company is carried (`sourceUrl`, the SEC filing list or the Yahoo page). A link per filing, and per line, is what the data layer's store is designed to give (`docs/DATA_LAYER_PLAN.md` §6.3). |
| **Ten or more years of profit and loss, balance sheet and cash flow** | **In flight** | **The Financials tab is built** (stage A, 2026-10-25): the three statements on one screen, Annual and TTM, **every number opening the evidence behind it** — the period, its duration, the basis, the unit, the state and the source, with the XBRL concepts it was read from for an SEC filer and "Vendor feed, development only" for the 92 payloads that come from one. Industrial and bank templates, the bank’s without an operating margin or an EBITDA. **Five years today** (`YEARS_WANTED = 5`). Worth stating plainly: the NSE archive measured on 2026-10-20 resolves only six to seven annual filings per company, so ten years for India needs a second source — the annual reports, or MCA. The SEC's company facts go back further. |
| — **TTM column** | **Built** | **It is read off the periods the company filed, and it says which.** Four quarters where four exist past the year end, the year-plus-half-less-prior-half bridge for a half-yearly filer, and the year itself where the latest filed period is the year. 149 companies now get a genuine rolling twelve months ending at their latest quarter rather than at their last year end; the rest say "TTM (FY basis)" and mean it. A balance sheet line is never summed into it — the column is the latest balance, which is rule 6. |
| — **consolidated and standalone, switchable** | **Now** | Not built, but **the basis is now labelled on every number** (rule 15): "Consolidated" for an SEC filer, and for the vendor feed a plain statement that it does not say which basis these are. The payload carries one basis. Both are published as separate filings in India, so the data exists and the choice is not yet offered (`docs/DATA_LAYER_PLAN.md` decision 5). |
| — **related-party view** | **Later** | Not built. The figures are in the annual report's notes, not in any XBRL this site reads. |
| **Growth tables — ten, five and three years and TTM, for sales, profit, price CAGR and return on equity** | **Now** | Partly there and not as a table: `cagr()` exists in `deriveModel.js` and a revenue CAGR line is shown in the qualitative intro; return on equity is computed. The compounded table is not built, and price CAGR needs the price history above. |
| **Working-capital ratios — debtor days, inventory days, days payable, cash conversion cycle, ROCE** | **Built** | All five are in `RATIO_DEFINITIONS`, each with its formula and, for ROCE, a note saying the denominator Screener uses is not disclosed precisely so the two will not always agree. That note is the model for every figure on this list where the two tools differ. |
| **Company-specific operating figures from the filings** — tonnes, subscribers, stores, same-store sales | **Later** | Not built. These are in the annual report's notes and the management discussion, never in the results XBRL, so this waits on stage 5 of the data layer. |
| **Shareholding, quarterly and yearly** — promoters, institutions, foreign institutions, public, government | **Now** | Not built. Nothing on the site reads a shareholding pattern. For India it is a separate SEBI filing from the results; for the US it is Yahoo's holders block, already fetched for nothing else. |
| — **number of shareholders** | **Now** | Not built. Published in the Indian shareholding pattern, so it arrives with the item above. |
| **Documents — announcements** | **Built** | `api/news.js`, shown on the analysis screen's ticker. |
| — **annual reports** | **Now** | Not built. The link is the cheap half; reading them is stage 5 of the data layer. |
| — **credit ratings** | **Next** | Not built. The rating agencies publish rationales per issuer; the terms of each need checking first, the same question as `docs/DATA_LAYER_PLAN.md` §4. |
| — **concall transcript** | **Next** | Not built. |
| — **concall summary** | **Next** | Not built, and **standing decisions 6 and 8 both bind it**: a summary may quote and attribute what management said, with the sentence and its place in the transcript, and may not characterise it. An AI summary that cannot be checked against the transcript is not allowed. |
| — **concall presentation** | **Now** | Not built; filed with the exchange alongside the results. |
| **Site tools — query-based screens** | **In flight** | A batch run over a ticker list with a CSV download is built (`src/data/batchRun.ts`). A query language over a universe is the screener of section 13's table, statused Next there, and this row should not drift from it. |
| — **Excel export** | **Built** | `src/data/excelExport.ts` and `downloadWorkbook`, with the 138-row chart of accounts, live formulas and the circularity switch. This already exceeds Screener's export, which is values only. |
| — **user notes on a company** | **Now** | Not built. `MARGIN_NOTES` is editorial explanation, not a reader's own notes; saved models keep a reader's work in this browser's `localStorage` (`src/data/savedModels.ts`) and are the nearest thing. **The "Your notes" tab now exists at its own address** and says it is being built; the store behind it is what is missing. |
| — **commodity prices** | **Later** | Not built. Most series that matter are licensed; the free ones would need the same terms check as every other source. |
| — **shareholder search by name**, across companies | **Later** | Not built. Needs the shareholding item above, for every company, in one store. |

**Two things this list deliberately does not promise.** A target price or a
recommendation, which needs the SEBI Research Analyst licence and is built
switched off (section 14, and launch principle 2). And any figure the sources do
not publish: every row above that says "Later" and names the annual report is a
row that waits on the data layer, not on a design.

---

## 14. Research

**Status: Now, with the opinion parts switched on at launch.** From
`docs/VISION.md` §6.

The goal is a research report on any listed company, as good as a broker's
initiation in structure, with every number sourced and every judgement visible.
A report that gives an opinion on the value of a security needs SEBI Research
Analyst registration, so every pack is built in **two modes**: user-authored
(facts, the user's model, the user's conclusion) and Marginalia-authored (with a
rating and a target). The second is switched on after registration.

| Item | Status | What it is |
|---|---|---|
| **One-pager (tearsheet)** | **Now** | Description, price, ten-year key financials, ratios, multiples against peers, the user's model value, ownership changes. |
| **Two-pager** | **Now** | Adds the three-approach valuation, the football field, the guidance record, risk factors as disclosed, insider and promoter activity. |
| **Full research pack, 15–25 pages** | **Next** | Cover; summary written by the user; business and segments; industry; financial analysis; quality of earnings; valuation; scenarios; risks as disclosed; governance and ownership; guidance record; appendix statements; sources. Word and PDF, figures linked to the workbook. |
| **Results note** | **Next** | Within hours of results: this quarter against last year and against guidance, what changed in the model, concall quotes. Facts only. |
| **Concall note** | **Next** | Guidance, targets and commitments, each with the speaker and the minute. |
| **IPO note** | **Next** | From the DRHP: offer structure, use of proceeds, pre-IPO prices, the issuer's own peer list, restated financials, litigation. Every number verified to its page. |
| **Sector report** | **Next** | Industry structure, KPIs, peer table, recent deals. |
| **Ratings, target prices and "our call"** | **Next** | Written by a registered analyst with every required disclosure — conflicts, holdings, extent of AI use. A public track record of every call from day one. Built now; switched on after registration. |
| **Hindi and other languages** | **Next** | As EquiSense already offers. |
| **AI use disclosure built into every pack** | **Now** | AI drafts only from quoted facts and every sentence carries its source. SEBI's 2024 amendment already requires registered analysts to disclose the extent of AI use, so the disclosure is designed in now rather than added at registration. |

**For students:** the same pack is a strong starting point for the CFA Research
Challenge and college competitions.

**Where it lives:** the Research menu (all packs and notes), Company › Research
(one company), Studio › Outputs (generate from your own model).

---

## 15. The investor area

**Status: Next, after the India data layer.** From `docs/VISION.md` §5d and §7.

| Item | Status | What it is |
|---|---|---|
| **Naive-investor section** | **Next** | Insights read off the reported statements. Mechanics, not merit. |
| **Portfolio and holdings import** | **Next** | From broker files or contract notes. |
| **Thesis journal** | **Next** | Why I bought, tied to the model assumptions it rests on; "I will sell if…" recorded at the time of purchase, not afterwards. |
| **Decision scorecard** | **Next** | After a year: which reasons worked, how long winners and losers were held. |
| **Alerts on WhatsApp and email** | **Next** | Filings, results, insider trades, thesis breaks. English and Hindi. Theme alerts across all companies, not only a watchlist. |
| **Who bought or sold this share** | **Next** | A timeline of named people and institutions, with the date traded, the date disclosed, the amount or range, and what the price did 1 week, 1 month and 6 months after. India: insider and promoter disclosures, bulk and block deals, holders above 1% each quarter, takeover-code disclosures, monthly mutual fund portfolios. United States: Form 4, STOCK Act congressional disclosures, Form 278-T for the President and senior officials, quarterly 13F holdings. |
| **Show the delay, always** | **Next** | Insider data is days old, congressional data up to 45 days, presidential reports months. Many presidential and fund trades are made by managers, not the person. Signal labels and interpretation are built now and switched on after registration; until then the facts alone. |
| **Volume trends and investing strategies** | **Next** | Education, clearly labelled. Back-tests after costs. |
| **Hedging comparator** | **Next** | Protective put, collar and short future side by side, on end-of-day data. |
| **IPO section** | **Next** | DRHP-based, every number verified to its page. |
| **Hedge recommendations** | **Next** | Built now; switched on after SEBI Investment Adviser registration. |
| **Live options data** | **Paid · last** | Display licence from an NSE-authorised vendor, bought before launch. Everything around it built now on end-of-day data. |
| **Indian politicians' election-affidavit holdings** | **Dropped** | Filed only at elections and sensitive. Left out for now. |

---

## 16. The deals site

**Status: Later.** A separate site, `docs/VISION.md` §5e. Free to list; a
success fee on completion.

| Item | Status | What it is |
|---|---|---|
| **Verified buyer network with mandates** | **Later** | Funds and corporates opt in and verify. This is the moat, and it is the hard part: consent, not scraping. |
| **Anonymous listings and teasers** | **Later** | Generated from the Marginalia model. |
| **Information memorandum from the model** | **Later** | Every number linked to its source. |
| **Deal-readiness check for sellers** | **Later** | Audits, MCA filings, auditor remarks, related parties, pledges. |
| **NDA, deal room, process tracker, Q&A** | **Later** | Teaser → NDA → IM → offer → diligence → signing. |
| **Buyer matching and buyer scoring** | **Later** | From past deals and stated mandates, each listing with a ranked list of likely buyers and the reason for each. |
| **Buyer interest tracker** | **Later** | Sellers see which verified buyers opened the teaser and how far each has gone. |
| **Distressed listings** | **Later** | From IBBI invitations for expressions of interest. |
| **MCA-filing data for private companies** | **Later** | Pre-fills listings and finds sellers. |
| **Deal terms benchmark** | **Later** | What terms are normal in Indian deals, from SEBI open-offer letters and DRHPs. |
| **Adviser pages and tombstones** | **Later** | Opt-in profiles only. Advisers report their own deals for league-table credit. |

---

## 17. The Excel add-in and the API

**Status: Next.** From `docs/VISION.md` §5f.

| Item | Status | What it is |
|---|---|---|
| **Excel add-in with live formulas** | **Next** | `=MARGINALIA("RELIANCE","EBITDA",2025)`, with the source behind the cell. |
| **Template library, link to PowerPoint and Word** | **Next** | One-click refresh of a football field, a comps table or a tearsheet from the model. |
| **Insert ready blocks** | **Next** | Drop a Marginalia DCF, WACC or sensitivity block into any sheet. |
| **Model auditor** | **Next** | Hard-codes, broken links, colour conventions, inconsistent formulas — with plain explanations. |
| **Reformat a user's model to convention** | **Next** | Formatting only, never a number. |
| **API with an AI connector (MCP)** | **Next** | For firms' systems and for AI assistants. Ships with a library of ready prompts. |
| **Embeddable company widget** | **Later** | A "Marginalia at a glance" card for blogs and news sites. A free source of links back. |
| **Chrome extension: PDF highlighter** | **Later** | Highlights disclosed facts in annual report PDFs. |
| **Chrome extension: our figures on other sites** | **Later** | Verified numbers shown on any company page. |
| **Usage pricing for the API** | **Later** | Pay for what is pulled. |

---

## 18. Macro

**Status: Next.** From `docs/VISION.md` §5b and `docs/FEATURES.md` Part B, which
studies FRED in depth. Macro is not a separate product here: it exists so a
company can be read against its own economy.

| Item | Status | What it is |
|---|---|---|
| **Country macro panel on every company page** | **Next** | Policy rate, 10-year yield, inflation, GDP growth, currency against USD and INR, unemployment, with charts and the next release date. From FRED, central banks, the IMF and the World Bank. |
| **India macro detail** | **Next** | RBI rates, inflation, industrial production, GST collections. |
| **FRED-style chart tools on company data** | **Next** | Growth, CAGR, index to 100, frequency conversion with the method shown, several series on one chart, user-drawn reference lines, recession and rate-cycle shading. |
| **Formula lines mixing company and macro series** | **Next** | Reliance revenue ÷ Brent; bank loan growth against nominal GDP. One formula language across both. |
| **Macro sensitivity card** | **Next** | For each company, its key macro drivers and a scenario slider: if crude rises 10%, the model value moves by X. |
| **Results and macro release calendar** | **Now** | Worldwide, with corporate actions and the bonus and split adjustments that per-share history needs. |
| **World and sector maps** | **Next** | Markets and countries coloured by valuation, return or macro reading; an implied-growth map built from the reverse DCF. |
| **Personal dashboards** | **Next** | Mix companies, macro, notes and screens on one page; publish it for a class or a team. |
| **Yield curves** | **Later** | By country, in the macro panel. |

**Charts, downloads and embeds throughout:** every chart and table goes to
Excel, CSV, image and PowerPoint, and can be shared or embedded — auto-updating
or frozen. FRED data is public domain with citation requested; some series carry
their source's own terms, so each is checked.

---

## 19. Decided 17 October 2026 — four items

These four were decided in the planning conversation of 17 October 2026. Three
were things to build; the first is a thing to plan. They are numbered together
rather than filed under the areas they touch because they were decided together.

**19b is now Built** (19 October 2026). 19a and 19c are still NEXT, and 19d is
the bar every item clears rather than an item with a status.

### 19a. One system — NEXT, and a planning item before it is a build item

**The decision:** every tool works on its own, AND the tools connect into one
journey:

    screen → company → model → reasons to avoid → decide → monitor → review

Each step stands alone — a user who only wants the screener gets the screener.
But the chain is the product, and the point of the chain is that it should
produce **combined results no single tool can**: outputs that exist only because
the screen, the model, the reasons, the decision and the monitoring are the same
system reading the same data.

**What those combined results are is not yet decided, and must not be invented
here.** `docs/FEATURES.md` Part D lists thirty combined features, and they are
the right kind of thing — as-first-reported against restated, street against
management against you, decision replay, thesis alerts — but Part D is a list of
features, not an account of what the connected journey produces that the
features separately do not.

So this is recorded as **an open planning item, not a feature list**:

- **To be explored and planned before anything is built.** What does the whole
  journey give a user that the seven steps give separately? Name the outputs.
- **The test for each candidate:** could it exist if the steps were seven
  separate products? If yes, it belongs in its own section, not here.
- **What it is not:** a menu reshuffle, a dashboard that embeds the other
  screens, or a wizard that walks a user through steps they did not ask for.
  Each tool must still work on its own.
- **Where the planning output goes:** its own section in this file, with the
  combined outputs named and statused, and the journey's shape in
  `docs/VISION.md`.

### 19b. The figures screen, redesigned — BUILT

**The decision:** the figures screen shows each company's line items **exactly
as filed**, already placed under the model heads by the engine's default
classification, with the reason for each default shown. Where the user
disagrees, they **drag the line to a different head**.

**The heads a line can be dragged to:**

| Statement | Heads |
|---|---|
| Profit and loss | revenue, cost of goods sold, research and development, selling general and administrative, depreciation and amortisation, other operating, other income, finance cost, one-offs, tax |
| Balance sheet | debt (including leases), and each working-capital item |

**Numbers are edited in the same row**, with the filed value kept beside any
change — the rule that a corrected figure is never shown as filed does not move.

**This removes the direct / indirect / selling / admin classification**, which
shipped on 10 October 2026 (`9980f72`, `METHODOLOGY.md` §22d). Recorded plainly
because it is a reversal of something Built, and because removing it is not a
small edit:

- Five categories and the four classifiable lines go; the heads above replace
  them. The judgement becomes "which head does this filed line belong under",
  which is the judgement an analyst actually makes.
- The adjusted EBITDA bridge (`METHODOLOGY.md` §22e) reads the classification
  for its exclusion lines, so "one-offs" becomes the head that drives it.
- The workbook's two judgement columns on the Assumptions sheet, the
  `classification` field on a saved model (§22f), `verify/classification.mts`
  and the browser check of the classification band all follow the heads instead.
- What must not be lost: every default states where it came from; every override
  takes an optional one-line reason; there is a visible return to the default; a
  change rebuilds the model at once with the previous value beside it; and
  reported operating profit still ties to the filing whatever the user does.

**Built on 19 October 2026.** `METHODOLOGY.md` §22d carries the method and every
measurement; the headline numbers are that the payload sweep over 176 companies
shows **zero drift with nothing moved**, that reported operating profit ties to
the filing within **9.13e-16 of itself** under every one of 215 assignments, and
that the one-offs head reproduces the three figures expense classification
published (706.52, 1,044.32 and 1,683.09 on Reliance) exactly — which is the
evidence that removing the old feature lost nothing.

**What was built, and what was deliberately left:**

- **Built as drop targets**, each proved to change a number the model publishes:
  cost of sales, research and development, selling general and administrative,
  depreciation and amortisation, other operating costs and one-offs on the
  profit and loss; cash and investments, receivables, inventory, payables, fixed
  assets and other on the balance sheet. Twelve heads; eleven of them move value
  per share and one moves the gross margin and the line composition without
  moving the value, which the screen states rather than glossing.
- **Shown and refused, each saying why on screen**: revenue, other income,
  finance cost, tax, debt including leases, and equity.
- **One engine hook was needed and built**: one-offs. The engine's reconciling
  line would otherwise hand the money straight back, so `deriveModel` takes the
  amount out of that residual's forecast base while the reported years keep it.
  Without it every move to one-offs changed value per share by nothing at all.
- The saved model is at **version 3**. A version 2 record's `excluded` lines
  become one-offs and reopen at the figure they were saved at; its four grouping
  categories become nothing, because they changed no number in any model, and
  the record says so in words rather than dropping a field silently.

**The two hooks this job did not do — BUILT 4 November 2026** (build step 5,
part A). `METHODOLOGY.md` §22d carries the method; the headline is that the
figures screen went from twelve drop-target heads to fifteen, and that **nothing
moves until a reader moves something**: 178 payloads swept either side of the
change, 74 valued on both sides, **0 moved at all**, and the two snapshots are
byte-identical.

1. **The debt hook — BUILT.** The engine builds the debt total from up to
   fourteen overlapping filed fields with separate US GAAP and IFRS paths —
   combined debt-and-lease figures where a filing publishes them, debt-only
   where it does not, finance leases netted and operating leases never netted.
   A move cannot be honoured by rewriting one field, so the net amount is
   carried per fiscal year and added to the total those fields produce. The five
   borrowing lines have no `ownField` at all: the screen shows the filing as
   filed and the whole effect goes through the hook. **The rate is not
   re-measured on the new total** — it is measured on the filing's own
   borrowings and charged on the balance the reader settles. This is the
   judgement "whether a lease is debt" in §2, and the operating lease line's
   default head moved from `debt` to `other` with it, which is what the engine
   has always done with it and what the screen was not saying.
2. **The below-the-line hook — BUILT.** A cost moved to other income or to
   finance cost now leaves the forecast operating base AND is charged below the
   line: on the other-income line at its share of revenue, or beside the debt
   schedule's interest, held flat. Both halves are needed and each is checked
   separately, because a hook with only the first would value the company as
   though the cost had vanished. It is **not** written into the filed interest
   expense, which would move the implied cost of debt instead of the cost the
   reader moved. This is "operating versus non-operating" in §2.

**What is still not built**, and is recorded rather than attempted: the same
shape of hook for REVENUE, which a one-off sale needs. The forecast grows the
top line rather than reading a margin off it, so a figure moved there would be
modelled as a sale and compounded for every forecast year.

**And one line is refused where its head is not.** Cost of sales may not go
below the operating line, for the same reason it may not be a one-off: the
forecast does not carry its own amount but derives it from the gross margin.
Measured on Apple — moving it to other income raised the first forecast year's
EBIT by 7,857,921 where the line itself comes to 8,423,859 of that year's
revenue.

### 19c. The loading screen — the card is BUILT, the live progress is NEXT

**The decision:** replace the generic quotes with **live progress using the
company's real numbers**, plus **one myth-versus-fact card drawn from that
company's own data**.

This supersedes the 53 did-you-know notes (`fe2256e`, Built). Those are generic
by construction — the same 53 for every company — and a reader waiting for
Reliance to build should be reading Reliance's figures arriving, not a general
remark about EBITDA.

- **Live progress on real numbers:** which filing is being read, which year has
  arrived, the revenue and profit figures as they land, which checks have
  passed. The wait becomes the first sight of the data.
- **One myth-versus-fact card from this company's own data:** the myth stated,
  then the company's own filed figure that settles it. One card, not a carousel.
- The rule that holds: mechanics, not merit. A card states a fact and a
  definition; it does not call a number good or bad.
- The existing check that a slow build does not leave one note on screen for the
  whole wait (`verify:dashboard`) applies to whatever replaces the notes.

**Built on 2026-10-24: the card.** Sixty myth-versus-fact cards, written and
checked away from this repository and kept in `src/data/myth_fact_cards.csv`
as the copy of record, with `src/data/mythFactCards.ts` generated from it and
compared against it cell by cell on every run so no card can be reworded here.
Each card carries a condition, and `src/data/mythFactMatch.ts` carries the
predicate behind it over the company's filed statements. A card is shown only
where its audience includes the company and its condition is TRUE — not
unknown, not false — so a reader is never shown a claim about their company
that the filing does not support. Measured over 175 companies: 166 earn a card
of their own and 9 fall back to one written for any company, all 9 of them
banks. The myth is shown first, the fact a beat later, and the mechanism sits
behind a ⓘ rather than as a third paragraph on a screen somebody is waiting
to leave.

**Finished on 2026-10-25: the three points the brief carried.** The card is
labelled **"Common myth"**, and nothing on the screen — with the mechanism open
or closed — says *this company*: the sentence that introduces an earned card
gives the condition that picked it and puts it as education rather than as a
finding. **A build that finishes in under a second shows no card at all**; the
card waits a second, and a quick build closes with the progress rule as its
only content. Checked at 1600px and 390px against the first design principle:
no sideways scroll, nothing clipped, the panel 342×392 inside a 390-wide
phone.

**And a defect in what shipped on 2026-10-24, found while doing it and fixed in
the same commit.** The two beats restarted whenever the figures arrived, so on
any build slower than about two and a half seconds the correction was scheduled
for after the overlay had closed: the reader was shown a belief and never the
fact. The beats are now scheduled once and the card is replaced only while its
myth is still alone. `verify:dashboard` now drives the card check against a
three-second cold fetch and asserts the earned card’s own correction reached
the screen before it closed; run against the version that shipped, it reports
the defect.

**Still Next: the live progress on real numbers.** Which filing is being read,
which year has arrived, the revenue and profit figures as they land. The card
half shipped on its own because it was what was asked for; this half is
untouched and is a job of its own.

**Changed on 2026-12-19: twenty general cards replace the sixty, and the card
is no longer chosen from the company's figures.** Nihar approved twenty new
cards, each one surprising-but-true statement in the 24px ink slot with a
plain-English explanation of two to four sentences under it in the 15px slot,
labelled "Sounds wrong, but true". The explanation follows the statement 2.2
seconds later, as the correction followed the myth; its space is held from the
start, so the card grows to fit it without moving when it appears.
They came with no "show when" conditions, so every card is shown for any
company. **This reverses the "drawn from that company's own data" half of the
decision above**: writing a condition for each card would have put a
judgement of mine on the screen that he had not approved. The copy of record is
`docs/LOADING_CARDS.md`, compared with the site word for word on every run. The
sixty cards, their CSV and their sixty conditions are deleted; the history
keeps them. To match a card to the company again, each card needs a "show
when" that Nihar approves.

### 19d. The first design principle — recorded, not scheduled

> **At every point, on every screen, Marginalia must look modern, highly
> attractive and high-budget, yet simple, clear and professional. Never messy or
> cluttered. The first impression is the look, so no screen ships unless it
> meets this standard.**

It is the **first** design principle, above everything in `DESIGN.md`, and it is
recorded in `CLAUDE.md` as a house rule so every session reads it before
touching a screen. It is not an item with a status: it is the bar every item
clears.

---

## Shipped log

Most recent first. Defect detail and measurements are in the commit messages and in the history of `KNOWN_ISSUES.md`.

**Read this log as incomplete by history, not as authoritative.** Every hash in
this file was checked against `git log` on 28 September 2026. All of them
resolve and all of them describe the right commit — but **thirteen shipped
commits had never been entered at all**, and are added below. Two of them sat
behind lines in section 4 that already said LIVE: the circularity switch and the
Ratios, Checks and Sources sheets. Others were whole defects closed — the
browser check against the engine, the filed cash flow statement, the SEC
empty-answer fix, the workbook reading its own drivers.

Eleven of the thirteen were missing before this rewrite too, so the gap is older
than the file. And the log does not reach back past the roadmap: work shipped
before 21 September 2026, when this file was created, is only partly here.
"Method suitability stated on screen" was found that way — built on 9 September,
still marked QUEUED nineteen days later. **Assume anything not below may still
have shipped, and check the repository before trusting a status.**

The rule that closes this is the first maintenance rule at the top of the file:
an item ships with its hash, in the same commit as the work.

**It drifted again.** On 10 October 2026, building expense classification, the
log was found to be missing **fourteen** commits — everything from `7c66c96`
onward, including four whole features: the chart of accounts, peer spreading,
the house template and the rupee's risk-free rate. All fourteen are entered
below. The gap is the same shape as the one this section was written about, so
the warning above stands rather than being softened: check the repository before
trusting a status.

| Commit | What |
|---|---|
| `ab116d1` | **The valuation range as a table, and a sheet behind each row (step 5, B7).** "View as table" holds the chart's rows figure for figure with the refused approaches and the market price; a selected row opens its exact figures and what it was flexed on, as a bottom sheet on a phone. Checked at 390px: labels above full-width bars, one price line. |
| `5d187a5` | **The workbook's Valuation summary sheet (step 5, B6).** After DCFModel, no existing row moved: one row per approach with its low, point and high, every one a formula on the DCF sheet, the model sheet or laid-out inputs (peer multiples, the filed balance sheet, recovery rates). Checked on 60 workbooks: each row recalculates to the screen, and the first edit moves the rows it feeds, the income rows onto the engine's own figures at the new rate. |
| `0998be3` | **Base rates on the valuation screen, and the method page (step 5, D3–D6).** The table rebuilt on the five approved size bands (the first build had used six of its own); beside each valuation, how many five-year periods saw US companies of the same size grow revenue at least as fast as the model assumes, counted in periods with the companies beside them, a Wilson interval, no figure under 30, and no US figure outside the US unless asked for and labelled; `/learn/how-often-companies-grow-this-fast/` with every figure filled from the table. No published study's figure quoted: none could be read at source. |
| `8b8aa59` | The unused search-window component deleted; the hand-written colour ratchet lowered from 696 to 685. |
| `17f15b5` | **The loading card: twenty statements that sound wrong and are true (§19c).** Nihar's twenty cards replace the sixty myth-versus-fact cards: a statement in the 24px ink slot, a two-to-four-sentence explanation in the 15px slot 2.2 seconds later, labelled "Sounds wrong, but true". The explanation's space is held from the start, so the card grows to fit and never jumps. Wording held word for word to `docs/LOADING_CARDS.md`. Every card is shown for any company, which reverses the "from the company's own data" half of §19c. One approved exemption from the advice-word list: "the people who sell" on card 8 only. |
| `bb7a662` | **The base rates: how often companies actually grew that fast (step 5, D2).** 20,571 filers STREAMED from the SEC bulk archive and never unpacked; 6,914 contribute 60,771 company-windows in 154s, using the same revenue definition the site models with. A missing year is never filled — 2,363 windows excluded and counted — and every other exclusion is a number in the file rather than a difference a reader works out. Real and nominal both, deflated with BLS CPI-U (2007–2024, unbroken); a window CPI cannot reach at both ends gets no real figure rather than a guess. **Five-year median nominal growth falls 8.6% / 7.2% / 4.7% / 3.4% / 3.9% / 3.3% as starting size rises; real 6.1% to 0.4%; the share reaching 15% a year falls from 41% to 2%, and over ten years 0% of $25–50bn companies managed it.** **The check failed first and was right to, three times.** A unit error — bands in millions against an archive in dollars — put 32,526 of 33,406 windows in one band and produced a 625%-a-year median; a band holding over 90% of the sample is now a fault. My own real-versus-nominal arm compared two different samples, since the real series covers fewer windows. And the plan's own currency break PASSED: 86 windows of foreign-currency revenue sat in a table of dollars while every identity held, so the builder now records what got IN and the check names it (AUD, CAD, CHF, CNY, EUR, GBP). Rule 12's minimum of 30 is enforced in the data. **Both breaks now fail**, and a third catch was the break runner restoring a table older than the builder beside it. `METHODOLOGY.md` §17d. **Superseded 22 December 2026:** every figure above was measured on six size bands of the builder's own, not the five Nihar approved (D-1), and "falls as starting size rises" was not true of them either. The table is rebuilt on the approved bands and its figures are published, from the table, on the method page. |
| `ef2215e` | **The SEC bulk archive measured, and one revenue definition (step 5, D0 and D1).** **D0**: 1.33GB compressed, 18.16GB unpacked, 20,571 filers — read from the zip's own central directory WITHOUT unpacking a single file, because learning the unpacked size by unpacking it would cost 18GB to find out. That settles where D2 runs: beyond a cloud session's disk, so locally and streamed. **And deregistered, acquired and bankrupt filers are kept** — Time Warner Cable Inc., Sears Holdings Corp and Dell Inc are all present, CIKs taken from the SEC's own lookup file rather than guessed — so the universe is NOT survivors-only and `BASE_RATE_SPEC` rule 9's "survivors only; likely overstates growth" is not required. My first version of that test answered "4 of 8" and was wrong: it counted name rows from the lookup file, four of which are subsidiaries absent because they never filed in their own right, not because the SEC dropped them. It judges per company now — three of three. **D1**: the revenue tag lists and the annual-period rule move to `api/_revenueDefinition.js`. A SIBLING in `api/`, not `src/data/` as the plan assumed: each file in `api/` is packaged on its own and an import reaching into `src/` takes the deployed route down, which is the constraint `payloadVersion.ts` already exists for, while `_guard.js` proves siblings work. 170 entries — 85 filers' whole revenue series and the tag each chose — identical before and after, asked of the fetcher directly and writing nothing. Putting the contract tag back in front of `Revenues` moves 5 companies' revenue and 8 companies' chosen tag. **The plan's own suggested break changed nothing**: no company in the set reads its top line from `SalesRevenueNet`, so that reorder is a break that cannot fail, and one the data can see was used instead. `DATA_CONSTRAINTS.md`. |
| `3f496c9` | **The valuation bridge gets a screen, and a check on real versions (step 5, C5 and C6).** Part C's arithmetic was built in the cloud and had nowhere to appear. The screen is STUDIO_SPEC §4.6: a waterfall sorted by absolute size, the driver/A/B/change/% table, the `Parts = total` line, the method line, and a phone horizontal waterfall with a pinned total. **Sign is carried by the label and the bar, never by colour.** Two things worth recording: the "% of total is meaningless near zero" rule went into the component inline before I noticed `bridge.ts` already owns it as `shareOfTotal` — the screen asks for it now, because a second copy of a published threshold is how the screen and the engine come to disagree about what `n.m.` means; and the check sums the **rounded** parts, since the unrounded ones always sum to the total and checking those would prove nothing about the screen. **C6 uses real versions**: the oldest capture against the current payload is one model before and after new filings arrived. 93 companies whose filings changed, 36 bridging, "New filings" the largest driver on 31 of them, largest part 336.88 a share at MELI, worst parts-to-total gap 9.95e-14. **One identity earned its place twice on its first run** — `bridged + refused = pairs found` caught two pairs escaping a `catch` that counted nothing, and it is what makes the plan's break visible: my first version skipped a refused pair, so corrupting a payload would have made the company LEAVE THE SAMPLE with every identity still passing. **Proved by breaking, five ways on the screen** (3, 2, 1, 1, 2 faults) plus the plan's payload break. The break harness itself was rebuilt: its restore compared strings, and when one was a substring of the other it silently left the break applied under every later break in the loop. |
| `08989c8` | **The workbook writer leaves the landing page's first script (`KI-40`).** The plan was to warm the shaders, then defer the effect, then precompute the particle positions. Three Lighthouse runs with the long tasks printed said NOTHING blocks the main thread before the first paint at all — 0ms — and the two tasks that remain start at about 1.1 and 1.4 seconds, after the page is on screen. None of those steps was taken. What it actually was is what the entry named from the start: `heads.ts` wants a row number, the published row map lived in `excelExport.ts`, and that file imports ExcelJS at its top — so **exceljs and JSZip travelled into the entry chunk**, a megabyte of workbook writer downloaded and evaluated by a reader who never asked for a workbook. The map is now `modelSheetRows.ts`, importing nothing, re-exported from `excelExport.ts` so every importer is unchanged: **one definition, moved rather than copied**, and it ends a cycle `heads.ts` had documented rather than fixed. **The entry chunk falls from 1,695KB to 677KB raw**; TBT medians 39, 71, 83, 137 and 200ms against a 200ms budget, where this page measured 453–506ms. The hooks fix of the previous commit was tested rather than credited: with that bug back, 35/131/426 — a twelvefold spread; with it fixed, 41/71/77 — under twofold. It bought consistency, not the level. **The ratchet goes 600 to 300, not to 200**, because single runs on this machine range 29–397ms on one build and a ceiling at the budget would fail on the hardware's own spread. `verify:landing` now names any workbook library in a script loaded before the first paint — 2 faults with the import put back — and a line of that check which claimed "none carrying exceljs or JSZip" in a run where two did is fixed with it. `METHODOLOGY.md` §17c. |
| `1504939` | **The landing page renders at phone width again (one cause of `KI-42`).** `verify:dashboard` had stopped finishing — four runs, four different stopping points, every one a timeout, the browser always still on the landing page — and the entry said the cause was not known and might be this machine. It was not. `CountUp` on the landing page read `useConstrained() !== null || useReducedMotion()`, and `||` SHORT-CIRCUITS: on a wide screen the right-hand hook runs and the component uses two hooks, at phone width it never runs and the component uses one. React tracks hooks by call order, so the count changing between renders desynchronised its list — `areHookInputsEqual` read the deps of a hook that was no longer there, and the **whole landing page rendered nothing**: zero pieces of text. It needed the TRANSITION between widths, which is why nothing testing a single width could see it, and why the one check that resizes found it by accident and then failed wherever each run happened to be. Found by walking the journey by hand with screenshots, after two wrong turns worth recording: a stub of mine crashed the company screen and nearly went down as a merge defect, and a fix I wrote in `App.tsx` for a questions screen I believed the merge had removed was reverted when the revert proved the questions still appeared. Reproduced deterministically once the dashboard's own condition was copied: 20 narrowings, 20 blank pages. **`verify:phone` now does it in seconds** — three journeys, plus the hero asserted to read `poster` at phone width so a page that survived by never taking the constrained branch could not pass quietly; 7 faults with the conditional hook put back. **The first wrong turn was a real defect too**: `fetchIndexSeries` ended `return body as IndexSeries`, so a 200 that is not a series reached `index.asOf.slice(0, 10)` behind an `index ?` guard and took the whole company screen down over a beta footnote; the shape is checked at the boundary now, six bad shapes refused and a real one not. `METHODOLOGY.md` §17b. |
| `8bcb815` | **The cloud runs' LOCAL checks, and the defect the first of them found.** The merged cloud runs left a list of checks that could only run here, because the cloud had no payload set; three of them are now checks in `verify/` rather than things someone remembers to do. **`KI-41`**, found by the first: the search palette found NOTHING when the query was a company's whole name, because legal suffixes were stripped from the listing but not from the query — so "Nestlé S.A." was matched as "nestle" while the reader had asked for "nestle sa". Typing half the name worked and typing all of it did not, and pasting a name is one of the commonest ways to search. 11 of 178 full names ranked their own company first before, 149 after, the other 29 each beaten only by another listing of the SAME company; 329 faults with the fix reverted. **`verify:search`** ranks the real 178 listings; **`verify:chart`** checks gaps, the log scale and splits over all 178 daily series, asking the SOURCE'S own split list rather than inferring a split from the shape of the line — 194 gaps, 41 hatched, 64 split events, none moving the line by its ratio. Two of that check's own arms could not fail and were corrected first: the range key is `MAX` not `Max`, and the split test is meaningless near a ratio of 1, where it had called two correctly adjusted series unadjusted on days the price had RISEN. **The instant-answer list is built and deliberately not ranked by size**: 16 currencies, each market capitalisation in its own, so sorting them ranks currency units — Samsung above every US company — and `SCREENER_SPEC` rule 6 allows a conversion only with a stated base currency and FX date. All 178 ship in name order at 2.8KB against a 20KB budget. Two data constraints recorded: that one, and the exchange calendar — the longest "gap" in the set is Taiwan Semiconductor over Lunar New Year. |
| `d588b41` | **The asset row, and every approach shown or refused (build step 5, jobs B3 and B4).** Two jobs, one commit, both about what the side-by-side screen was not saying. **The asset row named none of its own measures** — `Asset — what it owns` — so a band spanning book value and a liquidation struck at recovery rates THE READER set looked exactly like one spanning book and tangible book; it now lists exactly the measures that survived, and says `liquidation at your recovery rates` because the rates are the reader's. **And it carried the median of those measures as a point**, which is a cross-measure average: book value and a forced-sale liquidation answer different questions and the middle of them answers neither, which is standing decision 4 inside one row. Rule 5 allows a point only where there is no honest range, so it is drawn on the 34 companies where one measure survives and withheld on the 115 with a range; 81 of the 149 rows carry the engine's own sentence about where the value does not sit, in place of a nine-word aside. **A refused approach used to be absent** (rule 6): `valuationBandsFor` returned no bands and threw the reason away, and an asset approach whose every measure came out negative simply did not appear — so a reader saw two approaches in agreement and nothing about the third, which is the most misleading shape this screen can take, because the rows are counted and a consensus inferred. Three approaches are now always attempted and each draws a row or carries its refusal: **shown + refused = 3 on all 174 companies**, 254 refused rows, most often no peer set (114), no operating income filed (42), no total assets filed (23). **The caption is one exported constant** (rule 8, `Shown side by side; not combined.`) so the page and the workbook cannot word it differently, and **the non-overlap sentence is conditional and neutral** (rule 7): the income approach's several bands are ONE approach and are unioned, or two bands of the same approach failing to intersect would print a sentence about approaches disagreeing; with fewer than two approaches it is withheld entirely, because a lone range that does not overlap is a claim about nothing. It appears on 6, is withheld on 54 that overlap and on 114 with fewer than two ranges. **The banned-word scan found a defect in shipped code**: the income approach's own label read `Income — DCF, EV / EBITDA exit`, a bare `exit` on every company with that band. `TEARSHEET_SPEC` D4's allow-list is now implemented once, in `screener.ts` beside the list it exempts — the fixed phrases `exit multiple` and `exit-multiple` removed before the scan, so `exit` on its own still fails — and the label reads `exit multiple`. **No valuation moves**: 73 valued on both sides of the sweep, 0 moved, because both jobs change what the screen SAYS about each approach rather than what the engine computes. **Proved by breaking, ten ways**: the median point back (1 fault), the label back to the words that named nothing (305), a label naming measures that did not survive (291), the suitability sentence back to the aside (81); a refused approach hidden rather than given a row (50), the sentence printed whenever two ranges exist (54), the caption reworded (174), the income refusal's reason thrown away (115), the allow-list widened to excuse the bare word, which D4 explicitly refused (2, after that break found an arm that could not fail: no live row contains a bare `exit` any more, so the exemption is now asserted on its own behaviour), and the banned word put back in the label (59). `METHODOLOGY.md` §17a. |
| `3fa633f` | **The market range is a flex of what the peers pay (build step 5, job B2).** The market approach's bar was the spread of its three implied values — EV/EBITDA, EV/Sales and P/E, each struck at the peers' MEDIAN — so its width said how far the three METHODS disagreed and nothing at all about how far the peers do. A company whose three methods happened to agree showed a bar with almost no width while its peers traded between 10x and 24x, and a reader could not tell a tight peer group from a coincidence. Each multiple is now applied at the peers' **25th percentile, median and 75th**, and the row's range is the **union** of those bands — a union rather than an average, because each multiple is a different question and standing decision 4 forbids blending the answers. The percentile is interpolated between the two neighbouring peers; on **fewer than four peers it is a pretence** (10, 12 and 24 interpolated reports 11 to 18 and hides the 24), so that multiple uses the peers' min and max and the row says so. The sentence under the range names what it rests on: `EV / EBITDA 11–18×, Price / Earnings 22–36×, 7 peers`. **56 companies get a market range from a sector peer set and all 56 widened**, the widest by 11.9× at Analog Devices; **no valuation moves** (0 of 73 valued on both sides), because the market approach is never folded into the headline. **Proved by breaking, five ways**, two of which found an arm that could not fail and were the reason those arms exist: the mean instead of the percentile; the min-max fallback removed; a bound struck on the wrong figure; the band back to the spread of the three point values — which the containment arm passed, because under the old rule the band WAS the points; and the sentence dropped on the handover to the summary, which nothing had asserted at all. `METHODOLOGY.md` §18. |
| `34a44fc` | **The valuation screen's data errors (build step 5, phase 2).** Six commits, each a figure a reader could have quoted. **One price per valuation** (`ac3dd52`, decision S3): the screen held two — the stored price the record carries and a live quote fetched after load — and used them in different places, so a premium could be measured against a price the value was not computed at. There is now one struck price, with a newer quote shown beside it and a `Rebuild at the latest price` action; a day's move changes the premium on 57 of the 60 companies that price one, and by more than a point on 40. **Job B1** landed with it: `valuationBands`, `terminalMethods`, `premiumAgainst` and `fieldBands` are one pure `valuationSummary.ts` struck at that price, which is also `docs/TEARSHEET_SPEC.md` job 1. **Every sensitivity cell is computed at the inputs it prints** (`7eac819`): the cells were clamped while the axes printed the unclamped figure, and the grid was a SECOND grid that disagreed with the ranges on the same page ($111 against $112.90); there is now one grid, the engine's own, and the row through the base cell IS the range printed beside it. **No displayed ratio falls back to nought** (`3f87b60`, conflict 6). **The health score, its radar and its badge are removed** (`580cc56`, S2): a score is a verdict, its thresholds were ours and unsourced, the radar's axes were mislabelled and a ratio the filing could not support was drawn as the worst score; the five ratios stay, with their formulas. **The addendum's seven data errors** (`34e6d6c`): bars proportional to their values with axes and figures, the currency word from the company, a label that says LTM showing LTM, one decimal rule with a real minus sign and ×, `n/a` in a forecast cell that is not forecast, a head showing its own total once, and a reverse-DCF limit never printed as a solved value. **And `KI-39`** (`34a44fc`): every company's top line is the total revenue it reports, not a component of it — seven filers' revenue changes, worst Enbridge FY2021 19,432 to 47,061. Two valuations move with it — Walmart +1.6% and MercadoLibre −0.4%; the other five of the seven are refused for reasons that have nothing to do with revenue. `METHODOLOGY.md` §23a1 to §23a6. |
| `8a13663` | **Build step 5, part A: the two judgement-layer hooks (§19b, §2).** Three heads were shown and refused because a move onto them could not change a number: the engine ties built operating profit to the filed figure by carrying the difference on a reconciling line, so money taken out of a named cost reappeared in that residual and the forecast was exactly what it had been. **The below-the-line hook** (other income and expense, finance cost) takes the amount OUT of the forecast operating base and CHARGES it below the line — on the other-income line at its share of revenue, or beside the debt schedule's interest, held flat. Both halves are needed and each is checked on its own, because a hook with only the first values the company as though the cost had vanished. It is never written into the filed interest expense, which would move the implied cost of debt instead of the cost the reader moved. **The debt hook** carries the net amount moved onto or off borrowings per fiscal year and adds it to the total the filing's own fourteen overlapping debt and lease fields produce; the five borrowing lines have no `ownField` at all, so the screen shows the filing as filed and the whole effect goes through the hook, and the BORROWING RATE is measured on the filing's own borrowings and charged on the balance the reader settles. This delivers two §2 judgements — **whether a lease is debt** and **operating versus non-operating** — and the operating lease line's default head moved from `debt` to `other` with it, which is what the engine has always done with it and what the screen was not saying; no figure moved with that. Twelve drop-target heads became fifteen, 414 single moves checked field by field, and the adjusted EBITDA bridge gained a third kind of adjustment because a cost outside operating profit is outside EBITDA. **Nothing moves under the defaults**: 178 payloads swept either side, 74 valued on both sides, 0 moved at all, and the two snapshots byte-identical. Cost of sales is refused below the line, measured: the forecast derives it from the gross margin, so moving it to other income raised Apple's first forecast year EBIT by 7,857,921 where the line comes to 8,423,859. **Proved by breaking, seven ways**: the amount never leaving the operating base (6 faults), nothing charged below the line for other income (1) and for finance cost (1), the debt move never reaching the total (2), the rate re-measured on the reader's balance (2), the screen's tie forgetting the move (16), and the bridge dropping the third kind (8). `METHODOLOGY.md` §22d. |
| `4ec3409` | **Every column of the income statement adds up, from revenue to operating income.** The Financials tab printed revenue, cost of sales, gross profit, research and development, selling general and administrative, and operating income — and on **1,267 of its 2,025 columns those figures did not add up to each other**, with nothing on the screen saying why. The difference is an impairment, a restructuring charge, a gain on a disposal, other operating income: real lines of the company's own statement that this template has no row for, because neither source tags them in a shape that maps to one row across 180 companies. **`Other operating items`** is now that row, derived, between the named costs and operating income, with the statement's own sign so a charge is negative and the column reads downwards. What makes the check a tie rather than a restatement of its own formula is that **operating income is the filed figure** and nothing in the bridge touches it: the worst gap across 2,025 columns is **4.08e-15**. A named line the source does not report for a column is INSIDE the bridge rather than missing from it and rather than a nil — 1,146 named lines across the set — and the row says so on its own face. 518 columns have no gross profit or no operating income to bridge between and carry no figure at all; 240 need no bridge and read nil; a bank has no row for it, because it has no gross profit to bridge from. In the browser the PRINTED figures are added up with the screen's own minus sign, which is the arithmetic a reader can do. **What it made visible is `KI-39`**: Enbridge's FY2021 bridge is +23,787 on revenue of 19,432, because the revenue being shown is read from a tag that covers part of its top line — 59% short of the 47,071 its own 10-K files. **Proved by breaking, five ways**: the sign flipped so a charge reads as income (1,267 faults), selling costs dropped from the formula (1,417), the row taken out of the template, which is the state before this job (271), the optional inputs made required so a column reporting no research line stops adding up (41, every one a trailing-twelve-month column), and the state written as reported rather than derived (1,395). `METHODOLOGY.md` §5. |
| `2096811` | **`KI-36` fixed: a quarterly figure comes from the statement it was reported in.** The annual path has taken 10-K facts and nothing else since the beginning. The quarterly path filtered facts by PERIOD and not by form at all, and its rule that the most recently filed point wins — which is there so a restatement supersedes what it restated — then let any later document that happened to tag the same period supersede the 10-Q the figure was reported in. A proxy statement does tag financial facts, and a proxy filed in April 2026 is more recent than every filing it reports on: **126 figures across 34 companies** were cited to a `DEF 14A` (82), an `8-K` (41) or a `DEF 14C` (3), 85 of them net income. **Payload version 13** reads a quarterly fact only from a form a statement is filed on — `10-K`, `10-Q` and their amendments — with an amendment counting, because a restatement filed in a 10-K/A has to be readable, and a fact whose form the SEC leaves blank not counting, because a figure that cannot name its form cannot be cited to one. **All 126 now cite the 10-K or the 10-Q that reports them and not one figure was lost**: a fourth quarter is the year less the nine months and both are in the statements. **On 15 the figure moved as well as the citation** — every one a fourth-quarter net income, because the superseding document's figure for the YEAR was not the 10-K's and the whole difference landed in the quarter that is a subtraction: JPMorgan's fourth quarter of 2023 read 9,355 against the 10-K's 9,307, the proxy's year being 49,600 where the 10-K files 49,552. So on those fifteen it was not only a citation. No annual figure and no valuation was ever affected, because the annual path never read those documents. 37,239 quarterly figures now cite 31,206 10-Qs, 6,015 10-Ks and 18 10-Q/As. **Proved by breaking, five ways**: the filter taken out (8 faults), narrowed to reject an amendment (2), the 126 citations put back on disk from the capture before the fix (127 — the 126, and the archive arm's guard reporting that nothing moved), a figure cited to a filing the payload does not hold (1), and a document dated before the period it is the source of (27). `METHODOLOGY.md` §23c. |
| `52efd27` | **The reporting currency is the one the main statements are presented in (`KI-38`).** It was read off every monetary tag the facts carried, so a single stray unit left it unestablished and refused the company outright — **PepsiCo, Enbridge and Welltower**, each of which files a borrowing or a subsidiary’s balances in a second currency. That is not what a second currency in a filing means: a US filer with a euro bond tags that bond in euros, and that is a fact about the bond. It is now the currency of the **main statement totals** — revenue, total assets and net income, the primary statements in miniature — and every other monetary figure is read in that currency and in no other. **Measured**: 85 of the 85 SEC filers in the set settle a currency this way, 3 of them while filing something in another currency, and **0 have main totals that genuinely disagree**. **One company regains a valuation — PepsiCo at 103.47 a share**; all three regain a cost of equity (PepsiCo 9.68%, Enbridge 9.82%, Welltower 9.29%), and Enbridge and Welltower are then refused by refusals they had never reached: no cost of sales in the last reported year, and no filed operating income for FY2021–FY2025. **Enbridge was also being shown in the wrong currency** — it presents in Canadian dollars and the payload said US dollars, because with nothing established the label fell back to a default. **A latent defect fixed with it (`KI-38`)**: the unit a figure was READ IN was whichever currency came first in the XBRL JSON, so a euro figure could have been divided into millions as a dollar one. 610 annual figures across the three were compared before and after and not one moved — the ordering happened to favour us — but key order in a JSON object is not a property anything should depend on. **Proved by breaking, five ways**: the fetcher twice, asked directly and writing nothing, because a capture built by a broken fetcher would be kept for ever — the old rule put back (all three lose their currency), and `longTermDebt` added to the main totals, which takes Enbridge’s currency away because its FY2023 long-term debt is tagged in euros; and the check three times by mutating a payload on disk — figures taken in two currencies, a currency its own filing does not present in, and a currency settled on revenue alone. Payload version 12. |
| `524ef52` | **`KI-37` fixed: every figure from a filing names its concept, its document, its form and its date — and the link opens that document.** The Financials tab exists because, of the five sites `docs/FINANCIALS_SPEC.md` studied, none links a number to its filing. Three of the four lines that made that claim were guesses or blanks: the concept line named the LIST of candidate tags with the sentence "which one this company used is not recorded in the data we hold"; the form line read **"Annual report (10-K / 20-F), as tagged in XBRL"**, a statement about which forms this site reads printed where a reader was owed the form the figure came from; the filing date and filing ID read "not recorded by the feed" on every annual figure of every SEC filer; and the link read **"Open the filing" and opened an EDGAR search page**. **Payload version 11** records, per FIGURE, the concept it was read from and the accession number of the one document it is in, with a payload-level `filings` dictionary holding each document once — per figure because a line restated in a later filing is read from that later filing, and once because two copies of a form and a date is how the two come to disagree. **Three answers on the concept line, not one answer with two failures**: a figure read from a filing names its concept; a figure worked out here — gross profit, EBITDA, free cash flow, the margin — says so and shows the formula; and a figure built from several periods can have several, which 24 trailing figures in the set do. "Not recorded" is left for what it means. A derived figure still names a document where its inputs agree on one, because "Not recorded" would be a worse answer than the year’s 10-K. **Measured over 178 companies**: 48,089 figures from SEC filings, 43,581 naming their concept and 48,063 opening the single document they are in; 26 with no accession number offer **"Find this filing on EDGAR"** instead; 23,951 vendor figures read "Not recorded" and are offered no link, because there is no filing behind them to find. **Two defects found with it.** The sheet’s mirror of `US_TAGS` had gone stale — one concept for stock compensation where the fetcher reads two, one for depreciation where it reads three — so 20,556 figures named a list that did not contain the concept behind them; it is now generated from `US_TAGS` and `npm run verify` holds the two together. And the quarterly path filters facts by period and not by form, so a later document that tags the same period supersedes the 10-Q: **126 figures across 34 companies come from a proxy statement or an 8-K**, which is `KI-36`, open and measured. **Proved by breaking, five ways**: the figure’s own provenance ignored (47,680 faults); the form line restored (26); the link labelled "Open the filing" where it is a search (26, and 1 in the browser); one digit cut from every filing address in a payload (15); and the preference list’s head printed instead of the figure’s own concept (24,180, and 1 in the browser). |
| `274ec40` | **`KI-35` fixed: a margin is a division, and the trailing twelve months is not a sum of ratios.** The TTM column added up whatever the four quarters held on every row that was not a balance sheet line. That is right for money and meaningless for a ratio: four quarterly operating margins added gave **NVIDIA 260.0%** where the two figures printed directly above it in the same column — operating income 197,579 and revenue 302,969 — divide to **65.2%**. There was no wrong denominator; there was no denominator at all. A derived row’s trailing twelve months is now its formula applied to the trailing twelve months of its **inputs**, which is also the right rule for the rows that were already correct: a difference of sums is the sum of the differences, so gross profit, EBITDA and free cash flow come out unchanged across all 378 of their TTM cells, and the operating-margin row’s own note — "recomputed from the two figures on this column" — becomes true of the TTM column too instead of only of the annual ones. **Measured**: 109 of the 142 companies with a margin moved, the worst Sandisk at 262.4% → 72.5%, then NVIDIA 260.0% → 65.2%, Visa 244.3% → 61.1%, Mastercard 234.2% → 58.6% and TSMC 231.1% → 58.0%. No valuation moved, because the engine reads the statements and not this view. **The new check is the identity a reader can test with a calculator**, over 1,953 margin cells in 2,260 columns of 142 companies, in three arms so that no one of them is carrying it: the division done in the check; the −100%-to-100% bound on positive revenue; and 2,346 money figures re-added from the **quarterly** columns, which is the arm that holds the 302,969. **Two quarters breach the bound and are read at their own 10-Q rather than waived** — Gilead’s quarter to 30 Jun 2026 (an operating loss of 10,394 on revenue of 7,803) and Sandisk’s to 28 Mar 2025 (1,881 on 1,695) — because on the downside the bound is not an impossibility: an impairment is an operating cost with no ceiling. The list fails **both ways**, so it cannot outlive what it accounts for, and the 530 columns in 64 companies carrying an operating charge with no row in the template are now written down in `DATA_CONSTRAINTS.md`. **Proved by breaking, five ways**: the TTM column put back to adding whatever the row holds (155 faults); the four-quarter sum put 1% out, which leaves every ratio unchanged and so is invisible to the first arm (2,344, all from the third); the margin multiplied by four (2,719); an accounted-for breach dropped from the list (2); and a note added for a margin that does not breach (1). |
| `863346e` | **The global screener (build step 4, §13).** Which companies satisfy a set of conditions, and — the part every other screener leaves out — which were set aside because a figure they needed is not reported. 16 metrics over 178 companies at `/screener`, with the whole screen in its web address. **Every rule the spec makes about data lives in `src/data/screener.ts` and not in the component**, which is why all 178 companies can be held to them without a browser: a filter nothing can fail matches exactly the companies that have the figure, matched plus rejected plus excluded equals the universe on all sixteen, the 36 companies on the bank template answer **n.m.** with a reason on all eight metrics rule 5 names while the companies outside it are still asked, and the count equals the rows on 240 screens. A reader’s own formula is read by an evaluator that can add, subtract, multiply, divide and bracket and reach nothing else, because a formula arrives in a link somebody can be sent. **Three faults my own checks found in themselves**, fixed rather than loosened: `target` and `strong` flagged out of `e.target.value` and a `<strong>` tag, so the prose scan now reads what a reader sees; a ratio "lost" in its web address that was key order in `JSON.stringify`; and Shopify reported as a company with every listing hidden, because the SEC spells it SHOPIFY INC. and the vendor Shopify Inc. **And one the check was right about and I was wrong about the scope of**: scanning the whole page for banned words flagged the site’s footer disclaimer, which exists to say nothing here is a recommendation to buy or sell — the opposite of the thing rule 12 forbids, so the scan is scoped to the screener’s own region and the exclusion is written down rather than quietly taken. |
| `99662ff` | **Canada and Denmark get a risk-free rate; Switzerland does not, and that is a licence.** Seven Canadian and two Danish payloads had been refused a cost of equity outright — not because the rate was unknowable but because nobody had looked for it. Canada now comes from the **Bank of Canada’s own Valet API** (the 10-year Government of Canada benchmark yield, 250 daily observations in a year, no gaps) and Denmark from the **ECB’s** long-term rate for convergence purposes, named the way its publisher names it. Each was **checked against its publisher’s terms before being read**: the Bank of Canada permits free use with the Bank credited, and the ECB’s statistics are reusable with the source acknowledged. Both have a fallback behind them, measured against the primary — Canada 0.19 of a basis point apart, Denmark 4.3. **The Swiss National Bank publishes the same figure in the same shape and is deliberately not read**, because its terms do not permit commercial reuse without written permission: a licence rather than a gap, recorded as **Paid · last**, and `npm run verify` now fails if a Swiss source appears without that decision being revisited. **Measured**: all nine companies gain a cost of equity, and **two gain a value per share** — Enbridge at 42.92 and Novo Nordisk’s Copenhagen listing at 941.18. Across the set, companies with a cost of equity went 139 to 150 and payloads with no published yield for their currency fell from 37 to 26. **A gap found by the new check**: the Riksbank’s terms were recorded as "Riksbank open data", three words asserting a licence nobody had seen — the Riksbank publishes none, and the field now says UNCONFIRMED in those words. **Proved by breaking**: the terms removed from one source, and a source added for the Swiss franc. |
| `7bcaddf` | **`KI-34` fixed: one fetch per currency, three tries, and something behind every publisher.** The risk-free rate was fetched once per COMPANY with no retry, and for five of the six currencies nothing stood behind the publisher — so one HTTP request that did not answer removed a company’s cost of equity, its WACC and its value per share. **6 of 115 dollar payloads and 3 of 6 rupee ones** came back rateless in a single refetch while the rest succeeded against the same publishers, and the casualty moved between companies from one run to the next. **The series is now shared and the window is not**: one fetch per currency serves every company in it, each still averaging the twelve months to its own balance sheet date. **Three attempts with a backoff**, and never against a refusal — a 403 or a block page is the publisher saying no, and asking again is defeating a protection. **And a fallback behind each publisher where a free one exists and carries enough observations**, every one verified at source and measured against its primary: FRED `DGS10` behind the US Treasury (**identical on all 250 shared days**), and the OECD monthly series behind Japan (1.0bp), the UK (3.6bp) and Sweden (0.05bp). **The euro area gets none deliberately** — its FRED series carries three observations where nine are needed, and a fallback that cannot fill the window is a second failure with a publisher’s name on it. **A latent defect found by the measurement**: FRED prints an EMPTY cell for every market holiday and `Number('')` is 0, so twelve days of 0% went into a year of Treasury yields and took **19.7 basis points** off the mean — `CLAUDE.md`’s own trap, a blank cell read as a reported nil. A genuine nought is still kept, because a bond really can yield 0%. **Proved by breaking**: the primary blocked outright in a test, which is what the fallback is for. |
| `e07e04d` | **`KI-33` fixed: a quarterly share count is the one the company filed, or nothing.** Rule 4 earns most of the quarterly figures on this site by subtraction — `Q4 = FY − 9M` and its siblings — because a cumulative flow can be recovered that way. A **weighted-average share count cannot**: the average over a year is not the four quarterly averages added up, so the difference between a year and nine months of it is not the fourth quarter of anything. XBRL is what made it reachable, since an average spans a period and is filed the way revenue is. Because the annual and nine-month averages sit close together the difference came out **negative**: 159 figures across 68 companies at or below zero, Amphenol’s quarter to 2025-12-31 reporting **−1,270,100,000 shares**. The fields that may not be derived are now named, and a quarter carries its own filed count or **is not reported** (standing decision 3). **Measured**: 249 figures went across **82 companies** — 164 impossible and **85 positive enough to look ordinary**, which are the dangerous ones — and 1,449 remain, every one filed for that quarter. No valuation uses a quarterly count, so no value per share moved; the diluted-share row of the Financials tab now shows an em dash where it showed a figure nobody could have earned. **Earnings per share belongs to the same rule and is not fetched at all** — no EPS tag is read, and the per-share figures on the overview are divided out of annual rows that carry both halves from one filing — so the rule is written down and the field list carries the note, to catch EPS when it arrives. Payload version 10, the set refetched in batches. **Proved by breaking**: the non-additive list emptied, putting the subtraction back — 32 faults across five companies, with Apple reporting −46,716,000 shares. |
| `d70637b` | **Tata Motors, after its demerger: two companies where the set had one, and a check that catches the next retired symbol.** `TATAMOTORS.NS` had been returning an error on every attempt, and the brief’s guess was right about the cause and wrong about the date: **every capture in the archive is an error, the first one included**, so nothing broke on 21 October — the symbol had already been retired when it was first asked for, and the set had been asking for a company that no longer existed under that name. Tata Motors demerged, and the exchange’s own directory now lists **`TMPV.NS`**, the continuing entity (price history back to 1991-01-02, carrying the 1995 and 2011 splits) and **`TMCV.NS`**, the commercial-vehicle company that took the Tata Motors Limited name (first traded 2025-11-12). Both are carried, because a sweep set that quietly drops half of what it had understates its own coverage: 178 tickers now, and both companies fetch — TMPV 4 years to FY2026 on revenue of 3,333,830 and TMCV 3 years on 833,900, with matching share counts of about 3.68bn each, as a one-for-one demerger implies. The dead payload is deleted and **its eight captures are kept**, which the archive check confirms. **And the real failure was that nobody was told**: the only signal was one clause at the end of a fetch run, *1 carrying a fetch error*, which reads exactly like a source having a bad afternoon. A transient failure and a dead ticker look identical in one run and quite different across the archive, so `npm run verify` now reports any ticker that has **never once** returned statements across its whole capture history, and names any payload belonging to no list (`PFE`). The constraint behind it is written up: a ticker is a tenancy rather than a name, no source announces a retirement, and the dangerous case is not the symbol that stops answering but the one **reassigned** to another company, which would answer with somebody else’s figures under the name the reader asked for. **Proved by breaking**: the retired symbol put back into the set with its last error payload, reported as never once having returned statements across 8 captures. |
| `db5caaf` | **`KI-32` fixed: what the top line of a financial company is, and a guard that says how old any figures are.** Which fiscal years a company has is anchored on revenue, so the tag that is read decides which years exist — and Morgan Stanley and Wells Fargo had both stopped tagging `Revenues` for `RevenuesNetOfInterestExpense`, which the anchor did not read. Their models were built from whatever years still carried the old tag: **FY2014 and FY2019**, every figure correct about itself and eleven and six years out of date, with nothing on the screen saying so. **The definition**, settled and measured at the filings before anything was changed: a financial company’s top line is total revenue as the filer reports it on the face of its income statement — `RevenuesNetOfInterestExpense` where it is tagged and `Revenues` otherwise, **one tag for the whole series**, and the chosen tag must reach the latest year any candidate reaches. That last clause is what makes the order safe: BlackRock files `Revenues` for 2022 to 2024 at about half its contract revenue and nothing for 2025, so taking the order blindly costs it its latest year. `RevenueFromContractWithCustomer...` is never a financial company’s top line, because it is an ASC 606 measure that excludes net interest income, lease income and investment results. **Measured tag against tag, year against year**: JPMorgan’s two tags are identical in all thirteen overlapping years, Morgan Stanley’s in both years both exist (so the move was a rename and the series is continuous), Wells Fargo’s in 2018 with a 2.0% restatement in 2019 — so for every company where both exist the definition changes no figure that was already being read. **What it moved**, over all 36 on the financial template and the 13 of them sourced from the SEC: Morgan Stanley to FY2025 and Wells Fargo to FY2025, which is the defect; three more whose top line was an ASC 606 line while they filed a total — **American Express +74.9%**, **Berkshire +50.2%**, **Welltower +28.2%** (rental income, which for a REIT is most of the business); and seven unchanged to the figure. **Goldman Sachs moved from the vendor feed onto its own filings**, because it tags only `RevenuesNetOfInterestExpense` and the SEC path used to find no revenue years at all and fall through to Yahoo — its revenue is identical across the two sources (58,283), which is the cross-check standing decision 10 wants. Market capitalisations corrected: Morgan Stanley 363,255 to 293,406 and Wells Fargo 369,078 to 270,408. **No discounted-cash-flow value per share moved at all**, because every company the definition touches is on the bank template and gets no discounted cash flow. One residual-income value moved (Goldman Sachs 656.30 to 662.66) and **one was withdrawn**: Wells Fargo’s 40.98 was struck on FY2019, and its FY2025 filings report preferred stock with no preferred dividends, which trips a refusal the stale years never reached. Fewer numbers, more truth. **And the guard**: `src/data/figuresAge.ts` measures the gap in whole calendar months — not 30.44-day averages, which would make the threshold fuzzy at the one point it must be sharp — and more than **eighteen** of them puts one amber band on every screen that presents those statements, above the tabs on a company page so it covers all nine, and on the figures screen. Eighteen because a 10-K is due 60 to 90 days after the year end and a 20-F up to four months after, so twelve would warn about companies that are entirely up to date, while eighteen is past the point where the NEXT report should also have arrived. Payload version 9, the set refetched in batches; companies more than eighteen months behind went from 2 to 0. **Proved by breaking**: the definition removed so financials read the ordinary list (5 faults); the reaches-the-latest-year clause removed (7, with BlackRock dropping to FY2024, three years and a halved top line); and the band never rendered (3, one per screen). |
| `d1e5bda` | **`KI-31` fixed: a share count is put on today’s basis by the splits filed after it.** The count comes from a filing and the price comes from today, so a split between the two stops them belonging to each other — and a split leaves no trace in an income statement. Amphenol split 2 for 1 on 2026-09-03 and CrowdStrike 4 for 1 on 2026-07-02, both after their last annual report, so Amphenol’s market capitalisation was **101,306 against 202,612** and its value per share **89.58 against 43.99**, a 45% overvaluation published as a 13% undervaluation. **A split is a property of a figure, not of a company**: each count is on the basis of whatever was true when it was filed, which Amphenol’s own data says — its quarter to 2023-09-30, filed 2024-10-25, carries 1,244,100,000 and its quarter to 2026-09-30, filed 2026-10-30, carries 2,582,900,000. So the factor is the product of the splits dated after the day that figure was filed, which puts **every year and every quarter** on one basis rather than only the latest: Amphenol’s history now reads 2,502m to 2,555m where it began at 625m. **And the event never acts alone**, because the vendor reports an ADR ratio change as a split and a ratio change leaves the issuer’s share count untouched: an independently reported count of shares outstanding decides whether it applies, and AstraZeneca’s "1:2 split" and HDFC Bank’s bonus issue are both recorded and declined against counts their own sources report. The split events ride on the price request already being made, so the whole thing costs no extra fetch. Payload version 8, the set refetched in batches. **Measured across the set**: 70 split events over 50 companies, 3 dated after the figures a model is built on, 2 share counts moved (Amphenol ×2, CrowdStrike ×4), **1 value per share moved — Amphenol by −50.90%** and no company gained or lost a valuation. **Two defects found by the work and recorded rather than fixed here**: `KI-33`, 159 quarterly share counts at or below zero across 68 companies, because a weighted-average count is not additive and the data layer derives one by subtraction (identical before and after this job, measured both ways); and `KI-34`, a yield that fails to fetch costs a company its valuation — 6 of 115 dollar payloads and 3 of 6 rupee ones in a single refetch, which is also why the workbook check covered 58 models rather than 59. **Proved by breaking**: the adjustment removed (3 faults), the reconciliation guard removed (6), one factor used for every year (1), and the quarters left alone (23). |
| `ae9eead` | **One decimal rule per row, on both tables that print figures** (`docs/VISUAL_SYSTEM.md` finding 1, severity H). The figures screen chose the number of decimals from each figure’s own magnitude — two below a hundred, one below ten thousand, none above — so a single row of cost of sales printed **9,439.0, then 11,618, then 16,621**. Right alignment puts every last glyph on one edge whatever it is, so the trailing `.0` lined up and pushed the units digit, the one a reader compares down a column, left by its own width; and the decimal claimed a precision a figure reported in millions has not got. A figure in millions now takes **no decimals**, zero prints as `0`, a figure nobody reported prints as an em dash, and a negative carries **U+2212** rather than the hyphen `toLocaleString` gives it. A **value per share keeps its two decimals**, because the rule is per row and a price is a different row. The rules are defined once in `src/data/figureFormat.ts` and both tables read them from there, because two copies of one rule is how a rule goes stale. **Measured**: 53,324 figures over 9,784 rows and 177 companies, and in a browser 78 figures over 6 columns on the Financials tab and 70 and 65 over 5 on the two passes over the figures screen, every one ending on its column header’s right edge to 0.00px. **A latent defect in a check, found and fixed with it**: the loading-screen check held its fetch for a fixed 17 seconds while watching for 15, then read the whole page — under a second and a half of margin, and a render a few hundred milliseconds slower spent it, so the build finished first and the check reported a “this company” that was on the company page behind the overlay and never on the loading screen. The fetch now waits on a promise the check releases when it has finished looking, and the check asserts the loading screen is still on screen before saying anything about it. **Proved by breaking, five ways**: the decimals put back by magnitude (4,979 faults, and the browser reporting “Net income” spreading **6.5px** — the finding’s own 6px, reproduced); the em dash replaced by a zero, the minus sign by a hyphen, and one table given back its own copy of the rule (8,990 between them); and the figure cells’ right padding cut from 12px to 4px (8.0px off the column head, every column). |
| `9146368` | **`KI-30` fixed: a share count is a count, not a figure in millions.** An XBRL fact in the `shares` unit is meant to be an absolute count and all but a handful of registrants file one; McDonald’s tags **716.4**, the figure as its statements print it, so the derivation divided it by a million again and its market capitalisation came out as 0.18 against borrowings of 43,848 — an equity weight of 0.0004% and a WACC that was the cost of debt alone. **The filing settles its own scale**: the cover page’s shares outstanding is an absolute count from every registrant (`dei:EntityCommonStockSharesOutstanding`, 710,398,642 against the 716.4 inside), so the ratio of the two says what scale the statements are in and it can only be a power of a thousand. Applied to every share count in the payload, annual and quarterly, and **recorded**: a corrected figure says it is corrected (standing decision 5), on the payload, in the provenance and on the card beside the share price. Payload version 7, and the set refetched — 176 payloads, every one built by the current fetcher. **The sweep the fix asked for found no second company tagging a share count in millions, and two defects of other kinds**, both recorded with measurements and neither fixed here: `KI-31`, a share count filed before a stock split, which on Amphenol overstates the value per share by 103.7% and turns a 45% overvaluation into a 13% undervaluation; and `KI-32`, Morgan Stanley and Wells Fargo modelled from statements that stop at FY2014 and FY2019 because both banks moved off the `Revenues` tag the year anchor reads. A third oddity, Mastercard, turned out to be the check itself falling short rather than the data, and is written up as a source constraint. **Proved by breaking, four ways**: the fix removed by restoring McDonald’s own pre-fix capture from the archive (2 faults, and the archive check caught the swap as a third); the scale recorded but never applied to the statements (3); a scale that is not a power of a thousand (3); and the market capitalisation moved off the price times the share count by one part in a million (173 — the whole set, after the identity’s tolerance was tightened from 1e-6 to 1e-12, which that break showed was too loose to catch itself). |
| `dc297e3` | **`KI-29` fixed: the cost of debt is a rating, not a history.** It was interest expense over average borrowings — what a company HAD been paying, which rule 18 allows only as a cross-check — and **59 of 137 companies came out borrowing below their own government’s ten-year yield**, Linde at 0.96% against 4.29%. It is now the currency-matched risk-free rate plus a **default spread for a synthetic rating** read off interest coverage, from Damodaran’s published table captured whole (vintage January 2026, fifteen bands, with his separate ladder for financial service firms as rule 17 asks). The cost of debt moved on 137 companies by −19.16 to +21.43 points, the WACC on 141 by −9.32 to +6.95, and the value per share on 59 by −30.1% to +14.0%, median −0.19%; no company gained or lost a valuation. **A second defect found by the first and fixed with it**: a null WACC was not refused and `(1 + null)` is 1, so a forecast came back undiscounted — MercadoLibre at −2,378.96 a share. **Proved by breaking**: the spread taken away (589 faults), financial firms read off the ordinary ladder (52), the effective rate put back as the cost of debt (476), and the refusal removed (Sony answers −7,418.65). |
| `b344f3f` | **The two cost-of-capital defaults, decided rather than assumed** (spec rules 9 and 14, which forbid changing either silently). **The country risk premium is now added by default**, by country of incorporation until revenue-by-country data exists: 4.46% for an American company, 5.01% for a British one, 7.08% for an Indian one, which costs the 50 valued companies that carry one between 3.0% and 37.2% of their value per share, median 4.1%. **The model keeps its asset beta of 1.0**, because switching to the measured slope moves the value per share from −50.6% to +515.3% and the largest moves sit on the weakest fits — Sony +515% on an R squared of 5%. The measured figures are offered per company instead, on a button carrying the number it would set, with a plain warning where the fit is too loose to carry a valuation (R squared under 10% or a standard error above 0.25). **A defect found building that switch and fixed in the same commit**: a beta chosen on the card was being relevered a second time, so the button offering BP’s measured 0.598 put 0.635 into the model. |
| `398c629` | **The risk and cost-of-capital card, on every company page (§13).** Two figures — the cost of equity and the WACC — and under them the nine inputs they are made of, each with its publisher, its date and an ⓘ, each editable, and every edit run back through the engine so the value per share beside it is the engine’s answer under the reader’s own numbers. **The card shows the numbers the engine uses and nothing else**, which is the specification’s own principle and the thing every other site breaks. **Beta is calculated here, from one stated recipe**: five years of monthly price returns against a broad index for the market the share trades on, two years weekly beside it, raw and Blume-adjusted together, with the observations, R squared, standard error, window and dates all on the card — 170 listings across 21 markets, median 0.855. Twenty-one index symbols were read at the source before being written down, and the three that failed are recorded as failures (TOPIX is not on the endpoint; the CDAX returns one close; Norway and Saudi Arabia get no beta at all). **The model still uses its own asset beta of 1.0 relevered, and the card says so**: rule 9 makes that a decision to be taken rather than a screen’s to make. **The country risk premium is shown and not added**, from Damodaran’s January 2026 table captured whole (178 countries, vintage stored); switching it on adds it once and renames the premium row so the two cannot be read as additive. **A bank gets no WACC**, only a cost of equity, and is not relevered. **A defect of the engine’s, found by putting these numbers on a screen and fixed in the same commit**: a missing risk-free rate was being read as a rate of nought, so 33 payloads carried a cost of equity equal to the premium alone. Two more were measured and recorded rather than fixed: `KI-29`, the cost of debt is the historical effective rate and 59 of 137 companies come out borrowing below their own government; `KI-30`, one share count a million out. **Proved by breaking**: the premium added twice, a bank given a WACC, a price left in pence, a row stripped of its date, every edit cut off from the engine, the regression run the wrong way round, and the missing-rate guard removed. |
| `5b3882e` | **Quarterly and half-year periods, and a trailing twelve months that is actually trailing (§13a).** The data layer now fetches interim periods as well as years: 1084 quarters and 291 half-years from SEC facts across 84 companies, and 493 quarters from the vendor feed across 92. For an SEC filer a quarter the company never filed on its own is worked out as **this year to date less the last** — the one subtraction behind Q2 = H1 − Q1, Q3 = 9M − H1, Q4 = FY − 9M and every cash flow quarter — and each of the 7,108 figures derived that way is labelled derived and carries **both** of the filings it is the difference of. **A cumulative figure is never shown as a quarter**: a point is taken as one only when its own dates say so, which on Apple means rejecting the 272-day "Q3" cash flow its 10-Q files. **TTM is read off the periods actually filed** (rule 5, all four branches), so 149 companies now get a rolling twelve months ending at their latest quarter rather than at their last year end. **Four defects of my own, found by measuring rather than by reading**: the unfinished fiscal year was dropped entirely, which is the one a reader wants; a subtraction between two different XBRL concepts put Arista's Q4 net income at −2,556 against a year of 2,852; a company filing nothing between year ends had its whole year taken as "Q1", 364 days long; and a 52/53-week filer’s sixteen-week fourth quarter was being thrown away. **Quarters that do not add up to the year beside them are refused** rather than shown, which standing decision 3 requires and which the check then verifies. **Proved by breaking**: a cumulative figure planted as a quarter, a derived figure stripped to one filing, and a TTM forced back onto the financial year. Cost: the payload set grew 10.34 MB → 13.95 MB (**35%**), a full refetch 22 → 25 minutes. |
| `015d31b` | **The Financials tab: the three statements, and the evidence under every number (§13a).** Stage A of `docs/FINANCIALS_SPEC.md`: income statement, balance sheet and cash flow, Annual and TTM, industrial and bank templates, on desktop and at 390px. The spec’s own survey is the reason it exists — of the five sites it studied, **none links a number to the filing behind it** — so every cell is a button that opens what period it covers, how long that period is, the basis, the unit, its state and its source, with the XBRL concepts it was read from for an SEC filer and **“Vendor feed, development only”** for the 92 payloads that come from one. **The five value states are never confused**: reported, reported nil, not reported, not applicable, derived — and a derived figure with a missing input is not reported rather than a partial sum. **Four rules checked over every payload**: the TTM method is read off the filed periods (all four branches of rule 5, three of them driven by constructed period sets because annual-only data never reaches them); a gap is an em dash and never a zero, checked against the payload rather than the view; no bank carries an operating margin, EBITDA, gross profit or cost of sales; and no balance sheet line is ever summed. Measured: 35,071 cells over 175 companies, 4,828 gaps, 178 filed nils, 36 banks, 2,697 balance sheet rows. **Proved by breaking**: all four at once reported 7,483 faults, and removing the evidence handler reported every sampled number. |
| `92a50c2` | **The rupee’s risk-free rate comes from the OECD, with FRED behind it.** FRED was a single point of failure with a measured outage behind it: on 2026-10-22 it answered every request with its own "Site Maintenance" page and six Indian companies lost their valuation in an afternoon. The OECD compiles the series and publishes it under CC BY 4.0 since 1 July 2024, so it is now asked first through its own SDMX API and FRED is kept as the fallback; if both go, the valuation is still refused rather than discounted at something else. **They are the same series, measured rather than assumed**: 178 months from 2011-12 to 2026-09 on both, 175 identical to the last digit and the other 3 inside 7e-7 of a percentage point, which is the OECD API rounding to six decimals. The six Indian payloads were refetched and the rate did not move at all — 6.540458% over the same twelve months, for all six. **The publisher is now on the screen and in the workbook**, and says plainly when the fallback answered and why. `METHODOLOGY.md` names the series, its construction (par, spot or benchmark), its frequency and its publisher for all six currencies; `DATA_CONSTRAINTS.md` records FBIL as **Paid · last** and SNB, MAS and ChinaBond as needing permission before public use. **Proved by breaking**: with the fallback removed the check reports 5 faults including "with the OECD blocked the rate came back as null"; with the OECD’s months left dated as `2025-04` rather than `2025-04-01` it reports that the two sources describe the same year differently. The check runs offline, against canned answers in each publisher’s own format, so the suite does not depend on either being up to test what happens when one is down. |
| `11bd40e` | **The loading screen carries one myth-versus-fact card from the company’s own figures (§19c).** Sixty cards converted from `src/data/myth_fact_cards.csv` into typed data with every column kept, and compared with the CSV cell by cell on every run — 420 cells — so a card cannot be reworded in the code. Each card’s "Show when" condition is a predicate over the filed statements, and **a condition has three answers, not two**: true, false, and cannot-be-established, which is never read as false. Over 175 companies: 1,891 conditions true, 4,969 false, 3,640 that the source cannot settle; 166 companies earn a card of their own, 9 fall back, all 9 banks. Eleven cards can never be shown because neither source returns the line they rest on — six of them the bank cards — recorded in `DATA_CONSTRAINTS.md`. The myth is shown first, the fact a beat later, the mechanism behind a ⓘ. The 53 did-you-know notes are no longer rendered; the file is kept and says so. **Four breaks proved the checks**: a reworded card, two different ways of reading an absent line as nil, and the mechanism printed in the open. The one-line-at-a-time probe that caught the second of those also found three real faults in this code before it shipped. |
| `61f8e73` | **The company page, stage 1: the hub and the Overview tab (§13).** One address per company and per tab — `/company/RELIANCE.NS/overview` — with all nine tabs from `docs/VISION.md` in one list that the page, the router and the browser check all read. Overview and Model are built; the other seven carry one line naming what they will hold and nothing that could be mistaken for data. **The Overview**: twelve summary figures, each with its formula, the filing it came from and its source behind a ⓘ, and every ratio taken from the one filing that reports both of its halves. **The price chart**: the daily series the quote fetch had been downloading and discarding since the beginning is now kept (`payloadVersion.ts` v5, ten years daily plus monthly to the start, as quoted), with seven ranges and five overlays — P/E, P/B, EV/EBITDA, market cap to sales, and sales with operating margin — every one of them computed from this company’s own filings, each point naming the filing it divided by, and no point at all before the earliest filing held. **The header no longer draws over itself at phone width**: measured at 320px, the wordmark now ends 153px clear of the controls where the two used to overlap. **Three checks, each proved by breaking it**: no figure prints as a zero it does not have (264 dashes across 175 payloads; breaking it reported all 264), every overlay matches a figure worked out by hand (13 of them; three separate breaks reported 3, 4 and 3), and every tab address loads in a browser (breaking the unknown-tab fallback and the unbuilt-tab line each reported it). The hand-worked figures caught their own author first: the EV/EBITDA expectation was written with the wrong net debt. |
| `125faa9` | **One currency through every model, and the value shown in the currency the share trades in.** Investigated as a reported defect on Infosys — statements in US dollars against a rupee price — and measured to be none: the statements, the risk-free rate and the converted price are all in dollars, and Infosys’s two listings agree, the New York price at $10.50 unconverted against $10.40 for the Bombay price converted. 48 of 176 payloads trade in a currency their statements are not in; the conversion succeeded on all 48, and nothing had a risk-free or displayed quote currency differing from its statements. So no entry was opened. **The policy is now written down** rather than only implemented (`METHODOLOGY.md` §3), with the two alternatives measured: discounting at the trading currency’s rate moves Infosys −25.8%, Unilever −30.8% and Vodafone −27.6%, and withdraws five companies that have a value today for want of a published bond yield. **A regression check was built**, because nothing asserted the invariant: `npm run verify` sweeps every payload for a model labelled in one currency, priced in a second or discounted at a third, and mixes two copies of a real payload on purpose to prove it can fail. **Each value per share now also carries the trading currency** at the one disclosed rate — Infosys reads ₹1,393 under $14.49 — which found and fixed a defect of our own: the disclosed rate was the composite applied to the quoted figure, printed beside the name of a pair a hundred times away from it, on nine companies. Zero drift across 70 valued companies. |
| `ddfe798` | **`KNOWN_ISSUES.md` is empty: the last three defects closed.** `KI-28` — `tsc --noEmit` was checking no component props anywhere, because `@types/react` was never installed, so the suite was blind to a whole class of error and exited 0 while checking nothing. Installing the types surfaced seven real errors, one of them a latent bug passing React's MouseEvent where a margin-note key belonged, and one a `DCFResult` interface missing the share price three screens read off it. `KI-25` — the news ticker animated unconditionally, so headlines that fitted their window were dragged off the left edge anyway; it measures itself now and only scrolls when it overflows, with the content duplicated and the translation halved so the loop closes without a gap. `KI-26` — a render-blocking stylesheet fetched on every page load for an icon font nothing drew with. Each left a check that fails without its fix: `verify` compiles a component call that must not compile, and `verify:dashboard` drives both ticker branches and matches every font the page fetches against the families `tokens.ts` names. |
| `894cc84` | **The figures screen made short, and one type system for the whole site.** The screen is a title, one line, two tabs and a compact table; every explanation moved behind a ⓘ that opens on hover, on keyboard focus and on tap, so no paragraph is left on it. The profit and loss went from twenty-two rows to thirteen — most heads carry one line and the table printed its name twice — and measures about 560px, inside a laptop screen. **The editing bug is fixed**: the row was a React component declared inside the screen's own render, so every keystroke gave React a new component type and it remounted the input; measured, clicking a cell left `document.activeElement` on BODY and typing changed nothing. Drag moved off the row onto a grip, a ⋯ menu gives the keyboard a way to move a line, and the reason is an optional inline field. **Typography: Newsreader and Source Sans 3**, chosen from three pairings rendered on the real screens, applied through `tokens.ts`. Monospace is gone from the site (`font-mono` renamed to `font-figure` across 343 call sites and pointed at the body face with tabular figures); so are uppercase letter-spaced labels and red label text. One four-step scale replaces twenty-five sizes, held by a remapping block so a twenty-sixth cannot be written. `DESIGN.md` rewritten to match. |
| `511234c` | **The figures screen, redesigned (§19b)**: every filed line under the model head the engine assigns, with the basis for each default, draggable to another head and with a keyboard menu beside it, the figure editable in the same row. Replaces expense classification (`9980f72`), reversed here. The re-aggregation is a transfer of one line's own amount rather than a re-sum by head, which is what the first implementation did and what double counted share-based pay into SG&A and short-term investments into cash; one engine hook built, for one-offs, which reproduces the replaced feature's figures exactly. Zero drift across 176 payloads with nothing moved; reported operating profit ties to the filing within 9.13e-16 under every assignment. Saved model at version 3. `METHODOLOGY.md` §22d. |
| `6cb1c29` | **`KI-27` fixed: a saved model reopens at the figure it was saved at.** The record now carries every input that decides the valuation — the sliders, the corrections and their reasons, the expense classification and its reasons, the qualitative answers, the peer set, the recovery rates, and the share price the valuation was struck against, which moves the answer through the cost of capital. Reopening rebuilds the company record rather than setting the sliders, through one path the harness uses too. The saved list reopens every row as it lists it, so it never prints a figure the entry cannot produce; a record saved before the fix names what it never stored and nothing is guessed at. Versioned and behind a store interface, so it moves to an account unchanged. `METHODOLOGY.md` §22f. |
| `216265e` | **The adjusted EBITDA bridge**: reported EBITDA from the filing, every correction and every exclusion as its own line with the reader's reason, adjusted EBITDA at the foot, every reported year. Three live ties, recalculated inside the written file. Its own workbook sheet, and reasons added to corrections for the first time. Two defects fixed with it: the bridge's own top line linking to the corrected model, and the Sources sheet printing corrected figures under “what the filing actually said”. `METHODOLOGY.md` §22e. |
| `9980f72` | **Expense classification**, the first piece of the judgement layer (section 2), on the figures screen between reported and modelled. Four cost lines, five categories, a default per line that states where it came from, an optional reason, a visible return to the default and an immediate rebuild with the previous value beside it. Grouping moves proved to move no figure; an exclusion proved to move one. The workbook's two reserved Assumptions columns filled. The figures screen added to the contrast pass, where it had never been. `METHODOLOGY.md` §22d. |
| `bc52544` | An unmapped line in a house template carries its figures and not only its name, and our own layout stays one click away beside the firm's. |
| `b7fbcaa` | **The house template**: a firm uploads its own Excel layout once and every export arrives in it. Mapping proposed from their own line names and corrected by them, held in their browser only, reconciled rather than rebuilt on a revision. `METHODOLOGY.md` §22c. |
| `c66cb66` | **Peer spreading**: the target and up to ten peers on identical formula-driven tabs, with a comparison tab of live cross-tab formulas, medians and spreads. A refused peer keeps its tab and its refusal. `METHODOLOGY.md` §22b. |
| `4a61ac2` | **The standard chart of accounts**: 138 contracted rows, every line at the same row position in every workbook, with a suite check that asserts it line by line. `METHODOLOGY.md` §22a. |
| `23b472b` | A risk-free rate for the rupee, from the FRED OECD series, published monthly and said on screen to be monthly; the observation threshold made frequency-aware and the monthly-against-daily gap measured rather than asserted. |
| `0f88184` | The standing bar measured rather than guessed at, and every scrollable page given padding that clears it. |
| `9c27b9f` | Sections divided by a rule and space rather than a box each; the prose measure capped where full-bleed sections had removed the only constraint on it. |
| `062645d` | One monospace face for figures and one sans for sentences, and a single radius throughout. |
| `bf81dfe` | The dashboard check stopped filling the feedback form and calling it a search — a flake that would have passed against a screen that never had a model. |
| `3bb70df` | `DESIGN.md` refreshed, and a claim it made about a figure corrected. |
| `f571a01` | The number first on every screen that had the explanation ahead of it. |
| `e9d73d8` | Two faults on the screen measured and fixed, and one claim withdrawn that measurement did not support. |
| `1981959` | The number first, the explanation on demand. |
| `7c66c96` | The operating margin slider moved the margin by the point it asks for (`KI-23`). |
| `aca809e` | The workbook's cost of capital and growth fade computed rather than pasted: `KI-20` and `KI-21` fixed, the cash cushion fixed with them, the DCF sheet's row numbers moved into one map, and `KI-24` opened for the cost of debt. |
| `a96b85f` | The workbook's cost of debt averaged off its own debt schedule rather than pasted: `KI-24` fixed, and the absent-rate case measured rather than assumed. |
| `fac1d4d` | The Assumptions sheet: every assumption, its value linked live to the cell it comes from, and the basis the engine recorded for it. Four provenance sentences corrected where a clamp had replaced the measurement they named, two written where none existed (`KI-22`, opened and retired here), `METHODOLOGY.md` §10 corrected on what the buyback machinery does for a derived company, and `sbcPercentOfOpex` renamed to what it holds. `KI-20`, `KI-21` and `KI-23` opened. |
| `3332cf7` | Shared design tokens; contrast fixed on both grounds; the red square in one component. |
| `239ccae` | Eight explainer pages at `/learn/` as static HTML. |
| `fe2256e` | Fifty-three did-you-know notes on the loading screen. |
| `de3fcd3` | Twenty-three qualitative factors, from ten; a driver-layer fault fixed with them. |
| `012228c` | Payload cache keyed to the fetcher that built it. |
| `71d401c` | Version drift check; KI-11 established as something the filings cannot settle. |
| `4745e58` | Terminal reliance explained where it is flagged; `KNOWN_ISSUES.md` reached empty. |
| `b2b39eb` | Exit multiple and share-count tolerance grounded; two rates moved to constraints. |
| `71892a1`, `6038f11` | Risk-free rate from each currency's own government, a year's average to the balance sheet date. |
| `a061abc` | Cash cushion set at the least a company has actually run on, from its own filed history. |
| `b8d4da0` | An empty answer from the SEC read as an answer, so a filer its XBRL holds no facts for loads instead of failing. |
| `684a99f` | Reported cash flow statement taken from the filing rather than rebuilt from net income and balance sheet movements. |
| `43b6fee` | The rendered page checked against the engine, in a real browser. |
| `dbd6caa` | A figure the filing never reported kept out of the arithmetic, rather than carried into it as a number. |
| `c60cb3a` | The workbook reads its drivers from the engine instead of asserting rules of its own. |
| `6bd1c88` | Each company valued at the date of its own balance sheet, discounted mid-year. |
| `35114b3` | The tax rate given the base it was actually measured on. |
| `ebe5884` | How much of a valuation is the part nobody modelled, measured and shown on every valuation. |
| `6e70dca` | A company whose revenue fell while its plant rose refused rather than valued. |
| `f25a9c4` | Six bounds on capital spending measured, and all six rejected on the evidence. |
| `5a2b858` | Growth fades to the terminal rate from a median start; forecast years run from the company's own year end. |
| `ce0805f` | `METHODOLOGY.md`: what the engine does, line by line. |
| `7b5f7d8` | `DATA_CONSTRAINTS.md`; `KNOWN_ISSUES.md` reduced to our own mistakes. |
| `e52cdc6` | Capex split into replacement and growth; permanent IDs for defects. |
| `4cdec07` | Depreciation charged on the assets in service. |
| `48c95b6` | The verification harness committed to `verify/`. |
| `15232f9` | `ROADMAP.md` added. |
| `52e062a` | Workbook and site agree exactly on value per share. |
| `933fc2c` | Terminal values no longer averaged. |
| `5ecd822` | Each company's own cost of debt; beta relevered on its capital structure. |
| `e1e6cfc` | Borrowings, current maturities and finance leases counted as debt. |
| `7240d06` | WACC weights on gross debt and market equity. |
| `b7432d6` | Short-term securities netted off debt. |
| `ac400b6` | EBITDA excludes stock compensation, matching the peers. |
| `2d02f95`, `e277bf5` | Residual income on the parent's common-shareholder basis. |
| `80b27f2` | Equity bridge deducts minority interests and preferred stock. |
| `8b309d0` | Depreciation rate from filed depreciation; fabricated first year removed. |
| `ea2f020` | Filed SG&A shown as SG&A; "not reported" instead of zero. |
| `42919ee` | Reporting currency confirmed from the filing; unknown ADR ratios refused. |
| `03617c2` | Reported net income ties to the filing. |
| `13de608` | Amortisation runs off against the reported pool. |
| `1bd507b`, `e608fdd` | No valuation on a balance sheet that does not balance. |
| `7d73857`, `1f8b8f1` | Depreciation and stock compensation charged as their own lines; capex sign corrected. |
| `58f6fb4`, `7633302` | PIK interest charged; revolver as a proper roll-forward. |
| `f746e7f`, `41bc482` | Statement sheets and annexures; first-year formula fixes. |
| `2f3cd4e` | Accidental circularity fixed, and a circularity switch the user controls. |
| `f4b7197` | Ratios, Checks and Sources sheets added to the Excel export. |
| `2ce16ff`, `113f8e3`, `f1d9339` | The red square; the conventions files; `KNOWN_ISSUES.md` created. |
