# The Impeccable review, screen by screen

What the design review changed on each screen, and — kept separately and just
as carefully — **every suggestion it made that conflicts with a rule of this
repository, recorded and NOT applied**, for Nihar to decide.

**Started 13 November 2026**, on Nihar's instruction of the same day: every
screen of the site at 1440 and 390, in batches of about five screens, one
commit per screen, a push and a three-line progress note after each batch.

---

## How a suggestion is treated

The review proposes; this repository's rules dispose. A suggestion is applied
only where it follows `docs/VISUAL_SYSTEM.md`, `DESIGN.md` and the specs in
`docs/` with the decisions at their tops. Three kinds are never applied, and
are written into the conflicts list instead:

1. **Anything that changes a figure**, a data rule, a default, a threshold or
   a refusal.
2. **Anything that changes facts-only wording** into something that carries an
   opinion on a security — calling a number strong, cheap, a risk or a warning
   sign. A fact plus a definition is education; the adjective is the opinion
   (standing decision 6).
3. **Anything that hides a state a reader is owed**: a refusal, a correction, a
   missing figure, or the difference between reported, corrected, reclassified
   and modelled (standing decision 5).

A fourth is not a conflict but a stop: **the Excel workbook's structure is
never simplified without asking** — not the 138-row chart of accounts, not the
sheet set, not the circularity switch, not the live formulas, not the row
positions a firm's macro depends on.

---

## The order of the work

As Nihar set it on 13 November 2026:

| Batch | Screens |
|---|---|
| 1 | Landing page; header and menus (desktop and phone); search palette and search screen; company Overview |
| 2 | Financials tab and evidence sheet; cost-of-capital card and price chart; screener; valuation screen |
| 3 | Figures, judgements and outputs; saved models, house template, peer workbook, batch |
| 4 | Loading screen; Learn hub, explainers, Margin notes; not-found page |
| 5 | Every empty, error and stale-data state |

---

## What changed, screen by screen

*(Filled in as each screen is committed. Each row names the screen, what moved,
and the commit.)*

