# verify — the harness every engine change is checked against

Nothing that touches the engine, the derivation or the Excel export ships
without these passing. They are the reason a change can be described in a
commit message with numbers rather than adjectives.

They check that the model is **internally consistent** and that the **workbook
reproduces the site**. They do not judge whether a valuation is sensible; that
is what `KNOWN_ISSUES.md` and a reader's own eyes are for.

## Install

```
npm install
```

`hyperformula` is a dev dependency: it recalculates a built workbook outside
Excel, which is how the suite checks formulas rather than the values the
generator happened to write. It is GPL-3.0 (dual-licensed), used only in
verification and never bundled into the site.

## The six commands

| Command | What it does | Needs payloads |
|---|---|---|
| `npm run verify` | The scenario suite: ten scenarios over one model. | No |
| `npm run verify:dashboard` | Drives the real site in a browser and checks the page against the engine. | No |
| `npm run verify:sweep -- <tag>` | Snapshots what the site would show for every fetched company. | Yes |
| `npm run verify:compare -- <a> <b>` | Measures two snapshots against each other. | No (reads snapshots) |
| `npm run verify:workbook` | Checks the workbook reproduces the site, company by company. | Optional |
| `npm run verify:indices` | Fetches the 21 market indices a beta is measured against. | Writes them |

### The job loop

```
npm run verify:payloads            # once; ~15 minutes, then reused
npm run verify:indices             # once; 21 requests, ~90 seconds
npm run verify:sweep -- before     # before touching anything
#   ...make the change...
npm run verify                     # scenario suite: every Checks row zero
npm run verify:dashboard           # the page still shows what the engine produced
npm run verify:workbook            # workbook still equals the site
npm run verify:sweep -- after
npm run verify:compare -- before after
npx tsc --noEmit && npm run build
```

`compare` prints what moved, by how much, how many moved more than 5%, and
which companies gained or lost a value. That is the before/after a commit
message quotes. `--field wacc` (or `costOfDebt`, `netDebt`, `debt`, `ebitda`,
`beta`, `spread`, …) adds the largest moves on any figure the sweep records,
so a question a particular job is asking rarely needs a new script.

Snapshotting both sides is deliberate: the payloads, the drivers and the
machine are then identical, and the only thing that moved is the code. There
is no dependency on a checkout of the previous commit.

## What the scenario suite checks

`npm run verify` builds the workbook the site would hand a user, recalculates
every formula in it with HyperFormula, and then checks, **in each scenario**:

- every row on the Checks sheet is zero, and its summary says all checks pass;
- the balance sheet balances in every year;
- no error cells anywhere in the workbook;
- each statement sheet ties to the model sheet (48 ties on the curated model,
  54–60 on a fetched one), and every annexure link resolves (544–680);
- the DCF's value per share, recomputed here from the sheet's own cells by
  arithmetic written in the suite, equals what the sheet reports — so a
  workbook that silently stopped matching the engine is caught;
- PIK interest is charged, accrued and added back exactly once;
- the depreciation and stock-compensation sweeps move profit and cash flow by
  the amounts they should;
- no formula reaches into the units column.

It also checks things that are not about a workbook at all, because there was
nowhere better to put them and each is cheap:

- **a driver moves the value the way it reads.** Twelve of the sliders are set
  back to their own defaults, which must reproduce the untouched model to the
  last decimal, and nudged a point each way, where the value must move in the
  direction the driver's label implies. A handler that writes a level where it
  should write a shift passes every other check here and still makes a verdict
  of *this hurts* raise the valuation, which is what the research-spending
  slider did until 2026-09-27.
- **the loading-screen notes hold together.** No entry missing a field, no
  duplicate key, and — over four hundred shuffles — every note shown once and
  never three from the same part of the accounts inside the first twenty.
- **the palette is one palette, and it is legible.** The colours live in
  `src/design/tokens.ts` and are restated as custom properties in
  `src/index.css`, because a stylesheet cannot import a module and a component
  cannot read a custom property. The two are compared, so neither half can drift
  from the other. Every token that carries words is measured against every
  ground it sits on and must clear 4.5:1, the WCAG AA floor for normal text. The
  mark's `-0.21em` right margin is checked, since that is the whole reason it
  has zero advance width. And no component may declare a palette colour of its
  own, which is the habit that produced eight copies of the same six hex codes
  and an eyebrow at 3.90:1 on every screen. Since build step 8 job 8.1 the
  grounds include the overlay and the paper panel, and a second floor of 3:1
  (WCAG 1.4.11) covers the control boundary (`lineControl`, on dark and on
  paper) and every chart series; the five series must not share a stroke; and
  each sequential ramp must run in order (lightest largest on dark, darkest
  largest on paper) with its pale steps — those under 3:1 — named exactly in
  `SEQUENTIAL_NEEDS_OUTLINE`, because a cell in one needs an outline. Since
  job 8.2 the seven type steps in `SIZE` are compared with `--m-size-*`, and
  the hero figure must be the title step; since job 8.3 the motion tokens
  (`--m-ease-*`, `--m-dur-*`) are part of the same mirror.

  **Since 5 December 2026 a component may not mix a colour where it is used,
  either.** The arm above reads a `const` at the top of a file and found
  nothing, while thirteen colours sat in `bg-[#1A1207]` classes, inline
  `style` objects and a template string inside a `<style>` block — among them
  a second green a shade off the palette's on the screener and the PAPER
  palette's quiet grey set as 10px text on the DARK page, at 3.47:1 against a
  4.5 floor. The rule is an allow-list that can only shrink:
  `LEGACY_HEX_SPELLINGS` names every spelling still in `src/` and why each is
  tolerated, `LEGACY_HEX_COUNT` records how many there are, and the run fails
  on any hex outside the list, on a rise in the count, and on a fall (which
  asks for the count to be lowered, so the debt is paid rather than
  forgotten). Comments are stripped first, so a comment may still name a
  colour.

  **The first wording of that rule could not fail**, and is worth recording:
  it allowed any hex the stylesheet already knew. Naming a colour in `:root`
  is the whole point of naming it, so the moment it was named, writing it out
  by hand became legal again — and breaking the warning notice on purpose was
  reported as clean. `amberFill` also joins `DARK_GROUNDS`, so every token
  that carries words is measured on it too: 38 text-and-ground pairs now,
  worst 4.73 (quiet on the warning ground).

  **And a responsive type ladder whose breakpoints all land on one step is a
  setting that does nothing.** The landing page wrote twelve headings as
  `text-[28px] sm:text-[34px] lg:text-[44px]`, all three of which the
  remapping block snapped onto the title step, so the closing line — written
  as the largest type on the site — rendered no larger than a mid-page subhead.
  Searching all of `src/` found **twenty-three**, not twelve. The arm resolves
  every `text-[Npx]` through the stylesheet's own rules, **read from
  `index.css` rather than restated here** (so there is no second copy to go
  stale), takes the later rule as the cascade does, and fails on any ladder
  whose rungs agree. Six ladders remain and each resolves to more than one
  step, so the arm is measuring something real.
- **motion runs on the tokens** (build step 8, job 8.3). Every source file
  under `src/` except the tokens is scanned, comments removed, for
  `transition: all`, for a duration, delay or curve written out instead of
  taken from a token, and for anything animated outside transform, opacity,
  clip-path, the hover colours and the disclosure's height. Today's code
  breaks these in twelve files, so the check is a ratchet (decision V4):
  `MOTION_RATCHET` holds each file's count per category as measured on
  2026-11-04 — 3, 99 and 7 in total — and a file may fall below its number
  and never rise above it; a file not listed must be zero.
- **the valuation bridge** (build step 5 part C, `verify/bridge.mts`, on the
  paper fixture, so it needs no payloads). C1: the drivers between two
  versions equal the inputs changed by hand; A with none of B is A, with all
  of B is B; each driver moves the value alone; a refused mix is reported with
  its reason. C2: the spec's worked example to the cent (FCF 161.64, WACC
  272.20, growth 137.59 after largest-remainder rounding, total 571.43, in
  2^3 runs), and on the fixture the parts sum to the total to the cent, with a
  driver that changes nothing at exactly zero. C3: above ten drivers, 2,000
  orders drawn from a fixed seed: on a 14-driver function with interactions
  the parts sum to the total exactly, repeat on the seed, change on another
  seed, and every part is within 1% of the total of the exact answer (worst
  0.089%, measured 4 November 2026).
  C4: ten drivers on the paper company, timed (1,024 runs, about 3–5 seconds
  here); in `verify:dashboard` the same bridge goes through
  `bridgeInWorker` in the real browser and must come back once and whole —
  every part, adding up, equal to the Node bridge part for part — while a
  50ms timer on the page keeps at least half its own idle rate.
