# The five decisions — settled

Nihar decided all five on **5 December 2026**. They were left open by the
Impeccable review and written up here for a reader who does not work in the
code; this file is now the record of what he decided, what was done, and the
two things still waiting on him.

*Written 4 December 2026, rewritten 5 December 2026 as the record.*

---

## 1. The day's price change — **keep the colour**

**Decided.** Keep the green and the oxblood everywhere the day's move appears,
and keep the + or − sign as well.

**Done.** The day's move on the valuation screen is green when the shares are
up and oxblood when they are down, with its sign. The premium and discount
pills beside it stay plain, which is the scope he set: a day's move is the
market's own reported fact, while "Price 17.1% below" compares the price
against a value this engine built, and colouring that is an opinion on a
security wearing a style.

**Two things found while doing it.**

- **The screener had a second green of its own** — a shade off the palette's,
  written by hand. Two greens for one job. It now uses the palette's, which is
  also the better of the two to read against the page: 6.57:1 against 6.08:1.
- **Nothing had ever checked the pill colours.** That is how the colour came
  off on 16 November and went back on on 5 December with no run noticing
  either time. `verify:dashboard` now reads the painted colour of every pill
  on the valuation screen and fails if the day's move is plain **or** if a
  premium pill is coloured. Both halves were proved by breaking them.

---

## 2. "Ways in" — **keep the tags; a new list to pick from**

**Decided.** The "Planned" tags stay. The list itself is out of date, so
propose a new one from what is actually built. **Nothing on the page has been
changed.**

**What the section shows today.** Four rows: one that works and three tagged
Planned. The page reads them from a register of seven features, and the
register is what is behind: it does not know about the screener, the
financials tab, the cost-of-capital card, saved models, the peer workbook,
batch, or the Learn hub, all of which are built and verified.

**The question underneath, and why the section reads thin.** "Ways in" means
*how you get to a company*. Of the four rows, three are ways in that do not
open yet — so the section promises four doors and opens one. The nine things
that have been built since are not ways in at all; they are what you do once
you are inside, and the page covers them in sections 02 to 07.

### Option A — add the one real second door *(recommended)*

| | Row | State |
|---|---|---|
| 01 | Value a listed company | works today |
| 02 | **Screen for one** | **works today** — new row |
| 03 | A private company | Planned |
| 04 | Reformat your Excel model | Planned |

The screener *is* a way in: it is how you arrive without a ticker in mind, it
has its own address, and it is built and checked. Adding it takes the section
from one door of four to two of four without hiding anything or claiming
anything. "A one or two-pager" moves down to "Being built next", where the
other unbuilt items already sit — it is a thing you get from a company, not a
way to reach one.

### Option B — make it everything the site does

Nine rows: the four above plus the financials tab, the cost-of-capital card,
saved models, the peer workbook and batch. Honest, and it stops being "Ways
in" — it becomes a feature list, which is the thing the page was rewritten to
stop being. Not recommended.

### Either way, the register needs the six built things added

The register is what the page is allowed to claim from, and six built features
are missing from it. Adding them is tidying with no visible effect, and it lets
the "Being built next" section be true by arithmetic rather than by hand:

> the screener · the financials tab and its evidence sheet · the
> cost-of-capital card · saved versions · the peer workbook · batch · the
> Learn hub and its nineteen notes

### And one row may already have shipped

The register still calls **"Three valuation approaches, side by side"** *In
build*. `docs/STEP5_BUILD_PLAN.md` records jobs B1 to B4 as built on
8 November 2026, and `LANDING_SPEC` decision 4 says the claim switches on
after B4. B7 — the phone layout and the table view — is **not** built, so it
is your call whether "side by side" may be claimed while it reads as a chart
on a desktop and not yet on a phone.

---

## 3. The phone's hero picture — **cut it properly**

**Decided.** Make a proper phone-shaped hero picture.

**Done.** `docs/LANDING_SPEC.md` section 4 asks for two pictures and only the
wide one existed; phones were shown the wide one shrunk to fit, so the whole
word sat small in a thin band. The phone picture is now cut to the size the
spec names, cropped close to the word.