| Screen | What changed | Commit |
|---|---|---|
| **The loading card** (batch 5) | Nihar's approved format. The belief was set **larger and greyer** than the correction — 20px muted serif over 36px ink — so the eye landed on the answer and travelled back up for the question. Now a quoted belief at 15px in the read colour under a 24px ink correction. The card reserved a fixed **264px** for type three steps larger than it used; it is a **148px minimum** sized to content, with **zero jump** between the two stages. The stage is named once. | `(this commit)` |
| **Every state** (batch 5) | `verify:states` added: the company page with a failing request and offline (different failures — a page can handle one and not the other), the screener with an empty table and with none deployed, the headlines with none found, and the loading card. Each state must say what happened, leave something to press, print no bare nought, and not shout. | `(this commit)` |
| **Learn hub, explainers, Margin notes, not-found** (batch 4) | **All four needed nothing** — no capitals, nothing under 13px, no shadows, no rounded corners, no sideways scroll, one `<h1>` each, no unnamed fields. They are static HTML in `dist/learn/`, not React routes, so a dev server answers them with the not-found page; they have to be reviewed against the built site. | — |
| **Landing page, fifth pass** (batch 4) | Found while reviewing batch 4: **"DIRECT RESEARCH DISPATCH" and "04 — ABOUT THE ANALYST" were still in capitals**, with an unnamed feedback textarea and a cool-grey placeholder at ~3.2:1. `verify:case` walked four screens and **the landing page was not one of them** — which is how they survived a landing-page review in batch 1 and a sentence-case check written in batch 2. It is on the list now, scrolled to the foot. | `(this commit)` |
| **Three dead components deleted** (29 Nov) | Nihar's decision. `HeroSection.tsx`, `MechanismSection.tsx` and `EtymologySection.tsx` — **705 lines**, imported by nothing, each carrying drop shadows against DESIGN.md. Their three entries in the motion ratchet went with them, retiring **58 recorded token violations** that no screen was ever rendering. tsc and build clean, `verify` 0. | `(this commit)` |
| **News ticker moved to the Overview** (29 Nov) | Nihar's decision: the headlines return as a slow crawl on the company Overview; **the valuation screen carries no news at all**. Stops on hover and on keyboard focus, has a visible Pause button, shows a still wrapped list under reduced motion, and travels out-and-back on **one copy** so no screen reader reads the headlines twice. Recorded in `VISUAL_SYSTEM.md` as the one named exception to "no live tickers", dated. `verify:case` allows it **by screen**, and fails if a ticker appears anywhere else. | `(this commit)` |
| **Studio screens** (batch 3) | **Figures, judgements and outputs needed nothing** — no uppercase, nothing under 13px, no rounded corners, no sideways scroll, no real shadows or overflows. The panels did: **three placeholder-only fields** (naming a set of judgements, adding a company to a peer workbook, pasting a list of tickers) and one tracked-capital summary. `verify:case` extended to open the panels, since they do not exist until opened. Reported, not fixed: three components carrying drop shadows that are **dead code**, imported by nothing. | `(this commit)` |
| **Valuation screen** (batch 2) | **The news ticker stopped being a ticker.** `VISUAL_SYSTEM` §1 names "live tickers" on its Avoid list beside flashing prices and a clock. The headlines, sources and links are unchanged; the crawl, the pulsing dot, the shouted `NEWS DISPATCH:` label and the aria-hidden duplicate copy are gone, and the row scrolls by hand if it overflows. `verify:case` extended to this screen, with a signature guard that each screen proves it is itself. | `(this commit)` |
| **Screener** (batch 2) | **Nine labels set in literal capitals** — THE UNIVERSE, FILTERS, BANKS AND INSURERS, WRITTEN AS THEIR RULES NOT THEIR OUTCOME, A RATIO OF YOUR OWN, COMPANY and three empty-state headings — now sentence case. `verify:case` added, reading the TEXT rather than the style: a label written `FILTERS` in the source is not *styled* uppercase, it IS uppercase, so `index.css`'s neutraliser never sees it and every `textTransform` check reports nothing. It caught a tenth on every screen on the site — the footer's `© 2026 MARGINALIA RESEARCH. ALL RIGHTS RESERVED.` | `(this commit)` |
| **Price chart + cost-of-capital card** (batch 2) | The chart's control row **spilled 15px outside its box at 390** — a flex item defaults to `min-width: auto`, so a row wider than the screen refuses to shrink, its own `overflow-x-auto` never gets to scroll, and the parent overflows instead. `min-w-0` on both. The same flexbox trap as the evidence sheet's concept string, one level up. Both components otherwise needed nothing: the chart already carries a readout, a source line, 262-close provenance and a "View data as a table" alternative; the card states every input with its source and date. | `(this commit)` |
| **Financials tab + evidence sheet** (batch 2) | The XBRL concept is one unbreakable word, so at 390 it ran **15px past the right edge** of a 390px sheet — the line that proves where a figure came from, printed off the side of the panel that exists to show it. It wraps now. `verify:evidence` added: every statement, both widths, nothing overflowing, every row carrying a value, and Escape closing the sheet. The tab itself needed nothing — no uppercase, nothing under 13px, no drop shadows, every column already carrying its period end and basis. | `(this commit)` |
| **The letting-go** (19 Nov) | The quote section's dispersal happened off-screen: it opened to a radius of 7.5–15 while **the camera sees 4.3 units from centre**, so a reader arrived after the event. Now 2.6 → 7.0, eased over ~3s instead of ~1s, with the central scrim lightened from .95 to .72 and the cream band no longer pulled 16vh over the stage. Ambient sky cut 800 → 300, its points given to the object. Checked as **geometry, not as a picture** — three picture-based arms could not tell the fixed version from the broken one. | `(this commit)` |
| **Landing page, fourth pass** (18 Nov) | Quote re-centred (my `flex` had made its pinned pane shrink to content, throwing it 472px off centre); all four coverage figures count up on the **built** site in one type style, with the settled figure in the page for screen readers; particles given more body — density **1.0–2.3% → 5.0–8.8%** across the Windows matrix, floor raised 1.7% → 4.0%; `verify:hero` now runs 1366×768 / 1440×900 / 1536×864 / 1920×1080 at DPR 1, 1.25 and 1.5. TBT **282ms → 77ms**. | `(this commit)` |
| **Landing page, third pass** (16 Nov) | Shape sections fill the screen at 1440×900, 1366×768 and 390×844, with no following heading in view; particles larger (×2.6 → ×3.3) and denser (object 10,500 → 11,200 points, taken from the sky) so density doubled from 2.2% to **4.5%** inside the same 12,000 budget; one gesture now glides one section and the object forms on arrival (`verify:glide`). TBT 282ms, inside the KI-40 ratchet. | `(this commit)` |
| **Landing page, second pass** (16 Nov) | Hero wordmark sized to the gap between header and text (clears by 54px, was running behind it); formation HOLDS raised to ~0.78 so each shape stands still for most of its section at any height; quote credited "Attributed to John Maynard Keynes" per Nihar; coverage carries four data-derived figures (companies, exchanges, 5 years, 3 statements) with the exchange names printed once; count-up 1,900ms → its 600ms token; the coverage band's 26px radius restored as a named exception; the day's price-change pills neutral with a sign; "Four ways in" → "Ways in"; `PRODUCT.md` and `DESIGN.md` corrected. | `(this commit)` |
| **Company Overview** (batch 1) | "Change on the day" printed `1.12%` with no direction: the percent format carries a minus for a fall and nothing for a rise, which is right for ROE and a dividend yield and wrong for the one signed figure on the screen. A `signedPercent` unit prints `+1.12%` — **a sign, not a colour**. Checked in the scenarios suite. Three things were looked at and found correct: the ⓘ hit areas (16px glyph, 24×24 via `::after`, 44 on coarse — exactly LANDING_SPEC line 17), the two "shadows" (inset 1px oxblood rings on the selected range and overlay buttons, not elevation), and the tile grid, where every figure already carries its basis. | `(this commit)` |
| **Search palette** (batch 1) | **No change: it already matches its spec.** Width, position, the `blur(6px)` scrim on desktop and none on the phone sheet, the four `Try` rows and the empty state are all exactly as `NAV_SEARCH_SPEC` §135–136 and §198 set them. The blur looked like a breach of the Avoid list until the spec turned out to name it. | — |
| **Search screen** (batch 1) | The one field had **no `<label>`, no `aria-label` and no `id`** — a placeholder and nothing else, so a screen reader announced an unlabelled text field and a sighted reader lost its description on the first keystroke. It has a visible label now. Both copies of the Build-model button dropped `uppercase tracking-[0.16em]`, and the placeholder's hard-coded `#52525B` (a cool grey, ~3.2:1) became the warm quiet token. `verify:open` gained an arm for unnamed fields. | `(this commit)` |
| **Header and menus** (batch 1) | The phone bar's two icon squares matched to 44×44 — the search square was 36px beside a 44px menu button, worst in the case nobody tests (a narrow window with a mouse). The menu sheet sized to its contents instead of being pinned to the foot of the screen: **780px → 229px around 227px of content**, with the backdrop still covering the page to the foot. `verify:condensed` gained both arms. | `(this commit)` |
| **Landing page** (batch 1) | The `VERIFIED LEAD` badge and its shield deleted; the Web3Forms footnote replaced with what actually happens to the reader's address; the form's solid oxblood fill and its 15px glow replaced with the hero's wash and border; four box-shadows and both band radii removed; the decorative quarter-circle wash removed; the emerald success state onto the one green, and announced through `role="status"`; the hero poster no longer cropped at 390. `verify:craft` added, running at 1440 **and 390**. | `(this commit)` |