- **the feature register** (build step 8, job 8.6, `src/data/featureRegister.ts`).
  Every feature has a valid status and the VISION.md row it was read from; an
  unshipped one has a future-tense line; a quarter is recorded as "Q1 2027" or
  absent, never computed; no banned word from either list (the screener's and
  LANDING §2.3's); the company-count label follows LANDING §2.3 on eight cases.
  `verify:dashboard` then reads the rendered landing page against it.
  The count itself is the size of the universe the engine can value, not the
  size of the mocked screener table: `verify:dashboard` re-derives it from
  `baseRates.json` and `instantListings` by the stated rule — filers plus
  non-US listings, rounded DOWN to the hundred, capped at "9,999+" — so it is
  not `coverageCountLabel` compared against itself, and it checks that the tile
  says what day the archive behind it was read. The exchange NAMES have sat
  behind a "Which ones?" control since 16 November 2026, so the check opens it.
- **the landing page budgets** (build step 8, job 8.7; `npm run build && npm
  run verify:landing`, its own command because it needs the build and
  Lighthouse). The bundle: three.js in a chunk of its own, not loaded by
  `index.html`, at most 180KB gzipped; the poster at most 60KB. Lighthouse,
  desktop preset, on `vite preview`, the median of three runs (one run's TBT ranged from 379 to 1,653ms on the same build here): LCP at most 2.5s, CLS at most 0.1, TBT
  (for INP) under a 600ms ratchet while `KI-40` is open (budget 200ms), and the
  largest paint the poster or the hero headline, never the canvas.
- **the explainers are whole.** The eight articles at `/learn/` are static HTML
  written at build time by a small markdown renderer, and a renderer that
  quietly drops a construct publishes a beautifully typeset page with a hole in
  it. So every prose line of every markdown source is looked for in the built
  page, along with the title, description, canonical link, H1 and a way back to
  the index — and the pages are checked to carry no script at all, which is the
  whole point of them. Run before `npm run build`, it says so and checks the
  sources only.
- **direct loads, routed as Vercel routes them** (build step 9, job 9.5;
  `npm run build && npm run verify:routes`). `vite preview` answers every
  path with the app, so it cannot show what the deployed site does. This
  serves `dist/` as Vercel routes this project — a file, a folder's
  index.html, else the first rewrite in `vercel.json` that matches, else
  `404.html` with status 404 — and loads `/screener?exchange=NSE`,
  `/learn/notes/<key>/`, `/learn/notes`, `/learn/`, a company address and an
  unknown path in a browser, each expected on its own screen, the unknown one
  at 404 with its path printed.
- **the /learn/ pages on the type system** (build step 9, job 9.7;
  `verify/learnPages.mts`, run at the end of `npm run build`, which fails on
  it, and on its own with `npx tsx verify/learnPages.mts`). The static pages
  are outside `src/index.css`'s remapping, so their stylesheet is read as
  written: every font size through the four step variables (13, 15, 20 and
  the Title clamp, themselves checked against `SIZE`), no text-transform,
  weights 400/500/600 only (in the CSS and in the font request), letter-spacing
  only on the h1, `lang="en-IN"`, the header with Learn current, and no inline
  type styles.

- **the quarters: cumulative, derived, and what the TTM is made of.** Three
  failures that would all look right on screen. **A cumulative figure shown as
  a quarter**: a 10-Q reports cash flow from the start of the year, so Apple’s
  "Q3" point spans 272 days, and printed as a quarter it is nine months of
  cash read as three. Checked as arithmetic rather than trust — four quarters
  must add to the year beside them — and separately against each period’s own
  start and end dates. **A derived quarter with one filing**: a quarter worked
  out as this year-to-date less the last is a claim about two documents, and
  both must be linked. **A TTM that ignores the quarters it has**: where four
  real quarters run past the year end the column must be those four, ending on
  the latest, not the financial year wearing a fresh label. The SEC path is
  held to the sum; the vendor path is measured and reported rather than failed,
  because nothing there is derived by us and a mismatch is the feed
  disagreeing with itself.

- **the financials tab’s four rules.** `docs/FINANCIALS_SPEC.md` is mostly a
  list of ways a financial table lies, and these are the four that can be
  checked without a browser, over every payload on disk. **The TTM method is
  read off the periods the company filed**, not its country — driven with
  constructed period sets so the three branches today’s annual-only data never
  reaches are still exercised. **A gap is an em dash and never a zero**, checked
  against the payload field rather than against the view, so the two come from
  opposite directions. **No bank carries an operating margin, an EBITDA, a gross
  profit or a cost of sales** (rule 13). **No balance sheet line is ever
  summed** (rule 6) — and specifically, the trailing-twelve-month column is
  never the total of the balances behind it. Measured: 35,071 cells over 175
  companies, 4,828 of them with nothing behind them, 178 filed nils kept
  distinct, 36 banks, 2,697 balance sheet rows. Proved by breaking all four at
  once: 7,483 faults.

- **every payload capture is still the capture it was.** Stage 0 of
  `docs/ARCHIVE_PLAN.md`: a fetch keeps the payload under
  `verify/payloads/versions/<TICKER>/` in a file **named for the hash of its own
  contents**, and this reads every one of them back. A capture that has been
  edited no longer hashes to its name; a capture deleted from disk is still in
  the log, and one added without a log line is on disk and not in it, so both
  directions fail; every payload must have at least one capture; and the payload
  the whole suite reads must be byte-for-byte the newest capture of it, which is
  what makes "the set reads the latest" true rather than intended. Proved by
  editing a capture, deleting another and rewriting a pointer in place: six
  faults, each naming what happened.

### The risk and cost-of-capital card: five rules, two defaults, and the regression

Measured over every payload on disk, with the index series from
`npm run verify:indices` so a real beta can be struck for every company
without a network.

**The regression is checked against a series whose answer is known before the
code runs**: an index that moves by a fixed pattern and a share built as exactly
1.3 times it plus half a point a month. The slope must come back 1.3, the
intercept 0.005 and the fit 1. The two series swapped — the easiest mistake, and
invisible, because one over beta is a plausible beta — gives 0.769 and the check
says so. An index that never moved, and a window with five returns in it, must
both be refused rather than answered.

Then the five rules of the card itself:

1. **Country risk is added once.** With the premium switched on, the premium in
   use must be the mature-market figure plus that country’s, the row must rename
   itself to say which of the two it is, and the cost of equity must be the rate
   plus beta times that one premium. Proved by handing the engine the country
   premium twice while the card shows it once: 124 faults.
2. **No bank gets a WACC.** Every company on the bank template must carry no
   WACC, must say it is not applicable, and must not have had its beta
   relevered. Proved by letting banks through: 24 faults.
3. **A minor unit is normalised.** On every listing quoted in pence, cents or
   agorot, the price the card shows times the share count it shows must equal
   the market capitalisation the weights were struck on. Proved by showing the
   quoted figure in the price row: 10 faults, each naming the factor of 100.
4. **Every input shows a publisher and a date**, or says why there is no figure.
   Proved by dropping the date from the risk-free rate: 144 faults.
5. **An edit reaches the model.** A point on the risk-free rate must move the
   cost of equity by exactly a point; setting beta must move it by the premium
   times the change; two points must move the value per share. Proved by cutting
   the edits off from the engine while the rows still show them: 394 faults.

And one the card exposed rather than introduced: **a currency with no published
yield gets no cost of equity and no WACC at all.** Proved by putting back the
`null + premium` arithmetic in `computeWACC`: 22 faults.

Then the two defaults Nihar decided on 2026-10-30:

6. **The country premium is in the premium the ENGINE discounts at**, not only in
   the one the card prints. The two are compared company by company to the
   twelfth decimal place, the engine is asked to say what the premium follows
   (rule 14's label), and switching the premium off on the card must return the
   mature-market figure and say so in the row. Proved by leaving the engine on
   the mature premium while the card shows the total (122 faults) and by
   defaulting the card the other way (923 faults).
7. **Either measured beta can be put into the model, per company.** The figure
   the model uses must be the figure printed on the button that set it — not that
   figure relevered a second time, which is what it was for one day — the card
   must say which of the two it is using, the cost of equity must follow, and the
   warning must appear on exactly the estimates whose R² is under 10% or whose
   standard error is above 0.25. Proved by making the weak-fit test always
   false: 164 faults.

The two copies of the index allow-list — `src/data/marketIndex.ts` and
`api/marketIndex.js`, which cannot import from `src/` — are compared symbol by
symbol and name by name, because a second copy that nothing checks is a second
copy that goes stale.

### One header, on one line, at the width it is tightest

`dashboard.mts`. One header now serves every screen: the wordmark, four nav
links, the way back to the figures, a ghost search and the theme control, in a
bar 64px tall. The inner row is `flex items-center` with **no wrap**, so a bar
that does not fit does not fold onto a second line — it OVERFLOWS, and the
control at the end goes off the edge of the screen where nobody finds it.

**1100px is where it is tightest**, which is why it is the width driven: the nav
links and the figures label appear at the `lg` breakpoint (1024px) and the bar
has least spare room just above it, while below 1024px the links are hidden and
the label collapses to an icon. Four things are asserted at that width, on the
two screens that do not carry the same controls — the routed company page (6
controls) and the valuation screen (7): the row does not overflow its own box,
every child sits inside the 64px band, no child passes the right edge of the
window, and the document itself does not scroll sideways.

**And the way back to the figures is there, in those words.** "Check the
figures" with nothing yet corrected or moved, which is the state a reader
looking at a valuation that seems wrong is in. It is the VISIBLE copy that is
taken, not the first in the document: there are two sets of header controls, the
full header’s and the condensed bar’s, and the one that has slid off the top of
the screen cannot be clicked at all.

**This arm puts the scroll position back when it is done, and then waits for the
header to stop moving** (`settleHeader`). That wait is `KI-42`. Past 80px of
scroll the full header slides up 64px and a 48px bar slides down, both on a
transform transition, and a `position: fixed` element cannot be brought into
view by scrolling the page — so a click aimed at a header button while that
transition runs can never settle. Playwright reports "element is not stable",
scrolls, retries, and times out 30 seconds later. Because the click in question
is the one that OPENS the figures screen, the failure surfaced hundreds of lines
away as four arms reporting the figures screen absent, and was blamed on a
memory leak for three weeks. Measured: the click never lands from 100px or 400px
of restored scroll, and lands in 78–516ms from 0px, 60px, 1500px and 4000px. The
wait is on the thing itself — every transform inside the header unchanged across
two polls — not on a guessed number of milliseconds.

Proved by breaking, two ways: the bar's gap widened to 200px, which is the shape
of every header that has ever broken — it does not wrap, it overflows (**436px
past the row on the valuation screen and 279px on a company screen**); and the
label renamed to "Figures", which the saved-model walk reports as the way back
to the figures being gone.

### One decimal rule per row

`docs/VISUAL_SYSTEM.md` finding 1, severity H: a single row printed **9,439.0,
then 11,618, then 16,621**, because the decimals came from each figure’s own
magnitude. Right alignment puts every last glyph on one edge whatever it is, so
the trailing `.0` lines up and pushes the units digit — the digit a reader
compares down a column — left by its own width.

Checked in two places, because it is two different questions. In
`scenarios.mts`, over **53,324 figures across 9,784 rows and 177 companies**:
every row prints one number of decimal places, a row in millions prints none,
zero prints as `0`, a figure nobody reported prints as an em dash, every
negative carries U+2212 and none a hyphen, and **both tables read the rule from
`src/data/figureFormat.ts`** rather than keeping a copy of it. In
`dashboard.mts`, in a real browser on both tables: every figure ends on its
column header’s right edge, and every row stops its **digits** on one edge —
measured with a Range that ends before the decimal point, which is where the
finding’s 6px actually was.

Proved by breaking, five ways: the decimals put back by magnitude (4,979 faults
in `verify`, and the browser reporting “Net income” spreading **6.5px** across
$92.25, $102.4, $112.5, $122.6, $132.8, $146.0 — the finding’s own 6px,
reproduced); the em dash replaced by a zero, the minus sign replaced by a
hyphen, and one table given back its own copy of the rule (8,990 between them);
and the figure cells’ right padding cut from 12px to 4px, which the browser
reported as 8.0px off the column head on every column.

### A margin is a division, in every column

Until 2026-11-03 the trailing-twelve-month column added up whatever the four
quarters held on every row that was not a balance sheet line. That is right for
money and meaningless for a **ratio**: four quarterly operating margins added
gave NVIDIA **260.0%** where the two figures printed directly above it in the
same column — operating income 197,579 and revenue 302,969 — divide to
**65.2%**. There was no wrong denominator; there was no denominator at all.

So this asserts the identity a reader can check with a calculator, on **every
column of every statement of every company**: 1,953 margin cells across 2,260
columns of 142 companies, each equal to the two figures printed in its own
column, divided here rather than taken from the view.

Three arms, because any one of them alone would have held while the column was
wrong. **The division, done in the check** — the printed numerator over the
printed denominator; this is the arm the fault failed, because a sum of ratios
matches nothing. **The bound**: no margin outside −100% to 100% on positive
revenue, which would catch a denominator wrong in the inputs rather than in the
division. **The trailing twelve months really is the four quarters** — 2,346
money figures re-added from the **quarterly** columns, built from the quarter
rows rather than from the method that built the TTM column, because arm 1 proves
only that the margin and the two figures beside it agree, not that any of them
is right. The opposite fault is reported too: a margin withheld where both its
figures are printed is as wrong as a wrong number and quieter.

**Two quarters breach the bound and are read at their own 10-Q rather than
waived.** On the upside the bound is an arithmetic impossibility — operating
income above revenue means income that is not in the denominator — and nothing
in the set does it. On the downside it is not: an impairment or an acquired
in-process research charge is an operating cost with no ceiling. Gilead's
quarter to 30 Jun 2026 is an operating loss of 10,394 on revenue of 7,803,
taken as the difference between the two halves it tags in 10-Q
0000882095-26-000031; Sandisk's quarter to 28 Mar 2025 is 1,881 on 1,695, of
which 1,839 is an operating charge the income template carries no row for
(`DATA_CONSTRAINTS.md`). The list is named and dated, and the check fails
**both ways** — an unlisted breach is a fault, and a listed one that has
stopped breaching is a fault too, so it cannot outlive what it accounts for.

Proved by breaking, five ways: the TTM column put back to adding whatever the
row holds (**155 faults**, every one a trailing margin, both arms reporting);
the four-quarter sum put 1% out, which leaves every ratio unchanged and so is
invisible to arm 1 (**2,344**, all from arm 3); the margin multiplied by four,
the shape the fault was reported in (**2,719**); an accounted-for breach
dropped from the list (**2** — the breach itself, and the note left pointing at
nothing); and a note added for a margin that does not breach (**1**). NVIDIA's
own summed margin is also reconstructed at the end of the check and both arms
are required to report it, so neither alone is carrying the check.

### Every SEC figure names its concept and its own document

The Financials tab's claim is that a number can be traced to its filing. Three
of the four lines that made that claim were guesses or blanks until 2026-11-03,
and the link was wrong: it read "Open the filing" and opened an EDGAR search
page (`KI-37`). What is checked here is the four lines and the link, over every
column of every statement of every company.

**48,089 figures from SEC filings**: 43,581 name the XBRL concept they were read
from and 48,063 name the accession number of the one document they are in. A
concept must be an XBRL element name AND one of the concepts the data layer
actually reads for that line — or, for a financial company's top line, the tag
settled for that company (`KI-32`). A form must be **one form as filed** in the
SEC's own spelling, which the thing it replaced was not. The address of every
document is rebuilt here from the accession number and the CIK rather than
compared against the string the fetcher wrote, because "a plausible URL" and
"this filing's URL" are the same length and only one of them opens the filing.

**The arm that catches the quietest way this could go wrong**: every candidate
list is in order of preference, so a fetcher that recorded the first candidate
instead of the tag that matched would pass everything above — the concept would
be a real element name, in the list, and the same on every company. So at least
one line with more than one candidate must show more than one concept across the
set, and 20 of the 32 do.

**It also holds the evidence sheet's mirror of `US_TAGS` against `US_TAGS`.**
`src/data/financials.ts` cannot import from `api/company.js` — each file in
`api/` is packaged on its own by the host and a shared import there has taken
the route down — so the sheet keeps a copy of the tag lists, and this copy had
gone stale: one concept for stock compensation where the fetcher reads two, one
for depreciation where it reads three. 20,556 figures named a list that did not
contain the concept behind them, which is what the check reported the first time
it ran.

**"Not recorded" is counted and explained rather than tolerated.** 23,951
figures say it on the concept line and 26,482 on each of the form, filing date
and filing ID lines, and every one is either a vendor figure (the feed records
none of the four) or this site's own arithmetic (which has no concept of its
own). A figure read from a filing with neither is a FAULT, not a count. A vendor
figure must not claim a provenance it has not got, and must be offered no link
to a filing it has not got.

In `dashboard.mts`, in a real browser on the fixture: FY2023 revenue and FY2025
revenue, which the fixture deliberately tags under two different concepts, must
show two different concepts — a sheet printing the line's concept would pass on
one year and fail on the other. Each names its form (`10-K`), its date and its
accession number, and its link's address contains that accession number. And
interest expense, which the fixture gives a concept and no accession number,
must read **Not recorded** for the form and the filing and offer **"Find this
filing on EDGAR"**.

Proved by breaking, five ways: the figure's own provenance ignored, which is the
state before this job (**47,680 faults**); the form line restored to "Annual
report (10-K / 20-F), as tagged in XBRL" (**26**); the link labelled "Open the
filing" where it is a search (**26**, and 1 in the browser); one digit cut from
every filing address in a payload (**15**); and the line's first candidate
printed instead of the figure's own, which is what recording the preference
list's head would look like (**24,180**, and 1 in the browser).

### The two judgement-layer hooks: below the line, and debt

`verify/heads.mts`. Both hooks exist because the engine ties built operating
profit to the filed figure by carrying the difference on a reconciling line, so
money taken out of a named cost reappears in that residual and the forecast is
unchanged. Three heads were shown and refused for that reason until 2026-11-04.

**The below-the-line hook has two halves and each is asserted separately**,
because one without the other is worse than no control at all: a hook that takes
a cost out of the forecast operating base and forgets to charge it below the line
values the company as though the cost had vanished. So the first forecast year's
EBIT must rise by the amount moved — as a share of that year's revenue, because
the forecast grows revenue — and forecast PRETAX profit must not, because the
cost is still there one line down. The reported years must still tie to the
filing, the engine's own provenance must say what was done and carry the reader's
reason, and the adjusted EBITDA bridge must show the line, because a cost outside
operating profit is outside EBITDA.

**The debt hook** is checked on four things: the debt total moves by the figure
printed beside the line and by nothing else; the IMPLIED BORROWING RATE does not
move at all, because the filing's interest is the interest on the borrowings the
filing calls borrowings; the value moves in the right direction (more debt is
less equity); and the reader's reason reaches the net-debt provenance, which is
what the Assumptions sheet prints as the basis for it. The amounts are keyed by
fiscal year rather than by index, for the reason the one-offs amounts are: a
dropped period would otherwise take one year's lease out of another year's debt.

**And the screen's own tie still closes.** Revenue less every head must come to
filed operating profit under every assignment, which means subtracting what the
reader moved below the line — the filing charged it above the line, and this site
does not restate a filing. Checked over every single move of every movable line
on six companies.

**Nothing moves until a reader moves something.** `verify:sweep` either side of
the change: 178 payloads, 74 valued on both sides, **0 moved at all**, and the
two snapshots byte-identical — not a value, not a refusal, not a provenance
sentence.

Proved by breaking, seven ways: the amount never leaving the forecast operating
base, which is the state before this job (**6 faults**); nothing charged below
the line for other income (**1**); nothing charged below the line for finance
cost (**1**); the debt move never reaching the total (**2**); the borrowing rate
re-measured on the balance the reader settled rather than on the filing's own
(**2**, and it moves it a long way — 6.28% to 5.01% one way and to 17.21% the
other); the screen's tie forgetting what was moved below the line (**16**); and
the EBITDA bridge dropping the third kind of adjustment (**8**).

### The bridge screen shows what the bridge computed (in `npm run verify`)

Build step 5 job C5. Three things the screen can get wrong without the
arithmetic changing at all. **The parts it prints do not add up to the total it
prints** — and the check sums the ROUNDED parts the table shows, because the
unrounded ones always sum to the total (that is what Shapley is) and summing
those would prove nothing about the screen. Only largest-remainder rounding
makes the printed figures tie, which is why removing it is the plan's own
break. **It says "caused by"** (rule 22), which this arithmetic cannot support:
the same number arises whether the reader changed the discount rate because the
price moved or in spite of it. **It divides by a total of about nothing**
(rule 19), asked of `bridge.ts` rather than reimplemented, so the screen and the
engine cannot disagree about what `n.m.` means.

It also asserts the method line is on the screen rather than in a tooltip
(rule 23), the reconciliation line is present (rule 17), and no colour carries
sign — a reader should not need to see green and red to read a waterfall.

Proved by breaking, five ways: plain rounding instead of largest remainder (3
faults, including three equal thirds summing to 0.99 against a total of 1);
"caused by" (2); the method line dropped (1); the near-zero guard ignored (1);
and sign carried by colour (2).

### The base-rate table adds up (`npm run verify:baserates`)

Build step 5 job D2. A base rate is a count with a denominator, and both are
easy to get wrong in ways that look right: a threshold counted with `>` instead
of `>=`, a CAGR taken from the wrong pair of years, a band that quietly holds
everything. None of those crashes.

Six identities, recomputed rather than read back. **X ≤ N at every threshold,
and the counts fall as the threshold rises** — which catches a comparison
written backwards. **The bands divide the sample**: one band holding over 90%
of the windows is a fault, because that is what a unit error looks like from
the outside. **Every exclusion is reported**, with a fault if NOTHING was
excluded for a missing year, since the proof that a hole was never filled is
that the windows it would have made are counted. **The real median sits at or
below the nominal one on the same windows.** **The CPI series is unbroken.**
And **four worked CAGRs reproduce**, including doubling over five years at
14.87%.

Two of those arms were written because the check failed on its first run and
was right to. The bands were in millions while the archive reports DOLLARS, so
32,526 of 33,406 three-year windows landed in "$50bn and above" and "under
$100m" held only shell companies with revenue under a hundred dollars — whose
median three-year growth came out at 625% a year. And the real-versus-nominal
arm was comparing two different samples, because the real series covers fewer
windows (CPI must reach both ends); the builder now records the nominal median
over the same windows so the comparison is like for like.

Proved by breaking, the plan's two ways: treating a missing year as zero
revenue, and leaving a non-USD filer in.

### The bridge between real saved versions (`npm run verify:bridge`)

Build step 5 job C6. Jobs C1 to C3 are checked on worked examples where the
drivers are written out and the answer is known; that proves the arithmetic and
says nothing about 180 real companies whose filings actually moved.

**So the two versions are real.** The capture archive keeps every fetch, so the
OLDEST capture and the CURRENT payload are the same model before and after new
filings arrived — the pair rule 18 exists for. Nothing is simulated.

It asserts, on every company that produces a bridge: the parts sum exactly,
unrounded AND rounded; no NaN in a part, a total or either end; every part is
one of that pair's own drivers and appears once; and every driver says what it
moved from and to. Then one identity over the whole run — **bridged + refused =
pairs found** — because a pair that quietly leaves the sample takes its failure
with it.

That identity earned its place twice on its first run. It found two pairs
escaping through a `catch` that counted nothing, and it is what makes the plan's
break visible at all: corrupting a payload's statements moves a company from
bridged to refused-with-a-reason (36 to 35, 57 to 58, the cost-of-sales reason
8 to 9) rather than deleting it from the sample. With the counting removed, the
identity reports 55 unaccounted for.

Measured: 93 companies whose filings changed, 36 bridging, "New filings" the
largest driver on 31 of them, largest single part 336.88 a share at MercadoLibre,
and the worst gap between the parts and the change they explain 9.95e-14.

### No workbook writer in the first script (`npm run verify:landing`)

The bundle half of the landing check gained an arm with `KI-40`: every script
`index.html` loads or preloads before the first paint is read, and a named
library found in one is a fault — `exceljs` and `JSZip` by name, not a size
ceiling, because a size ceiling says something is wrong and never says what.

It exists because the libraries got there by accident and nothing could see
them: `heads.ts` wanted a row number, the row map lived in `excelExport.ts`,
and that file imports ExcelJS at its top. The map is its own module now and the
entry chunk fell from 1,695KB to 677KB raw. Proved by breaking: with the import
put back, the arm names the chunk and both libraries, twice.

### Every way of choosing a company opens the company (`npm run verify:open`)

Four ways in — the ⌘K palette, the search screen, the menu and the directory
grid — driven with AAPL at 1440 and 390, each asserted to land on
`/company/AAPL/overview` with Overview selected.

They disagreed. A company already in hand (the curated Apple file, or one
fetched earlier in the session) went straight to the qualitative questions: no
address, no chart, no profile, and ten judgements asked of a reader who had not
yet seen the company. A company that had to be fetched went to the overview. So
where a reader landed depended on whether the model happened to be in memory,
which is not a distinction anyone can see. AAPL is the ticker on purpose — it
is the file that took the wrong branch, and a check written on a fetched ticker
would have passed throughout.

Proved by breaking: with the old behaviour restored, all eight land on the
questions and the check names each one.

**Four of its own arms were wrong before the app was.** The `**/api/**`
catch-all was registered after `**/api/search*`, and Playwright matches the LAST
route — so the palette answered "No company matches AAPL" while the app was
fine. The desktop header has no Menu button, so a phone-shaped driver reported
it broken. The directory shelf sits below the fold. And the phone sheet opens
with its sections CLOSED, so the row did not exist until Companies was tapped.
Each was a check failing to do what a reader does, not a site failing to work.

### The landing page survives the width changing (`npm run verify:phone`)

Three journeys — loaded wide then narrowed, loaded narrow then widened, and
turned over twice — each asserting the page still has its words, plus the hero
reading `poster` at phone width so a page that survived by never taking the
constrained branch could not pass quietly.

It exists because `KI-42` hid for days inside `verify:dashboard`, surfacing as a
timeout in a different place on every run. The cause was a Rules of Hooks
violation on the landing page: `useConstrained() !== null || useReducedMotion()`
calls the second hook only when the first returns null, so the hook COUNT
changed with the viewport and React's internal list desynchronised. It needs the
TRANSITION between widths, which no single-width check performs. Seconds to run,
against ten minutes of browser work that found it by accident; proved by
breaking, 7 faults with the conditional hook put back, including React's own
"Rendered more hooks than during the previous render."

### Search ranking, against the real company list (`npm run verify:search`)

The cloud run checked the palette's ranking on fixtures. Five arms over the 178
real listings instead, because the collisions are the point: **every ticker in
the set ranks its own listing first**; **every full company name finds its own
company**, and where another listing beats it, that listing must be at the SAME
tier carrying the SAME folded name — another listing of the same company, which
29 of them are; **accents and ampersands fold**, measured on the 6 and 8 real
names that carry them; **a recent open breaks a tie and never promotes a listing
that does not match**; and **no keystroke blocks the main thread**, typed one
character at a time through six real queries.

It found `KI-41` on its first run: 166 faults, because the query was folded but
not stripped of legal suffixes while the listing was, so a reader who typed a
company's WHOLE name found nothing. Proved by breaking: with the fix reverted,
329 faults.

### The price chart, over the real price series (`npm run verify:chart`)

Four arms over all 178 daily series, the three the run log asks for plus the
axis. **Gaps**: every gap at least the three missing weekdays the holiday
allowance permits, the hatched band exactly where four or more are missing,
every close in exactly one segment and no segment bridging a gap. **The log
scale**: offered on 10Y and MAX exactly where the series moves more than
twentyfold, recomputed here, and never on a shorter range. **Splits**, asked of
the source's own `quote.splits` list rather than inferred from the shape of the
line — an unadjusted series falls BY the ratio on the split day. **And the y
axis** contains its series with every tick inside the domain.

Two of its own arms had to be corrected before it could say anything: the range
key is `MAX` and not `Max`, which made 22 false faults; and the split test is
meaningless where the ratio is near 1, because the tolerance band then contains
no move at all — it called Canadian Natural's 1.021-for-1 and Itaú's 1.03-for-1
unadjusted on a series that had RISEN. Those events are now counted as
untestable and reported.

Measured: 194 gaps, 41 hatched, the longest 8 missing weekdays at Taiwan
Semiconductor — Lunar New Year, which is the exchange-calendar constraint in
`DATA_CONSTRAINTS.md` showing up exactly where it was predicted to.

### The asset row says which measures are in it

Four arms over every company with an asset approach, with the measures inside
the range worked out in the check from the approach's own output rather than
read back off the label. **The label lists exactly those measures** — and
nothing else, which is the half a reader cannot detect, compared against the
label's printed list rather than the whole string because `book` is a substring
of `tangible book`. **A point only where one measure survives**, because the
median of several measures is a cross-measure average. **The suitability
sentence is in the row** where the approach is not informative, matched against
the approach's own `suitability` so the row cannot drift from the reason. **And
the band is still the measures' own spread.**

Proved by breaking, four ways: the median point put back (1 fault), the label
back to `Asset — what it owns` (305), a label naming every measure rather than
the surviving ones (291), and the suitability sentence back to the nine-word
aside (81).

### Every approach is shown or says why not

Rules 6 to 8 of `docs/VALUATION_SIDE_BY_SIDE_SPEC.md`, five arms. **Shown +
refused = attempted**, with `shown` counted from the bands the chart would
draw rather than from the block's own claim, and every variant asserted to have
either a row or a reason — an approach with neither has vanished, which is the
state this job fixed. **The reason is a sentence**, at least twenty characters
of the engine's own words. **The overlap sentence appears exactly when it is
true**: the spans are recomputed in the check, one per approach with the income
approach's bands unioned, and the sentence must be absent where two ranges
intersect AND where fewer than two exist. **The caption is the fixed wording.**
**And no banned word appears in any row string**, through `bannedWordsInCopy`,
which applies D4's allow-list by removing the fixed phrases `exit multiple` and
`exit-multiple` before the scan — so a bare `exit` still fails. That arm found
the income approach's own label reading `EV / EBITDA exit`.

Proved by breaking, six ways: a refused approach hidden rather than given a row;
the sentence printed whenever two ranges exist, overlapping or not; the caption
reworded; the income refusal's reason thrown away; the allow-list widened to
excuse the bare word, which D4 explicitly refused; and the banned word put back
in the label.

### The market range is a flex of what the peers pay

Six arms. **A hand-worked peer set**: seven peers at 9, 10, 12, 14, 16, 20 and
24 times EBITDA, whose 25th percentile is 11 and whose 75th is 18, applied to a
subject with 1,000 of EBITDA, 2,000 of net debt and 100 shares — 90.00 to 160.00
a share, worked out on paper before the code runs. **Three peers fall back to min
and max and the row says so**, because 10, 12 and 24 interpolated would report 11
to 18 and hide the 24. **A hand-picked peer set moves the range**, which is why
this is computed on the reader's selection rather than on the server. **The
identities on every company in the set**, with each company's own trailing
figures as the subject and its sector as the peer group: low ≤ point ≤ high, and
every bound recomputed in the check from the peers' own multiples and the
company's own figure — the percentile written out longhand (the rank, the two
neighbours, the weight between them) rather than by calling the function under
test. **The band is the union of the multiples' own bands**, recomputed from the
rows: asserting only that the band contains its points would have passed with
the flex gone, because under the old rule the band WAS the points. **And the
football field carries the sentence**, because the builder can name every
multiple while the summary prints "3 peer multiples on reported figures" and the
width looks like it came from nowhere.

Proved by breaking, five ways: the mean instead of the percentile; the min-max
fallback removed; the bound struck on the wrong figure; the band back to the
spread of the three point values; and the sentence dropped on the handover to the
summary. The fourth and fifth each found an arm that could not fail, and both
arms were written because of it.

### Every company's top line is the total revenue it reports

Four arms. **Every SEC filer settles a top line and records how**, with a basis
long enough to be a reason — and since this fix that is every SEC filer, not
only a financial one, which is why `KI-32`'s arm was widened rather than
weakened. **The tag chosen is the first one that MEANS total revenue** and
reaches the filer's latest reported year, recomputed in the check against the
order the fetcher exports (`TOTAL_REVENUE_FIRST`) rather than read back off the
payload. Not "the largest figure": that rule was written first and disproved by
Mastercard, which tags its gross revenue under the contract tag and its net
revenue — its real top line — under `Revenues`. A financial company is settled
by `KI-32`'s own list instead, where the answer is the smaller
`RevenuesNetOfInterestExpense`; both rules pick the line on the face of the
income statement. **What the old order of preference would have shown**, company
by company and as a percentage short of the total, which is the measurement this
fix exists for. And **the figures shown are that tag's**: the latest year's
revenue on the statements must be the figure the chosen tag reports, and the
concept cited beside it must be that tag.

Proved by breaking, four ways: the old rule put back, so the first tag in the
extraction's own list wins again; the order reversed, so revenue from contracts
with customers outranks the filing's own total-revenue line; a payload whose
definition names a tag it did not choose; and a definition with no basis for its
choice. The two fetcher breaks are asked
directly by a driver that writes nothing — no payload and no capture — because a
capture built by a deliberately broken fetcher would be kept for ever by the rule
that exists to keep every fetch.

### The addendum's data errors: currency words, bases, units, limits

Six of the seven in `npm run verify`, the seventh in the browser because a bar's
height is a rendered fact. **The currency word comes from the company** on all 16
currencies the set reports in, with no component writing its own — scanned with
comments stripped properly, since the first version of this check reported its
own explanation of the fix as the fault, and with ONE named exemption (the
screener naming what HSBC actually reports in), asserted to still match a line so
it cannot outlive the sentence it was granted for. **Net debt to EBITDA is one
signed multiple** on all 174 records and on seven written-out values, including
the two that used to carry words. **No tile is labelled LTM** when it is a fiscal
year. **A forecast cell with no figure reads `n/a`**, asserted on the condition
and not only on the attribute, because a branch left in the file with its test
replaced by `false` still carries every word of it. **A head shows its own
total.** And **a reverse-DCF limit is not a solved value**: 212 figures are solved
inside a recorded range, and the limit itself is DRIVEN by raising the price until
the implied rate meets the ceiling, since no price on disk reaches one (8.38%
against a ceiling of 8.40%).

In `dashboard.mts`: every drawn bar height against its own value, after the
draw-in has finished — worst 0.01% across five bars, each labelled with its
figure, with a left axis in money and a right axis in per cent. **This arm found
the defect a second time inside the fix for it**: a bar laid out as a flex child
is shrunk to make room for the figure above it, and only the tallest bar is
shrunk, so the chart was 13.2% out until both were taken out of the flow.

Proved by breaking, six ways: the decimals mixed again (**20 faults**); a tile
labelled LTM (**2**); a forecast cell back to an em dash (**1**); the head total
drawn only where more than one line contributes (**1**); a limit printed as a
solved value (**1**); and the currency word hard-coded again (**1**).

### Five ratios, and no score

Three arms. **Every record carries the five**, each reconciled against the
filing divided — recomputed in the check, not read back — with a formula, and
with a reason wherever there is no figure: 722 figures and 148 absences across
174 records. **The score, its radar and its badge are gone from the source**, in
three parts, because a removal is only a removal if it cannot grow back: the
calculator file, the five mislabelled axis names, the `{n}/100` and the words it
printed, scanned over 99 source files with comments stripped so an explanation of
the removal is allowed and a line of code is not. **And the ratios print their
formula and no reading of it**, scanned on what reaches the screen rather than on
the module's text, since its own header quotes those words as the thing it
removed — driven on a filing that reports every figure and on one that reports
none.

Proved by breaking, five ways: a score put back on each ratio (**174 faults**);
a threshold word back in a ratio's own words (**1**); a ratio the filing cannot
support drawn as nought (**35**); a mislabelled radar axis back in the component
(**1**); and the calculator itself back on disk (**2**).

### No displayed ratio falls back to nought

`roePct`, `roaPct` and `opMarginPct` used `?? 0`, so a ratio the filing cannot
support printed `0.0%` — a claim the company reported nil. **The check does not
look for zeroes**, because a company can genuinely have an operating margin of
nought and that figure must still print: it rebuilds each ratio from the model's
own series and requires the record to hold a figure exactly where the inputs are
there and null exactly where they are not, with a reason recorded for every
absence. 522 ratios across 174 records, 2 of them a genuine nought that prints.
A scan over the two files holds the `?? 0` itself out of the three lines.

**The absent case is driven, because no company on disk reaches it.** The
fallback was latent on this set — the engine plugs the balance sheet from the
filed totals, so a payload with its equity or total assets removed still has
both. Removing REVENUE does it: the operating margin then has nothing to be a
margin of.

Proved by breaking, four ways: the fallback put back on the operating margin,
which is the defect itself (**2 faults**, and only the driven case catches it);
put back on the return on equity, caught by the scan (**1**); the reason for an
absent ratio dropped, leaving the reader an em dash and nothing else (**1**);
and a ratio read off the wrong year (**161**).

### Every sensitivity cell is computed at the inputs it prints

Five arms. **Every cell, recomputed from the axis it prints** — rebuilt in the
check from the series the model publishes (the unlevered cash flows, the
discount factors, the normalised flow, net debt, the other claims and the share
count) at the WACC and growth the axes name, so a cell computed at a clamped
input would not match: 1,525 cells across 61 companies, worst 0.00e+0. **The row
through the base cell is the range on the page**, which is G2's own measurement
($111 against $112.90 on a screenshot) held to zero on 60 companies. **The
screen reads that grid and draws no other**, asserted on the component rather
than the engine, because the defect was a second grid. **And the two cases no
company on disk reaches are driven rather than assumed**: the pairs with no
answer, eight of them with the answers written out by hand; and the clamp's own
case, a company set to 1.0% terminal growth, where the 0.0% and 0.5% columns
were one computation under two labels. Every company in the set discounts above
4% with terminal growth above 1.5%, so without those two the arms above pass
whether the clamp is there or not.

Proved by breaking, five ways: the clamp put back inside the computation while
the axis prints the true figure, which is the defect itself (**1 fault**, and
only the constructed low-growth case catches it); the axis printing a step the
cell was not computed at (**1,220**); the screen drawing its own grid again
(**2**); a pair with no answer treated as one (**2**); and the screen parting
company with the shared admissibility rule (**1**).

### One price per valuation

Four arms, over every payload. **The summary says which price it was struck
at**; **every premium reconciles with that one price**, recomputed here as
`(price − value) ÷ value` from the price and the value the summary itself
publishes rather than read back from the function under test; **the price is
what moves it**, so a premium that does not change when the price does is a
premium that is not measured against it; and **nothing in the component takes
the live quote into a valuation** — the quote's price may be read only inside
the newer-quote declaration, counted rather than eyeballed, because the defect
was never in the arithmetic but in which price was handed to it. Its change on
the day and its 52-week range are the market's own figures and stay live.

60 companies price a premium; a day's move changes it on 57 and by more than a
point on 40, worst Reliance 204% → 243.6%.

Proved by breaking, five ways: the premium's sign flipped (**120 faults**); the
perpetuity premium measured against the exit value, which is the shape of a
fallback from one method into another's cell (**60**); the summary reporting a
price 1% from the one it was struck at (**174**); the live quote put back into
the valuation, which is the defect itself (**1**); and the struck price
re-priced on the quote's arrival rather than on the reader's ask (**2**).

### Every column adds up, from revenue to operating income

The statement printed revenue, cost of sales, gross profit, research, selling
costs and operating income, and on 1,267 of its 2,025 columns those figures did
not add up to each other — the difference being an impairment, a restructuring
charge or a gain on a disposal that the template has no row for. `Other
operating items` is that row, and this is what holds it.

**What makes it a check rather than a restatement of its own formula** is which
figure the bridge has to close on. Operating income is the company's own filed
line, read from its own XBRL concept, and nothing in the bridge touches it, so
the column adding up is a tie against the filing. A sign error, a dropped input
or a row quietly gone absent breaks it on every company at once.

Four arms: gross profit is revenue less cost of sales in every column; the
bridge closes on filed operating income in every column of every company,
annual and quarterly, trailing twelve months included (worst gap in 2,025
columns: **4.08e-15**); the row is THERE wherever a bridge can be struck, since
a row that went absent would pass the second arm by having nothing to check; and
it is nil where the named lines account for everything, so the 240 nil columns
and the 1,267 bridged ones are counted rather than assumed. A frequency the
company does not file is not a column — 13 of the 178 file no quarterly income
statement and are told so on the screen, which is a different answer from a grid
that does not add up.

In `dashboard.mts`, in a real browser: the printed figures, read off the screen
with the screen's own minus sign and thousands commas, add up to the printed
operating income — the arithmetic a reader can do, which is the thing that did
not work. The fixture's own statement needs no bridge, so the row must read nil
there rather than a dash, and the cell's evidence must say **Derived** and show
the formula instead of a concept it has not got.

The trailing-twelve-month arm of the margin check re-adds every trailing money
figure to the four quarters it names, and this row is **not additive**: a row
defined against the figures its own column shows cannot also be the sum of its
neighbours. One trailing figure in the set differs from its quarters (TCS.NS, by
98,610), and the arm accounts for the difference to the penny — the lines the
trailing column cannot name, because one quarter reports them and the year
therefore cannot — rather than tolerating it or skipping the row.

**And the count it keeps**: 8 columns in 4 companies carry named costs that
exceed revenue beside an operating profit. That is not impossible arithmetic — a
gain inside operating income does it, and Boeing's FY2025 business sale is 10.8%
of its revenue — but a top line short of the filing's own total does it too, and
that is `KI-39`, which this row is what found.

Proved by breaking, five ways: the sign of the bridge flipped, so a charge reads
as income (**1,267 faults**); selling costs dropped out of the formula
(**1,417**); the row taken out of the template, which is the state before this
job (**271** — two per company, annual and quarterly, rather than one per column,
because a statement with no bridge row at all is one fault about the statement);
the optional inputs made required, so a column that reports no research line
stops adding up instead of carrying that amount in the bridge (**41**, every one
a trailing-twelve-month column, which is where the absent-input rule lives); and
the row's state written as reported rather than derived, which is this site's
arithmetic dressed as the company's own figure (**1,395**).

### A quarterly figure comes from the statement it was reported in

Three arms, because the obvious one cannot fail on its own. Once the data layer
stops reading a proxy statement there is no proxy-sourced figure left on disk,
so a check that only looked at the payloads would pass whether the filter were
there or not — the trap `CLAUDE.md` lists five of.

**The filter itself** is handed the shape of facts a proxy produces: a quarter in
its own 10-Q and tagged again in a proxy filed two years later with a different
figure; a half year only in the proxy; nine months only in an 8-K; a year filed
in a 10-K and restated in a 10-K/A; and a fact whose form the SEC left blank. The
period, the figure and the document each one has to come from are written out by
hand rather than read back from the function under test, and anything else the
filter lets through is a fault rather than a tolerance.

**The invariant over the set**: every quarterly figure of every payload is cited
to a 10-K, a 10-Q or an amendment, that document is in the payload's own
dictionary, and it was filed on or after the period it reports — a statement
cannot be filed before the period it covers. 37,239 figures, 31,206 from 10-Qs,
6,015 from 10-Ks and 18 from 10-Q/As.

**What the rule actually changed, from the capture archive.** Every fetch is
kept, so the payloads built before this fix are still on disk and the comparison
is against real data rather than a fixture: 126 figures across 34 companies now
cite the statement that reports them instead of a `DEF 14A`, an `8-K` or a
`DEF 14C`, 15 of them changing value with it, and none lost. If the archive holds
captures from before the fix and NOT ONE figure moved, the rule changed nothing
and the arm above is vacuous, which is itself the fault.

Proved by breaking, five ways: the form filter taken out, which is the state
before this job (**8 faults** — the proxy's figure in place of the 10-Q's, the
proxy-only half year, the 8-K-only nine months and the fact with no form);
the filter narrowed to reject an amendment (**2** — the 10-K/A's restatement
lost); the 126 citations put back on disk exactly as the capture before the fix
holds them (**127** — 126 figures cited to a document that is not a statement,
and the archive arm's own guard reporting that nothing moved); one figure cited
to a filing the payload does not hold (**1**); and one document dated before the
period it is given as the source of (**27**, that one filing being behind 27
figures). The two payload breaks copy the file to the scratchpad first and
restore it afterwards, and nothing is refetched: a capture built from a payload
broken on purpose would be kept for ever by the rule that keeps every fetch.

### The reporting currency is the main statements' own

Until 2026-11-03 it was read off every monetary tag the facts carried, so one
stray unit left it unestablished and refused the company. A US filer with a euro
bond tags that bond in euros; a Canadian subsidiary's balances are tagged in
Canadian dollars. Those are facts about the bond and the subsidiary, not the
currency the statements are presented in. **Worse than the refusal**: the unit a
figure was read in was whichever currency came first in the XBRL JSON, so where a
stray unit came first the figure itself was read in it and divided into millions
as though it were the reporting currency.

It is now the currency of the **main statement totals** — revenue, total assets
and net income — and every other figure is read in that currency and in no other.

Five rules, applied by one function so that the fault put back on purpose is held
to exactly the same ones. **One currency, and every figure taken in it**: the set
of units a figure was actually taken in must be exactly the reporting currency,
so a figure read in a second currency would show up as a second entry. **A stray
currency in the filing changes nothing** — and the set must contain companies
that exercise that, or the rule ships untested and this check cannot fail;
3 of the 85 SEC filers do, including Enbridge in Canadian dollars beside euros and US dollars, PepsiCo in US dollars beside Canadian dollars and euros, and Welltower in US dollars beside Canadian dollars. **The three the brief
named, against their own filings**: Enbridge presents in Canadian dollars,
PepsiCo and Welltower in US dollars, written in the check from the filings so the
expected answer does not come from the code that produces it. **A refusal names
the disagreement**, line by line and year by year. And **nothing falls back to
dollars**: what the payload shows must be the currency that was established, not
a default standing in for one.

85 of 85 SEC filers settle a currency this way and 0 have main totals
that genuinely disagree. **One company regains a valuation: PepsiCo at 103.47 a share.** All three regain a cost of equity, and Enbridge and Welltower are then refused by refusals they had never reached — no cost of sales, and no filed operating income.

Proved by breaking, five ways. The fetcher twice, asked directly and writing nothing — because a capture built by a deliberately broken fetcher would be kept for ever by the rule that keeps every fetch: the old rule put back, and all three lose their currency again; and `longTermDebt` added to the main totals, which takes Enbridge's currency away because its FY2023 long-term debt is tagged in euros, a euro bond doing exactly what this rule exists to ignore. Then the check three times, by mutating a payload on disk: a payload whose figures were taken in two currencies; one claiming a currency its own filing does not present in; and one that settled its currency on revenue alone. And the check carries the old rule's own output as a constructed case, because with nothing on disk left to find, the arms about a refusal and about falling back to dollars would otherwise ship untested.

### The screener: the universe, the filters and what they set aside

Ten rules of `docs/SCREENER_SPEC.md` are rules about data, so they are checked
over the whole table rather than over one screen of it. 178 companies, 16
metrics, 2,848 figures.

Every column publishes a formula of at least three words, a source and the
period each of its figures covers (rules 2 and 3). **A filter nothing can
fail matches exactly the companies that have the figure**, and every company
that has not got it is set aside and counted, with matched plus rejected plus
excluded equal to the universe on every one of the sixteen (rule 4). The 36
companies on the bank template answer `n.m.` with a reason on all eight
metrics rule 5 names, **and the companies outside it are still asked** — a
rule that marked everything not meaningful would pass the first half and
empty the screener. No banned word appears in any label, formula, source,
operator, column set, absence reason or listing note, nor in the screen’s own
prose (rule 12). **The count equals the rows on 240 screens** (rule 16). A
screen survives its own web address unchanged, ratios and all (rule 22). The
text view and the chips are one set of filters, and nonsense is refused
rather than guessed at (rule 9). A reader’s own formula is arithmetic and
nothing else: seven attempts to make it more than that — `process.exit(1)`,
`globalThis`, `pe.constructor`, a `fetch` — are refused with a reason (rule
8). Nothing sorts by a composite score because there is none, and a figure
that is not a figure sorts last whichever way the column runs (rule 13).

In `dashboard.mts`, against a table written in the check so the screen’s
output can be predicted exactly: the count on the screen equals the rows on
the screen and the data layer’s own answer; a company with no figure for a
filtered metric is set aside and **named in a sentence that opens with the
number**; a bank’s cell reads `n.m.` and says why when asked while an
ordinary company in the same column still shows a figure; the Price /
earnings header publishes its formula and source on **keyboard** focus; and a
filter added by hand lands in the web address, with the address alone
rebuilding the screen.

Proved by breaking, four ways: a missing figure made to fail a filter quietly
(13 faults — 57 companies dropped on EV/EBITDA alone without being counted);
the not-meaningful rule removed so banks are asked what banks cannot answer
(430, and the table’s `n.m.` count falls from 288 to 0); a banned word put in
a column label; and the match count knocked off by one (513 between them, and
both reported in the browser as well).

### Every rate names its publisher, and every publisher its terms

Canada and Denmark were added because their own central banks publish the
yield and permit its reuse; Switzerland was not, although the Swiss National
Bank publishes the same figure, because its terms do not allow commercial
reuse without written permission. The only thing that keeps that distinction
honest is that every source carries its terms beside its link.

So: every source and every fallback must have a name, a publisher, a
statement of terms that is a statement of something, a link those terms can
be read back at, and a stated publication frequency; every rate on disk must
come from a publisher this code declares and carry its terms; and **a source
for the Swiss franc fails the check**, so it cannot be added without the
decision being revisited rather than forgotten.

The terms rule is written as "four words or more" because that is what it
takes to say anything, and it earned its place immediately: the Riksbank’s
terms read "Riksbank open data", three words asserting a licence nobody had
seen. The Riksbank publishes none, and the field now says so.

Proved by breaking: the terms removed from one source, and a source added
for the Swiss franc.

### The risk-free rate: one fetch per currency, three tries, a fallback behind

A single request that did not answer used to take a company’s whole valuation
away (`KI-34`). Five things are checked, every one by standing in for the
publisher rather than waiting for it to have a bad day.

**One fetch per currency, and each company its own window**: four companies
in one currency fetch the series once between them, and two of them three
months apart on a rising curve still get different rates — which is what
makes sharing the series right and sharing the rate wrong. **Three attempts**:
a publisher that drops two requests and answers the third still produces a
rate, and the retry counter proves the retry is what saved it. **A refusal is
not retried**: a 403 is asked once per publisher and respected. **The primary
blocked outright**: with the US Treasury answering 503 the rate is 4.4000%
from *FRED, republishing US Treasury*, and the answer says why it was used.
**A blank cell is not a yield of nought**: a series whose holidays are empty
cells still averages 4.4000% rather than reading them as 0%, which cost 19.7
basis points before this.

### A share count is never a subtraction

Rule 4 earns most of the quarterly figures here by taking one cumulative
figure away from another, which is right for a flow and wrong for an average
(`KI-33`). 159 quarterly share counts across 68 companies were at or below
zero, Amphenol’s quarter to 2025-12-31 reporting −1,270,100,000 shares.

Checked over every payload: no share count is derived, none carries the two
filings a difference would need, and none is a number of shares no company
could have. Then the assertion that keeps the fix from being a ban on all
arithmetic — **the flows are still derived**, and a run where fewer than a
hundred quarterly revenues come from a subtraction has reached past the
averages into the figures rule 4 exists for.

And one **constructed** case, because a fixed payload cannot show the fault:
nine months of Amphenol’s own quarterly counts subtracted from its annual one
must still give a negative number, which is the figure this removed.

Proved by breaking: the non-additive list emptied, which put the subtraction
back — 32 faults across five companies, Apple reporting −46,716,000 shares.

### Every ticker in the set has answered at least once

`TATAMOTORS.NS` sat in the sweep set for eleven days returning an error on
every attempt, and the only thing that said so was one clause at the end of a
fetch run — *1 carrying a fetch error* — which is indistinguishable from a
source having a bad afternoon. It was not a bad afternoon: Tata Motors had
demerged and the exchange had retired the symbol.

A transient failure and a dead ticker look identical in one run and quite
different across the archive, so the archive is what this reads. A ticker
that has answered before and is failing now is the source’s business; a
ticker that has **never** answered, across every capture ever taken of it, is
ours. Payloads belonging to no list are counted and named too, since they are
measured over while belonging to nothing.

Proved by breaking: the retired symbol put back into the set with its last
error payload, which the check reports as *never once returned statements,
across 8 captures*.

### The top line of a financial company, and the age of any figures

Which fiscal years a company has is anchored on revenue, so the tag that is
read decides which years exist. Morgan Stanley and Wells Fargo moved off
`Revenues` and their models were built from the years that still carried it —
FY2014 and FY2019 (`KI-32`).

In `scenarios.mts`: the eighteen-month threshold on six **constructed dates**
asked on a fixed day, because a threshold tested against the clock is a test
that changes its own answer over time — and both sides of the line, including
that a set eighteen months old is current where one nineteen months old is
not. Then over every payload: each SEC-sourced financial company reads its
top line from a named tag, one tag for the whole series, every year the model
carries is a year that tag reports, the tag reaches the latest year any
candidate reaches, no candidate earlier in the order was passed over, and no
financial company is modelled on a contract-revenue line while it also files
a total. A company that is not an SEC-sourced financial carries no financial
revenue definition at all.

In `dashboard.mts`: the warning on the screen, on a **constructed** company
whose statements stop twelve years back — constructed because the fix means
no payload on disk is stale any more. Checked on two tabs of the company
page, to show the band belongs to the company and not to one screen of it;
on the figures screen, which is a screen of its own; and **absent** on a
company that is up to date, which is the assertion that makes the other two
worth having.

### A share count filed before a split

The count comes from a filing and the price comes from today, so a split
between the two stops them belonging to each other and nothing in the figures
shows it (`KI-31`). Amphenol split 2 for 1 on 2026-09-03 and CrowdStrike 4
for 1 on 2026-07-02, both after their last annual report.

Checked over every payload: every split event carries a date, a ratio that is
its own numerator over its denominator, and words for it; **no company
anywhere in the set has a split dated after the figures it is built on
without a record of what was decided about it**; where it was applied the
factor is the product of the events named, the statements carry the adjusted
count rather than only the record, each year moved by the splits that fall
after the day that year was filed, every reported quarter now sits near the
adjusted annual count, and the result agrees within a fifth with the
independent count that settled it; and where it was declined there is a
reason and nothing moved.

Two of the cases are **constructed**, because a fixed payload cannot show
either fault. Amphenol with its adjustment undone is the state the set was in
until 2026-11-01, and the cover-page comparison has to report it; AstraZeneca
with its ADR ratio change forced through has to produce a count its own
source contradicts, because that guard is the whole reason the adjustment is
safe to make anywhere.

Proved by breaking, four ways: the adjustment removed (3 faults, two of them
the invariant above); the reconciliation guard removed so every event applies
blindly (6 — AstraZeneca halved to 781,000,000 against 1,550,905,742
reported, HDFC Bank doubled to 10,212,578,808 against 5,144,097,830); one
factor used for every year instead of each figure’s own filing date (1 —
Amphenol’s FY2021 needs four, having been filed before two of them); and the
quarters left alone (23).

### A share count is a count

An XBRL fact in the `shares` unit is meant to be an absolute count, and all but
a handful of registrants file one. McDonald's tags **716.4** — the figure as its
statements print it, in millions — and the derivation divided it by a million
again, so its market capitalisation came out as 0.18 against borrowings of
43,848: an equity weight of 0.0004% and a WACC that was the cost of debt alone
(`KI-30`). The filing settles its own scale, because the cover page's shares
outstanding is an absolute count from every registrant.

Checked over every payload: the scale is a power of a thousand and carries the
cover count and date it was settled against, the correction is applied to the
statements and not merely recorded, the corrected count agrees with the cover
page within a fifth or says why not, **no company weighs equity at under a tenth
of a per cent**, and on every company the market capitalisation the weights are
struck on is the price times the share count the card shows.

The last one is **constructed**, because a fixed payload cannot show the fault:
McDonald's share counts are put back into the scale its filing tags them in, and
the check that catches a share count in the wrong unit has to report it.

### The cost of debt: a rating, not a history

Measured over every payload on disk. Until 2026-10-31 the engine discounted at
what a company HAD been paying — interest over average borrowings — and **59 of
137 came out borrowing below their own government's ten-year yield** (`KI-29`).
The rate is now the risk-free rate plus a default spread for a synthetic rating
read off interest coverage, so five things are checked:

1. **The table tiles the line.** Both of Damodaran's ladders are read at the
   bottom and the top of each of their fifteen bands, because a lookup that is
   off by one band is invisible in the answer. The two must also differ: 2.5x is
   Baa2/BBB for an ordinary company and Aa2/AA for a financial one, or the
   second table is decoration.
2. **The rate is the sum of its two parts**, to the twelfth decimal place, and
   the spread is the one the table publishes for that company's own coverage
   ratio. Proved by taking the spread away (589 faults) and by reading financial
   firms off the ordinary ladder (52 faults).
3. **Nobody borrows below their own government**, which is the symptom the
   defect was measured by. Proved by putting the effective rate back as the cost
   of debt: 476 faults, naming the companies.
4. **The effective rate is shown and never used** (rule 18): it is still
   computed, it still drives the forecast interest charge, and the rate the WACC
   is struck on must never equal it.
5. **A cost of capital with a hole in it refuses the valuation.** A company that
   cannot be rated has no cost of debt, and if it borrows it has no WACC — and a
   null WACC must refuse rather than discount at `(1 + null)`, which is 1. No
   payload on disk both borrows and fails to be rated, so this one is
   **constructed**: a company that values normally, with its risk-free rate taken
   away. Proved by removing the refusal: Sony answers −7,418.65 a share.

### The scenarios

| | Scenario |
|---|---|
| A | Circularity switch off (the default) |
| B | Circularity switch on |
| C | Switch off, 4% return on cash |
| D | Switch on, 4% return on cash |
| G | Switch off, PIK 3% every forecast year, cash 4% |
| H | Switch on, PIK 3% every forecast year, cash 4% |
| I | Switch off, PIK 3% plus a buyback stress |
| J | Switch on, PIK 3% plus a buyback stress |
| K | Depreciation raised 20 points of capex |
| L | Stock compensation raised 2 points of revenue |

### Which companies

By default the **curated Apple model** (`src/data/AAPL.js`) — the hand-built
workbook the engine was first verified against, and the only model with
authored rather than fetched inputs. It needs no payloads, so the suite runs
on a fresh checkout with no network.

Any fetched company can be substituted, which is worth doing for one with real
debt, leases or foreign currency:

```
CO=AMZN npm run verify
CO=BP.L npm run verify
```

`npm run verify:workbook` covers curated Apple **and every fetched company
with a DCF value** (63 of the 176 on the September 2026 set).

## What the dashboard check checks

Every other command here runs **below the screen**. They would all pass with a
dashboard that read the wrong field, dropped a minus sign, or printed a value
for a company the engine refused. That gap was `KI-16`.

`npm run verify:dashboard` starts the site with Vite, drives it in a real
Chromium through the screens a reader clicks through — search, the figures, the
questions, the analysis — and compares what is on the page with what the engine
returns for the same company **in the same process**. The engine is the
authority; the page is the thing under test.

Figures are compared **as formatted**, not as numbers: the engine's figure goes
through the same rule the component uses (`$1,234`, `9.159%`, `20.4x`) and the
strings must match. A check that parsed the page back into a number would pass a
page that printed a value per share to the nearest million.

Three companies, and no network:

| | |
|---|---|
| **Apple** | the curated model, which the site renders without fetching anything |
| **Fenwick Paper Mills** | a paper company invented in `verify/fixtures/`, reached the way a reader reaches a real one: the fetch, the figures screen, the questions |
| **the same company, refused** | the same fixture with no operating income filed, which is the commonest real refusal in the sweep set |

What it compares, on each valued company: the headline value per share and both
terminal methods and the spread between them; every line of both terminal
methods; the equity bridge from enterprise value through net debt to a share;
the cost of capital and its parts; and the reported and forecast income
statement and balance sheet, year by year.

On the refused company it checks the opposite — that **no value appears
anywhere**: not a premium against the price, not a football-field bar, not a
reverse DCF, not a terminal-reliance panel, and not in the batch screen or the
downloaded workbook, each of which must carry the engine's own reason instead.

**A fifth thing it reads is colour.** The palette check above measures the
TOKENS; this measures what the browser paints, which is not the same. A colour
reaches an element through a token, an inline style, a Tailwind arbitrary value
or one of the legacy remapping rules in `index.css` — and those rules match on
the class attribute, which is case-sensitive, so ten classes written in
lowercase hex were slipping past them and keeping whatever they were written
with. Nothing short of reading the computed style finds that. So every element
holding text, on all five screens, has its computed colour compared with the
first solid background behind it, against the floor its own measured size and
weight call for. 2,285 elements, nothing below AA.

**A sixth is size** (build step 8, job 8.2). Every element holding its own
text, and every SVG `<text>`, is read for its computed font size on every
screen the colour read covers, plus the landing page loaded in a tab of its
own at 1400 and 390 (the colour read labelled "the landing page" runs before
the first navigation, so it measures an empty tab). Each size must be a step
from `SIZE` in `src/design/tokens.ts`, resolved at the screen's width — title,
section, body, small and the 24px tile figure everywhere, lead and display on
the landing page only — and none may be under 13px. One off-step size is
held by a ratchet, `TYPE_RATCHET`: the figures screen's 14px, which comes from
inline styles in `figuresEditor.tsx` no stylesheet can overrule. Its count
(347) may fall and never rise; any other off-step size fails at once.
Measured on 2026-11-04: 21 screens, 3,493 pieces of type.

**A seventh is motion, reduced** (build step 8, job 8.4). Four passes, each
in a context of its own on the landing page and the company overview: motion
on (the control); the operating system asking for reduced motion, at 1440 and
at 360; and the site's stored setting (`marginalia:motion` = `reduced`) with
the operating system silent. Each pass checks that `<html data-motion>` says
what both sources say; samples every element's transform and opacity after
each scroll step and after opening the first closed disclosure, failing on
anything still changing between 150, 400 and 700ms; reports every running
animation longer than 110ms; and asks a 400ms transition the check puts on
the page how long it will run — 400ms with motion on, which proves the probe
can see motion, and at most 110ms under reduced motion. The 1440 pass also
checks the scroll-progress rule: on the header's bottom edge, the accent, no
`box-shadow`.

**An eighth is focus and targets** (build step 8, job 8.5). On the landing
page (with its paper bands), the Margin notes screen (paper) and the company
overview, the keyboard tabs forward 45 times and back 30; every focused
element must show a 2px solid outline 2px off it, in ink on the dark ground
and paper-ink on paper, and none may sit under the fixed header — tabbing
back up the page is the direction `scroll-padding-top` exists for. Then
every ⓘ fully below the header is hit at the four corners of a 24px square
around its centre with a mouse, and of a 44px square in a touch context
(`isMobile`, `hasTouch`, which matches `pointer: coarse`); each corner must
land on that ⓘ.

**A ninth is the hero's particle field** (build step 8, job 8.7). On a 2x
screen with the page's clock slowed to 0.1 of real time (this browser's software GPU
cannot keep a frame under 20ms, and would otherwise freeze the field, which is
checked separately): at most 12,000 points, at most 1.5 device pixels a CSS
pixel, the poster gone once the first frame is drawn, a 24×24 pause control
that holds the frame, the field settled within five slowed seconds of the last
input with no frames asked for afterwards, a scroll waking it, a hidden tab
stopping it. On the real clock, if the field freezes the poster must be back.
Under reduced motion there is no canvas and no pause control, only the
poster.

**A tenth counts WebGL contexts** (job 8.8): every `getContext('webgl…')` is
counted per canvas from before the first script, while the landing page is
scrolled top to bottom at 1440 and 390. More than one fails.

**An eleventh is the accent budget on landing sections 1–4** (job 8.9). From
the top of the page to the end of `#beyond`, in 100px steps at 1440×900 and
390×844 under reduced motion, each viewport may hold at most one
oxblood-washed primary, three oxblood fills (a rule of 2px or less and the
heading mark, `data-mark`, are not fills) and five words in the accent text
colour. No text there may be uppercased by CSS, and the copy of those sections
holds none of LANDING §2.3's banned words.

**A twelfth is phone and low-end** (job 8.11, VISUAL_SYSTEM §8). This
harness's machine reports 4 cores, which is itself low-end, so the checks
that need the particle field declare a capable device (`CAPABLE_DEVICE`: 8
cores, 8GB, no Data Saver, 4g). From that device, one signal at a time — 4
cores, 4GB, Data Saver, a 3g connection, a 390px screen — must give no WebGL
context, no canvas, the poster showing and `data-hero-mode="poster:<why>"`;
the capable desktop itself must get the field, so the check cannot pass on a
page that never draws it. Then the landing page at 390 and 320 wide, scrolled
top to bottom, must never scroll sideways.

**A thirteenth is the Margin notes at their own addresses** (job 9.8). Every
note loaded directly at `/learn/notes/<key>/` must show its own title;
`/learn/notes/` opens the index's first note; walking "next" from the first
must visit every note in the index's printed order (read from the page, not
from the code that orders it) and "previous" must walk it back; Back returns
to the note before; an unknown key lands on `/learn/notes/`; at 390 the index
is one closed "All n notes" disclosure with no note link showing.