**What was wrong underneath.** The wide picture was captured by hand in
November with no script, so there was no way to cut a second one that matched
it. There is a script now, so both pictures come from the same object rather
than from two sessions' idea of it, and the phone one can be re-cut whenever
the field changes.

---

## 4. The twelve dead heading sizes — **delete them**

**Decided.** Delete them. Show the closing line separately, with a proposed
size.

**Done, and it was not twelve.** Looking for the pattern everywhere rather
than only on the landing page found **twenty-three**: the twelve on the
landing page, and eleven more on the screener, the margin section, the
methodology grid, the company header and a valuation section heading. Every
one of them is gone, each replaced by the name of the size it was already
getting. Nothing on any screen changed size.

A check now resolves every responsive size in the code through the
stylesheet's own rules and fails on any that collapses, so they cannot come
back quietly. Six real ladders remain, and each really does change size.

### The closing line — a size proposal, not applied

**What you would see.** The last line of the landing page, "Open a company",
is written as the largest type on the site and comes out the same size as a
mid-page heading — about 36px at most, where it asks for 70.

**The proposal.** Give it `text-display`, the size the hero headline at the
top of the page already uses: `clamp(40px, 5vw, 64px)`, so 40px on a phone and
64px on a wide screen. It is an approved size, already on the page once, and
using it a second time bookends the page — the first thing and the last thing
set in the same voice. Nothing new is invented.

**The alternative** is to leave it, and accept that the page ends at the same
weight it reads at in the middle.

---

## 5. The hand-mixed colours — **name them for their jobs**

**Decided.** Add them to the palette as named colours, each named for its job:
different things require different colours.

**Done, and the real set was bigger than four.** Thirteen colours were written
out by hand where they were used rather than taken from the palette. Applying
his rule — name a colour that does a job the palette has no colour for, and
point the rest at the colour that already does that job — gives **four new
names** and **six duplicates folded away**:

**Named, because nothing in the palette did the job**

| Name | What it is |
|---|---|
| `amber-fill` | the ground of a warning notice |
| `amber-line` | its hairline, and the share of a value that sits beyond the forecast |
| `line-hover` | the border of a card under the pointer |
| `night` | the four stops of the sky behind the hero |

**Folded, because the palette already had that colour**: a second green on the
screener, a near-ink used for warning text, a near-black and two near-panel
greys, and a grey bar.

**And one of them was a real fault.** The ISIN line on the screener was set in
the *paper* palette's quiet grey — a reading-screen colour — on the dark page:
**3.47:1 at 10px**, under the 4.5 floor every word on the site is meant to
clear. It now uses the dark palette's own quiet, at 5.03. The site-wide colour
sweep had not caught it because it walks 25 screens and the screener's card
grid is not one of them.

**So it cannot happen again.** The old rule only caught a colour declared at
the top of a file, and all thirteen of these were written where they were
used. The palette check now fails on **any** hand-written colour outside a
recorded list, and the list carries a count — **696** — that may fall and
never rise. Proved three ways: by mixing a colour by hand again, by removing
one, and by naming one in a comment, which must not fail.

---

## Two things this file got wrong

Worth stating, because both were my errors and both were in what you read.

1. **Item 1 said the day's price-change pill was "still coloured".** It was
   not. You had made it plain on **16 November 2026**, three weeks before this
   file was written. So decision 1 is a reversal of your own earlier decision
   rather than a confirmation of how the screen already looked — and both
   decisions are now recorded, because a reversal that erases what it reversed
   leaves the next reader to rediscover the argument.
2. **Item 5 said "four dark amber-brown shades used as the background of
   warning notices".** Thirteen colours were hand-written, only two of them
   amber-brown, and they were a ground and a hairline rather than four
   grounds. The "four" was right by accident: four names came out of it.

---

## Still waiting on you

| | What to pick |
|---|---|
| 2 | The "Ways in" list: Option A, Option B, or something else — and whether the register gets the six built things added |
| 2a | Whether "Three valuation approaches, side by side" may be claimed before its phone layout is built |
| 4 | The closing line: `text-display`, or leave it |