---

## Suggestions NOT applied, because they conflict with a rule

*(Nihar decides each. Nothing here has been changed in the code.)*

### 1. The day's price-change pill — SETTLED

**RESOLVED — Nihar decided it on 5 December 2026: the colour stays, and the
sign stays with it.** Narrowly: the day's move is coloured, the premium and
discount pills beside it are not. `verify:dashboard` now reads the painted
colour of every pill on the valuation screen and fails on either half — because
nothing had ever checked it, which is how the colour came off on 16 November
and went back on on 5 December with no run noticing either time. Recorded in
`DESIGN.md` ("Colour On The Day's Move Rule") and as a named exception in
`docs/VISUAL_SYSTEM.md`.

**The account below was already out of date when this file carried it to
Nihar.** The pills had been made neutral on 16 November 2026, three weeks
before, so the decision is a reversal of that one rather than a confirmation
of how the screen stood. The entry is kept as written:

**Where.** The valuation screen's headline block, the `Price the valuation is
struck at` cell — `src/components/TerminalDashboard.tsx`, two pills reading
`+1.12%` in the positive green and the oxblood when negative.

**What the review would do.** Make them neutral too, for the same reason the
premium and discount pills became neutral on 13 November: `STUDIO_SPEC §4.2`
says no pill colour carries the sign, and standing decision 6 says explain
mechanics, not merit.

**Why it was not applied.** Nihar's decision of 13 November names *"the
headline premium/discount pills"* specifically, and §4.2's own wording is about
the premium and discount pair — it does not mention the day's move. A day's
price change is also a different kind of fact from a premium to a model: it is
the market's own reported move, not a comparison this site computed, and
green-for-up is the convention every price source uses. **Changing it is a
decision, not a tidy-up, so it is here rather than in the code.**

### 2. Shortening the landing page

**Where.** The whole page: 15,969px at 1440 and **16,053px at 390** — longer on a phone than on a desktop, because nine `Block`s are `min-h-screen` and nothing compresses.

**What the review would do.** Drop `min-h-screen py-32` from sections 02–07 and let them stack on the spec's 96px gap; keep the hero formation and one secondary scene instead of ten. It measures roughly 4,500–5,000px of the page as vacancy reserved for a particle object that contributes no visible mass below the hero, and 2,638px of empty cream inside the paper run.

**RESOLVED — Nihar approved it, 13 November 2026**, on the condition that every section stays and nothing is removed. Done: the `min-h-screen` blocks are gone, each section is sized by its content on the spec's own 96px/64px gaps, the hero keeps a full viewport at the spec's `min(100svh, 900px)`, and the pinned margin section — whose height IS its scroll distance per row — went from 62vh a row to 30vh rather than being collapsed. **Measured: 15,969px → 11,756px at 1440 (−26%); 16,053px → 12,174px at 390 (−24%).** Recorded as decision 0 in `LANDING_SPEC`.

### 3. "Four ways in", where three doors are shut — PART SETTLED

**Nihar decided on 5 December 2026: the "Planned" tags stay.** The list itself
is out of date — the register behind it does not know about the screener, the
financials tab, the cost-of-capital card, saved versions, the peer workbook,
batch or the Learn hub, all built — so he asked for a proposed replacement,
which is in `docs/FIVE_DECISIONS.md` section 2 with the register additions it
needs. **The page is unchanged until he picks.** The entry follows:

**Where.** `landingPage.tsx:277`, the `ROUTES` list.

**What the review would do.** It noted that dropping the three "Planned" labels would read better — and then argued against itself, correctly: that hides a state the reader is owed and breaks the feature register. **Not applied, and should never be.** Its better suggestion is a copy change: the heading "Four ways in" promises four and delivers one, so *"One way in today, three being built"* is both truer and better. That is a wording change on a non-factual heading, so it is yours to approve rather than mine to make.

---

## A claim of mine that was wrong

**"The placeholder read at about 3.2:1" — it did not.** I wrote that in the
batch 2 commit about the search screen's `#52525B` placeholder, and repeated
it in batch 4. It is false. `src/index.css:576` remaps
`.placeholder\:text-\[\#52525B\]::placeholder` to `var(--m-quiet)`, so the
field rendered the warm quiet token all along. I read the contrast off the
hex in the source instead of measuring it on the screen.