**A fourteenth is page not found, in the app** (job 9.5): an unknown path
must show "This page does not exist" with that path printed, not the landing
page at the wrong address; Home must go to `/`, which is still the landing
page.

**A fifteenth is the global header and the menu** (job 9.1, NAV_SEARCH §8
items 1–5 and 7–12). On the landing page and the notes screen at 1440: the
bar 64px; wordmark, section triggers, then Search 320×36 with its right edge
at 1392; no clock, "live" or `animate-pulse`; triggers #A8A29A at rest; at
most one selected item; the section names in the fixed order. Each panel
opens on click, Enter and ↓ and not on hover, closes on Esc with focus back
on its trigger, holds at most 8 links in 36px rows on the overlay ground with
no shadow, and its "Coming" items carry no link. At 390 with touch: Search
and Menu 44×44, the sheet's top at y = 64, rows 56px, links 48px, no target
under 44, Esc closes it with focus back on Menu.

**A sixteenth is the loading screen's timeline and controls** (job 9.3,
NAV_SEARCH §8 items 22–29): `src/data/loadingTimeline.ts` for every finishing
time from 0 to 90 seconds in 50ms steps (no modal inside the first second;
the modal at 1,000ms; the card's reason no later than its statement + 2,200ms and up at
least 1,200ms; no build held more than 1,200ms past finishing); a build
answered at once never opening the modal; a held build reading "Step 1 of 2"
with the fill at 0, no percentage, no counting seconds, a card area that
reserves 148px and is read AGAIN after a rotation so it cannot jump (it was a
fixed 232px until the cards were reformatted on 4 December 2026, and the magic
number is what the arm was really guarding against),
"Taking longer than usual." by 15 seconds; Esc closing it with focus
back on the field and the late answer ignored, and Esc at 300ms cancelling.

**A seventeenth is the company header and tab row** (job 9.9,
COMPANY_OVERVIEW §7.1 L2 and L9–L11), at 1440 and 390: the panel's top at
y = 88 (80 on a phone), the ticker muted, the name on the Title step, no
clock or live dot, the stamp's two lines in the one date format, tabs 48
high (44 wide on touch), the current tab ink 600 on a 2px accent rule and no
other accent in the header, → moving focus without changing the address,
Enter selecting, the header not moving on a switch, the phone row scrolling
inside itself. `SHOT_DIR=<folder>` keeps a screenshot of each width.

**An eighteenth is the search palette** (job 9.2, NAV_SEARCH §8 items
13–21): against a fixture search route that can be slowed or failed on
demand — Ctrl+K and / open it and neither does while typing in a page field;
Ctrl+K to a focused input in at most 100ms (median of three, timed in the
page); 640 wide at y 108 with 56px input, 44px rows, 32px labels and a 40px
hint bar on the overlay ground with no shadow; "Try" with four rows when
nothing is recent; the order and the bold; the live count; ↓ ↑ Home End;
the focus trap; Ctrl+Backspace; Esc back to the trigger; an older answer
never replacing a newer one and one request in flight (counted in the page);
"Still searching…"; no match; failure with the query kept and Try again;
Enter opening the company and it becoming Recent, Delete removing it; the
phone sheet with Cancel 44×44 and 56px rows. The ranking itself is checked in
`npm run verify` ("the search palette: matching and ranking").