The source edits still stand — a literal that says one colour while the
stylesheet renders another is misleading, and the same class of defect as a
label written in capitals. But **nothing a reader could see was fixed**, and
the commits that said otherwise were overstating.

Found while trying to prove a check that could not fail: breaking the
placeholder with `#52525B` and then with `slate-500` changed nothing, because
the stylesheet makes the fault impossible. That arm was removed rather than
shipped.

## Found and not yet done

Carried forward rather than dropped. None is a conflict; each is work.

**All five of these were decided on 5 December 2026**, and the record — what he
decided, what was done, and the two things still waiting on him — is in
`docs/FIVE_DECISIONS.md`. They were the day’s price-change pill (keep the
colour), the "Ways in" planned tags (keep the tags; a new list proposed), the
second phone poster (#1 below, cut), the type ladders (#2 below, deleted) and
the hand-mixed colours (named for their jobs).

**Two counts in that file were mine and both were wrong, the real ones being
worse.** It said "twelve inert type ladders": searching the whole of `src/`
rather than the landing page alone found **twenty-three**. It said "four
non-palette hex surfaces": **thirteen** colours were written out where they
were used, one of them the paper palette’s quiet grey set as 10px text on the
dark page at **3.47:1**, under the 4.5 floor. All twenty-three and all
thirteen are fixed, each behind a check that was proved by breaking it.

| # | Screen | Finding | Measured |
|---|---|---|---|
| ~~1~~ | Landing | **DONE (Nihar, 5 Dec).** Cut to the size the spec names, from the live settled field, by a committed script — the wide one had been captured by hand in November with no script, so there was no way to cut a second that matched it. The phone now gets a picture the shape of the band it sits in. Original finding: **A second hero poster for phones.** `LANDING_SPEC §4` specifies two — WebP 1680×405 ≤60KB desktop, 684×165 ≤20KB at ≤640px — and one exists. The interim is `object-contain` at phone widths, which shows the whole word small rather than a fragment large. The real fix is the second asset. | At 390 under `object-cover` the poster kept **29% of its width**: the name read "rgina". `verify:craft` reports the percentage. |
| ~~2~~ | Landing | **DONE (Nihar, 5 Dec), and it was twenty-three, not twelve** — eleven more on the screener, the margin section, the methodology grid, the company header and a valuation heading. Each now names the step it was already getting, so nothing changed size; `npm run verify` resolves every responsive size through the stylesheet's own rules and fails on any that collapses. Six real ladders remain. Original finding: **Twelve headings write responsive ladders that do nothing.** `text-[28px] sm:text-[34px] lg:text-[44px]` — all three snap to `--m-size-title` in `src/index.css`. The remap is deliberate and correct; the page is authored against eight sizes it never gets. The closing statement renders no larger than a mid-page subhead. | 12 headings, 1 rendered size (clamp(28px, 2.8vw, 36px)). Only one `text-display` on the page. |
| ~~3~~ | Landing | **DONE (Nihar, 13 Nov).** The invented sample is replaced by the real NVIDIA rows from `LANDING_SPEC §6.1` — revenue, cost of sales, R&D and SG&A, FY2022–FY2026, US$ millions, as filed. Each carries its five-year run, its statement and SEC EDGAR; the head names company, ticker, periods and unit. Value per share is NOT among them: on a named company it reads as a verdict. The selected row also lost its pink wash and its red figure — a figure is always ink (DESIGN.md C16). | 4 rows, 4 sources. |
| ~~4~~ | Landing | **DONE (Nihar, 13 Nov).** Checked: the line is Carveth Read, *Logic: Deductive and Inductive* (1898), ch. 22, and the Keynes attribution is spurious (Oxford Reference: "often wrongly attributed"). The page was also printing a third wording that was neither Read's nor the usual Keynes variant, so the words are now Read's own. Set at 20px, not 38px. No page number cited: sources disagree (351/352/272) and a page nobody here has opened is not a source. | 1 quote, 1 source. |
| ~~5~~ | Landing | **DONE.** The hero is `min-h-[min(100svh,900px)]`; every other Block is sized by its content. `100svh` is what stops the hero jumping as a phone's browser chrome slides away. | was `min-h-screen` on 9 Blocks. |
| 6 | Landing | **The motion pause control is 24×24 on touch too.** The spec's own decision line says 24×24, and 44×44 on touch. | `landingPage.tsx:624`, `h-6 w-6`, no `pointer-coarse` variant. |
| 7 | Landing | **Motion rules.** The margin connector animates `top` with `transition: all duration-500`; `CountUp` runs 1,900ms against a 600ms token; the hero primary holds navigation 1,150ms with no busy state, against a 280ms interaction budget. | `landingPage.tsx:1023`, `:240`, `:456`. |
| 8 | Landing | **Three eyebrow styles, four numbering schemes, no "09".** `LANDING_SPEC` checklist 29 asks for one eyebrow style everywhere. | 3 styles, 4 schemes. |
| ~~9~~ | Landing | **DONE (Nihar, 16 Nov).** The names sit behind a "Which ones?" control, for the reader who actually wants to scan for their own; the tile keeps a number, a short label and one line. `verify:dashboard` opens the control and checks the names are all there, so the exception cannot quietly empty. | 26 items in a run-on, now 0 at rest; 4 named behind the control in the check’s fixture. |
| 10 | Docs | **`PRODUCT.md` is stale.** Its Operating Context still says "every route into a company passes through the qualitative questions first", which item 1 ended on 12 November. Not repaired here: the skill's rule is that drift is reported, not fixed as a side effect of a design task. | 1 sentence. |
| 11 | Docs | **`DESIGN.md` states something that was false.** "There are no shadows in this system. Not one `box-shadow` is declared anywhere in the build" — there were four. True again as of this commit, and `verify:craft` now keeps it true. | 4 shadows, now 0. |

## Progress notes

**Batch 1, part one — 14 November 2026** (landing page, header and menus, search palette and screen; company Overview follows).
The landing page lost an unverifiable "VERIFIED LEAD" badge, four box-shadows and three rounded corners it had while DESIGN.md claimed none existed, and **26% of its height** (15,969 → 11,756px at 1440; 16,053 → 12,174px at 390) with every section kept; its sample figures became NVIDIA's filed lines and its quote found its real author. The header's two phone squares matched at 44px and its menu sheet went from 780px around 227px of content to 229px. The search field got a name a screen reader can read; **the palette needed nothing at all** and that is recorded as carefully as the changes.
Three checks now run at 1440 and 390 — `verify:craft`, the extended `verify:condensed`, and `verify:open`'s field arm — and each was proved by breaking it.

**Batch 1 complete — 15 November 2026** (landing page; header and menus; search palette and screen; company Overview).
Five screens reviewed, four changed, one found correct and recorded as such. The landing page lost an unverifiable credibility badge, four shadows, three rounded corners and **26% of its height** with every section kept; the header's phone squares matched and its sheet went from 780px to 229px; the search field gained a name a screen reader can read; the Overview's move on the day gained its sign.
**Three suspected faults turned out to be the code being right** — the palette's blur, the ⓘ hit areas and the inset ring "shadows" — and two of my own checks were wrong before the app was. Carried forward: 8 open findings and 3 conflicts for Nihar.

**Batch 2 complete — 22 November 2026** (Financials tab and evidence sheet; cost-of-capital card and price chart; screener; valuation screen).
Four screens, four faults, and three of them were the same bug wearing different clothes: content escaping a box because a flex item defaults to `min-width: auto` (the XBRL concept **15px off the side of a 390px sheet**, the chart's controls **spilling 15px**), and labels written in literal capitals that no `textTransform` check could see (**nine on the screener**, one in the footer of every screen, and the valuation screen's news ticker). The ticker stopped crawling: `VISUAL_SYSTEM` names live tickers on its Avoid list, and the headlines themselves are untouched.
Three checks added — `verify:evidence`, `verify:case`, and a signature guard that each screen proves it is itself, which immediately caught me registering a Playwright catch-all last and measuring three error screens.

**Batch 5 complete — 29 November 2026** (every state: loading, empty, error, refusal, offline, slow). **The Impeccable review is finished.**
Five batches, every screen at 1440 and 390. The pattern across all of them: the faults that survived were the ones no check could see — labels written in capitals rather than styled that way, content escaping a box because a flex item will not shrink, a placeholder colour the stylesheet was already correcting, screens that only exist in the built site, and panels that do not exist until opened. Six checks now cover them: `verify:craft`, `verify:case`, `verify:evidence`, `verify:glide`, `verify:countup` and `verify:states`.
**Every fix was proved by breaking it**, and four checks of my own turned out to be unable to fail and were corrected or removed before shipping.

*(Three lines per batch, written after the push.)*