**A nineteenth is the menu's company destinations** (job 9.2): every
company-tab link in `src/data/menu.ts` names a built tab, every section shown
has a shipped destination, a company link with nothing open asks "Choose a
company for …" and lands on that tab, and with a company open it goes
straight there.

**A twentieth is the condensed header bar** (job 9.1b, NAV_SEARCH §2.2):
past 80px of scroll the full header moves up and a 48px bar comes down, by
transform alone and with nothing on the page moving; 60px keeps it (the dead
band) and 30px restores the header; the bar holds the mark, Search and Menu at
36×36; its Menu opens the sheet at y 48 and its Search the palette; the
progress rule sits under whichever bar shows.

**A twenty-first is the loading screen's error and close** (job 9.3b,
NAV_SEARCH §5.2, §5.4): a failed build keeps the screen up with "The model
could not be built for {company}.", the source's reason, Try again and Back
and no Cancel; an HTML answer never shows the parser's words; Back returns
focus to the field; Try again builds; a successful close fades opacity over
168ms on the exit curve before the screen goes.

**A twenty-second is the price chart** (job 9.11, COMPANY_OVERVIEW §3), on a
fixture of 300 weekday closes with five missing and 130 monthly closes rising
thirtyfold: the draw-in (the clip over ~400ms, then the fill over ~200ms, axes
from the first frame, no replay on a range change, none under reduced motion),
the gap breaking the line and fill with its hatched band and its readout, the
log toggle on Max only and linear by default, 13px labels and at most five
ticks, the range and overlay radios, the readout at rest and on Home.
`SHOT_DIR=<folder>` keeps screenshots. Its arithmetic is in `npm run verify`
("the price chart: gaps, ticks, log scale, dates").

**One section at a time, for proofs.** `DASHBOARD_ONLY=hero,webgl,accent npm
run verify:dashboard` runs only the named self-contained sections (motion,
focus, bridge, features, hero, webgl, accent, lowend, notes, notfound, header, loading, company, palette, menu, condensed, loadingerror, chart, slow) and stops, so a deliberate break
is reported by the check it was made for. The run a commit quotes is the full
one, without the variable.

**And a fourth case with no company in it: a slow build.** The fixture is held
open until the check has finished looking, and the loading overlay is read while
it waits. Nothing but the page rule for the first second; then one of the twenty
cards in `src/data/loadingCards.ts` — matched word for word, so a truncated or
invented line fails — with its statement shown first and its reason held
invisible, then shown 2,200ms later; **at least two states** across the wait,
because the thing being prevented is a reader waiting twenty seconds on a
single sentence; the label "Sounds wrong, but true"; and no "this company"
anywhere on the overlay. It is the one screen every reader sees on every build
and, in a fast harness, the one nothing could look at. `npm run verify` holds
the twenty cards to `docs/LOADING_CARDS.md` word for word and to the site-wide
list of advice words.

```
npm run verify:dashboard              # headless
npm run verify:dashboard -- --headed  # watch it
```

It needs the Chromium that Playwright downloads separately from the npm
package. On a clean checkout:

```
npx playwright install chromium
```

**The valuation range as a table, and on a phone** (build step 5 job B7,
`VALUATION_SIDE_BY_SIDE_SPEC` rule 10). `View as table` must hold the chart's
rows, figure for figure, the same refused approaches and the same market price,
all read as printed text in each view rather than from the data attributes the
two share. At 390px each label sits above a full-width bar, every row is at
least 24px tall and there is one price line; tapping a row opens a bottom sheet
with its assumptions and exact figures, and Esc closes it. Dropping one row from
the table fails it.

**The price line passes behind the words** (`KI-44`). At 1400px and at 390px the
market-price line is moved onto the middle of every run of words in every row
in turn, and the browser is asked what is drawn on top there: it must be the
words, on an opaque ground. Moving the line matters: at its real price it may
cross nothing on the test company, and a check of only that would pass with the
fault back. Taking the words off their ground fails it at both widths.

Nothing leaves the machine: every call the site makes to `/api/*` is answered
from the fixture, which is why this needs no payloads and no API keys. When it
fails it writes the screen it stopped on to `verify/out/dashboard-failure.png`
and `.txt`, because a timeout on a button says nothing about where the browser
had got to.

## The payload set has a version, and a stale one stops a run

Every payload records the version of the fetcher that built it, and every tool
here reads them through `payloadSet.mts`. Each run opens with what the set is:

```
payload set: 176 payloads, 176 built by the current fetcher (v4)
```

When any payload predates the fetcher, the run **stops** and says which command
fixes it. That is deliberate. A payload fetched before a field existed is not
obviously broken — the field is simply absent, the engine reads the absence as a
figure the company does not report, and the sweep produces numbers that look
valid. Refusing to measure is the only way to tell the difference (`KI-15`).

It refuses rather than refetching on its own: a refetch takes a quarter of an
hour and hits live sources, so it is your call, and two runs either side of an
implicit refetch would not be comparable anyway.

**Bump `PAYLOAD_VERSION` in `src/data/payloadVersion.ts` whenever you change
what `api/company.js` puts in a payload**, and the matching `FETCHER_VERSION` in
`api/company.js`. The file lists what each version added.

## Payloads: where they live, and why they are not in the repository

`npm run verify:payloads` fetches them into `verify/payloads/`, which is
ignored by git. The ticker list (`verify/tickers.txt`) **is** committed, so
the set is reproducible: the first 100 US filers by the SEC ticker list, plus
home listings and depositary receipts chosen to span currencies, exchanges and
share bases.

They are not committed because the non-US ones come from Yahoo Finance, which
licenses fundamentals from data vendors. Those figures are not the site's to
redistribute — the same constraint that blocks precedent transaction data
(`ROADMAP.md`, section 2). The SEC-sourced ones would be fine on their own,
but a mixed directory with one rule is easier to keep honest than a mixed
directory with two. At 10.3 MB for 176 companies size is not the reason — and
it is not the reason for the version store either, which would come to about
124 MB a year at one full refetch a month (`docs/ARCHIVE_PLAN.md` §3.1).

**Every version of every payload is kept, in `verify/payloads/versions/`**,
which the same ignore rule covers for the same reason. A fetch writes the
capture first and moves `verify/payloads/<TICKER>.json` second; the capture is
named for the hash of its contents and made read-only, and `npm run verify`
fails if any of them is ever changed. `npm run verify:versions` prints what the
store holds; `npx tsx verify/payloadVersions.mts --adopt` takes in any payload
that has no capture yet.

The consequence, stated plainly: a measurement quoted in a commit message can
be reproduced by fetching the same tickers, but not to the figure, because the
sources restate and the prices move. **The version store makes the freeze
automatic**: name the capture in the commit message instead — every one has a
hash and a time, and the bytes behind it cannot change afterwards without the
suite saying so. Measurements in `KNOWN_ISSUES.md` name the date their payloads
were fetched for the same reason, which is now a date that can be resolved to a
file.

Expect a few tickers to fail on any fetch: sources rate-limit, and some have
no statements any more (4 of 176 on the September 2026 set). They are reported
and skipped.

## Files

| File | |
|---|---|
| `scenarios.mts` | The scenario suite. |
| `sweep.mts` | One snapshot of what the site would show, per company. |
| `compare.mts` | Two snapshots measured against each other. |
| `workbook-vs-site.mts` | The workbook's value per share against the engine's. |
| `summarySheet.mts` | The workbook's Valuation summary: each approach row recalculated against the screen's figure, and the first edit (the discount rate, the peers' multiples, total liabilities) moving the rows it feeds — the income rows onto the engine's own figures at the higher rate — and no other. With the peers moved apart, the "ranges do not overlap" sentence must appear as it does on the screen. The peer set is a test fixture. |
| `dashboard.mts` | The rendered page against the engine, in a real browser. |
| `heads.mts` | The head each filed line sits under: every single move checked field by field, the reported tie, and the figures the replaced feature published. |
| `ebitdaBridge.mts` | Reported EBITDA, every adjustment and the three ties, in the model and in the written file. |
| `savedModel.mts` | Every judgement a saved record carries, through the wire format and back. |
| `payloadSet.mts` | What shape the payloads on disk are, and the refusal to measure a stale set. |
| `fixtures/paperCompany.mts` | Five years of statements for a company that does not exist. |
| `fetch-payloads.mts` | Fetches the sweep set through the site's own API handler. |
| `fetch-indices.mts` | Fetches the 21 market indices a beta is measured against, through the site's own route. 21 requests, four seconds apart. |
| `tickers.txt` | The sweep set. |
| `payloads/`, `snapshots/`, `out/` | Working directories, all ignored by git. |

Two things checked here live outside `verify/`: `scripts/buildExplainers.mts`
writes the explainer pages and refuses a markdown construct it cannot render,
and `src/data/explainers.ts` records why those pages are files rather than
routes.
