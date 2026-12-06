// FILE: src/components/landingPage.tsx
//
// The landing page.
//
// The first ten sections are bound to the particle object: the wordmark, then
// the site explained one step at a time, then it lets go. What used to sit in
// those sections was a list of features — "every line driven by an assumption"
// — which tells a reader who already understands the product something they
// already know, and tells everybody else nothing. They now walk through what
// actually happens: the filings are read, a forecast is built, profit is
// turned into cash, the cash is discounted, three approaches are run, the
// model is yours to edit and to download, and here is what is still being
// built.
//
// The sections after the object are ordinary bands — coverage, the sourced
// figures, the margin notes, the form — because by then the reader is reading
// rather than being shown. The first of them slides up OVER the object, which
// is what marks the change of register.
//
// Two rules govern the layout. The object and the words never share space:
// the object takes a side and the words take the other, and a soft scrim sits
// under the text wherever the object passes behind it. And every heading is
// Inter set very tight — an editorial serif at display size reads as a
// magazine, and this is meant to read as an institution. Playfair is kept for
// the three places it earns: the wordmark, the margin notes, and the quote.

import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '../design/motion';
import { useConstrained } from '../design/constrained';
/* THE 3D CHUNK LOADS AFTER THE FIRST PAINT (VISUAL_SYSTEM §6, job 8.7):
   three.js is its own chunk, fetched once the page has drawn, and the poster
   is what is painted first. */
const ParticleField = lazy(() => import('./particleField'));
/* The still the page paints first, and the largest thing it paints: the
   wordmark as the particle field draws it, captured once (≤ 60KB). */
const HERO_POSTER = '/hero-poster.webp';
/* THE PHONE'S OWN PICTURE (LANDING_SPEC 4; Nihar, 5 December 2026). Cut by
   `npm run poster:phone` from the live settled field, 684x165. */
const HERO_POSTER_PHONE = '/hero-poster-phone.webp';
import { MarginNotesSection } from './marginNotesSection';
// The listings this build ships, so the coverage count never depends on a
// request that can fail (2026-11-12).
import INSTANT_LISTINGS, { INSTANT_LISTINGS_BUILT } from '../data/instantListings';
import { coverageCount, coverageCountParts } from '../data/coverageCount';
import { useSectionGlide } from './useSectionGlide';
import { DARK, NIGHT, PAPER, TYPE } from '../design/tokens';
import { Mark } from '../design/Mark';
import { featureById, statusLabel, claimFor, isShipped, CLAIMS, companyCountLabel } from '../data/featureRegister';
import type { Feature } from '../data/featureRegister';

/* The sections the object is bound to, in page order. Every id here must be
   rendered below, and the object holds one formation per entry. */
const OBJECT_SECTIONS = [
  'hero',
  'routes',
  'filings',
  'forecast',
  'cash',
  'discount',
  'answers',
  'workbench',
  'beyond',
  'letgo',
];

// Colours come from the one palette. They used to be six local constants at
// the top of this file, and six more at the top of four of its neighbours.
const { accent: RED, ink: INK, read: READ, muted: MUTED, quiet: QUIET, line: LINE } = DARK;

const DISPLAY: React.CSSProperties = {
  fontFamily: TYPE.display,
  fontWeight: 800,
  letterSpacing: '-0.045em',
  lineHeight: 0.96,
};

/* ------------------------------------------------------------------ */
/* Furniture                                                           */
/* ------------------------------------------------------------------ */

const Eyebrow: React.FC<{ children: React.ReactNode; centred?: boolean; n?: string }> = ({
  children,
  centred,
  n,
}) => (
  <p
    /* NO RED LABEL TEXT. The red stays on the rule beside the words rather
       than in them: one oxblood hairline is the accent, and the label itself
       is read. A label set in the accent colour on every section is the same
       mistake spaced capitals were — a device used everywhere, which stops
       being emphasis and becomes the voice of the page. */
    className={`font-figure text-[13px] mb-6 flex items-center gap-3 ${
      centred ? 'justify-center' : ''
    }`}
    style={{ color: MUTED }}
  >
    <span className="h-px w-8 shrink-0" style={{ background: RED }} />
    {/* LANDING §3.1: the number in an eyebrow is in quiet, never in the
        accent, and the words are muted. */}
    {n && (
      <span data-eyebrow-number style={{ color: QUIET }}>
        {n}&nbsp;&middot;
      </span>
    )}
    <span>{children}</span>
  </p>
);


/* The vertical mask every scrim wears, so no scrim ever ends on a hard edge.
   Transparent at both extremes, solid across the middle three fifths. */
const FADE_ENDS =
  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, rgba(0,0,0,0) 100%)';

/* One block of words, on one side, over a scrim. */
const Block: React.FC<{
  id: string;
  side: 'left' | 'right' | 'mid';
  children: React.ReactNode;
}> = ({ id, side, children }) => {
  /* THE WORDS COME FIRST.
     The object is behind the reading, never over it. Now that there are
     bright stars and a sky back there, a gentle wash is not enough: the
     scrim is effectively solid across the column the text sits in, holds
     most of its weight a good way past it, and only lets go once it is
     clear of the last line. */
  const scrim =
    side === 'left'
      ? 'linear-gradient(to right, rgba(9,9,11,.985) 0%, rgba(9,9,11,.965) 30%, rgba(9,9,11,.80) 46%, rgba(9,9,11,.34) 62%, rgba(9,9,11,0) 76%)'
      : side === 'right'
      ? 'linear-gradient(to left, rgba(9,9,11,.985) 0%, rgba(9,9,11,.965) 30%, rgba(9,9,11,.80) 46%, rgba(9,9,11,.34) 62%, rgba(9,9,11,0) 76%)'
      : 'linear-gradient(to top, rgba(9,9,11,.985) 8%, rgba(9,9,11,.90) 30%, rgba(9,9,11,.52) 50%, rgba(9,9,11,0) 74%)';

  const justify =
    side === 'left' ? 'justify-start' : side === 'right' ? 'justify-end' : 'justify-center';

  return (
    <section
      id={id}
      /* EACH SHAPE SECTION FILLS THE SCREEN ON ITS OWN (Nihar, 16 November
         2026, item 5). The object and its words sit centred with clear space
         around them, and the next section's heading is below the fold until
         the reader moves to it.

         THIS REVERSES PART OF THE 13 NOVEMBER DECISION, which sized every
         section to its contents and took 26% off the page. That decision
         stands for the sections BELOW the object -- coverage, the margin
         table, the notes and the close are still content-height -- and is
         reversed only here, where the whole point of a section is to hold
         one shape still long enough to read it.

         `100svh`, not `100vh`: the small-viewport unit is what stops a phone
         jumping by the height of its own browser chrome. The hero's 900px cap
         goes with it; LANDING_SPEC decision 1 records that. */
      className={`relative flex min-h-[100svh] items-center py-16 lg:py-20 ${
        id === 'hero' ? 'items-end pb-16' : ''
      }`}
    >
      {/* THE SEAM.
          Each section used to paint its scrim across exactly its own box, so
          where two sections met one gradient stopped dead and the next
          started — and because they take opposite sides, the left half of
          the screen went from covered to clear in a single pixel. That is
          the line. Each scrim now runs well past its own section at both
          ends and is masked so it fades away there, which means neighbours
          overlap and cross-fade instead of butting. Full strength is held
          across the middle, where the words are. */}
      <div
        className="absolute inset-x-0 -z-10 pointer-events-none hidden lg:block"
        style={{
          top: '-16%',
          bottom: '-16%',
          background: scrim,
          maskImage: FADE_ENDS,
          WebkitMaskImage: FADE_ENDS,
        }}
      />
      <div
        className="absolute inset-x-0 -z-10 pointer-events-none lg:hidden"
        style={{
          top: '-16%',
          bottom: '-16%',
          background:
            'linear-gradient(to top, rgba(9,9,11,.985) 16%, rgba(9,9,11,.90) 44%, rgba(9,9,11,.50) 62%, rgba(9,9,11,0) 84%)',
          maskImage: FADE_ENDS,
          WebkitMaskImage: FADE_ENDS,
        }}
      />
      <div
        className={`w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-16 flex ${justify}`}
      >
        <div
          className={`w-full pointer-events-auto ${
            side === 'mid' ? 'max-w-[42rem] text-center' : 'max-w-[33rem]'
          }`}
        >
          {children}
        </div>
      </div>
    </section>
  );
};

const Readout: React.FC<{ rows: [string, string][]; centred?: boolean }> = ({ rows, centred }) => (
  <div
    className={`font-figure text-[13px] border-t pt-4 mt-7 grid gap-2 ${
      centred ? 'justify-items-center' : ''
    }`}
    style={{ borderColor: LINE, color: MUTED }}
  >
    {rows.map(([k, v]) => (
      <div key={k}>
        <span style={{ color: MUTED }}>{k}</span>
        &nbsp;&nbsp;
        <span style={{ color: INK, fontWeight: 500 }}>{v}</span>
      </div>
    ))}
  </div>
);

/* A figure that counts up to itself the first time it is seen. It runs once
   and then stops: a number that re-animates every time it scrolls past reads
   as a widget rather than as a fact. */
const CountUp: React.FC<{ to: number; suffix?: string }> = ({ to, suffix = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  // VISUAL_SYSTEM §8: on a phone-width or low-end device, and under reduced
  // motion, the figure is shown at its value at once.
  //
  // BOTH HOOKS ARE CALLED EVERY RENDER (`KI-42`, 2026-11-11). This read
  // `useConstrained() !== null || useReducedMotion()`, and `||` SHORT-CIRCUITS:
  // on a wide screen `useConstrained()` returns null, the right-hand side runs
  // and the component uses two hooks; at phone width it returns a reason, the
  // right-hand side never runs, and the component uses one. React tracks hooks
  // by call order, so the count changing between renders desynchronises its
  // internal list — `areHookInputsEqual` then reads the deps of a hook that is
  // no longer there, throws `Cannot read properties of undefined (reading
  // 'length')`, and the WHOLE LANDING PAGE renders nothing at 390px.
  //
  // Measured: 20 visits at phone width, 20 blank pages, zero pieces of text.
  // It is a Rules of Hooks violation, and the fix is to ask both questions
  // before combining the answers.
  const constrained = useConstrained();
  const reducedMotion = useReducedMotion();
  const still = constrained !== null || reducedMotion;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still || typeof IntersectionObserver === 'undefined') { setN(to); return; }

    let raf = 0;
    let fired = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (fired || !entries[0].isIntersecting) return;
        fired = true;
        io.disconnect();
        const t0 = performance.now();
        /* THE COUNT-UP'S OWN TOKEN, 600ms (`--m-dur-count`). It ran at
           1,900ms -- three times the token, and past VISUAL_SYSTEM's limit
           that no entrance sequence on a screen exceeds 600ms. Long enough
           that a reader arriving at the coverage band watched the numbers
           tick for two seconds before they could read one, and long enough
           that `verify:coverage` photographed 25 on its way to 26. */
        const DURATION = 600;
        const step = (now: number) => {
          /* clamp both ends: the timestamp rAF hands back is the frame's
             start time and can predate the performance.now() taken a moment
             earlier, which briefly counted through negative numbers. */
          const p = Math.min(1, Math.max(0, (now - t0) / DURATION));
          setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [to, still]);

  const finished = `${to.toLocaleString('en-GB')}${suffix}`;
  return (
    <>
      {/* THE FINAL FIGURE IS IN THE PAGE FROM THE FIRST RENDER. A count-up
          read aloud is a screen reader announcing a number forty times on
          its way somewhere, so the animated digits are hidden from the
          accessibility tree and the figure itself is there, settled, from
          the start. */}
      <span ref={ref} aria-hidden="true" data-stat-shown className="tabular-nums">
        {n.toLocaleString('en-GB')}
        {suffix}
      </span>
      <span className="sr-only" data-stat-final>
        {finished}
      </span>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* The four front doors                                                */
/*                                                                     */
/* A button belongs on the landing page only if the reader arrives      */
/* holding something the ticker search cannot accept. A private company */
/* has no ticker; a workbook has no ticker. Everything else acts on a   */
/* model that already exists and belongs on that model's own screen.    */
/* Status is stated once, in the roadmap lower down, and nowhere else.  */
/* ------------------------------------------------------------------ */
/* FROM THE FEATURE REGISTER (`src/data/featureRegister.ts`, LANDING §2.4).
   A route that has not shipped keeps its place, carries its status, is
   written in the future tense and opens nothing. */
const ROUTES: { n: string; feature: Feature }[] = ['listed-company', 'private-company', 'one-pager', 'reformat-workbook'].map(
  (id, i) => ({ n: String(i + 1).padStart(2, '0'), feature: featureById(id) as Feature })
);

/* What is not built yet. Every line here is stated as a plan, because a plan
   described in the present tense is a false claim about a website. */
const NEXT: Feature[] = ['one-pager', 'lbo', 'private-company'].map((id) => featureById(id) as Feature);


/**
 * NVIDIA'S OWN FILED LINES, FY2022-FY2026, US$ millions (LANDING_SPEC 6.1).
 *
 * Every row is a line from the income statement as filed. Nothing here is
 * computed, averaged or smoothed, because the section this feeds is headed
 * "Every figure has a source" and the four rows it used to carry had none:
 * no company, no currency, no unit, no period, and three of the four were
 * model OUTPUTS rather than filings. One of them was value per share, which
 * on a named company reads as a verdict -- the spec excludes it by name.
 *
 * `years` is the run the figure column shows; `figure` is the latest of them,
 * which is the one the table prints beside the annotation.
 */
const MARGIN_SNAPSHOT = {
  company: 'NVIDIA Corporation',
  ticker: 'NVDA',
  unit: 'US$ millions',
  periods: 'FY2022 - FY2026',
  statement: 'Income statement, as filed',
  source: 'SEC EDGAR',
};

const MARGIN_LINES = [
  {
    label: 'Revenue',
    figure: '215,938',
    years: '26,914 · 26,974 · 60,922 · 130,497 · 215,938',
    note: 'What the company billed its customers, before a single cost is taken off.',
    source: 'Income statement, as filed',
  },
  {
    label: 'Cost of sales',
    figure: '62,475',
    years: '9,439 · 11,618 · 16,621 · 32,639 · 62,475',
    note: 'What it cost to make and deliver the things it sold.',
    source: 'Income statement, as filed',
  },
  {
    label: 'Research and development',
    figure: '18,497',
    years: '5,268 · 7,339 · 8,675 · 12,914 · 18,497',
    note: 'What it spent designing what it will sell next.',
    source: 'Income statement, as filed',
  },
  {
    label: 'Selling, general and administrative',
    figure: '4,579',
    years: '2,166 · 2,440 · 2,654 · 3,491 · 4,579',
    note: 'What it spent selling the things and running the company.',
    source: 'Income statement, as filed',
  },
];

/* THE COUNTS (LANDING §2.3, decisions 2–4). Each is read from what it
   claims about, or not shown: the company count and the exchanges from the
   screener table, the years from the register's recorded claim. "Free to
   use" waits for pricing (decision 2); "Three valuation approaches" waits
   for build step 5 to ship (decision 4). */
interface Stat { key: string; to: number; suffix: string; label: string; detail: string; source: string }

/**
 * THE COUNT COMES FROM THE BUILD, AND THE LIVE TABLE ONLY REFINES IT
 * (2026-11-12).
 *
 * This asked `/api/screener` and, on any failure, kept `count: null` — and a
 * null count removed the whole tile, leaving the coverage section with a hole
 * where its headline figure belongs. On the live site that is exactly what
 * happened: the section shipped with no number at all.
 *
 * `INSTANT_LISTINGS` is generated from the same company set and committed with
 * the build (`npm run search:instant`), so the page always has a figure it can
 * stand behind, offline and on a failed request alike. The live table is still
 * asked, and still wins when it answers, because it is more current; it is no
 * longer the only thing between a reader and a number.
 *
 * It is not a guess and not a hard-coded claim: it is the count of the
 * listings this build actually ships, which is what the sentence says.
 */
function useCoverage(): { count: number | null; exchanges: string[]; built: string | null; from: 'build' | 'table' } {
  const fromBuild = useMemo(
    () => ({
      count: INSTANT_LISTINGS.length,
      exchanges: [...new Set(INSTANT_LISTINGS.map((l) => l.exchange).filter(Boolean))].sort(),
      built: INSTANT_LISTINGS_BUILT,
      from: 'build' as const,
    }),
    []
  );
  const [state, setState] = useState<{ count: number | null; exchanges: string[]; built: string | null; from: 'build' | 'table' }>(fromBuild);
  useEffect(() => {
    let alive = true;
    fetch('/api/screener')
      .then((r) => r.json())
      .then((body) => {
        if (!alive || !Array.isArray(body?.rows)) return;
        // One listing per company, as the screener counts them.
        const home = body.rows.filter((row: any) => row?.homeListing !== false);
        /* THE TABLE WINS ONLY WHEN IT ANSWERS WITH SOMETHING. A 200 with no
           usable rows is a failed answer wearing a success code, and letting
           it through replaced a true count with nought -- which reads as a
           claim that this site covers no companies, and took the tile off
           the page with it. The build's own figure stands instead. */
        if (!home.length) return;
        const exchanges = [...new Set(home.map((row: any) => row?.exchange).filter(Boolean))].sort() as string[];
        setState({ count: home.length, exchanges, built: body.built ?? null, from: 'table' });
      })
      .catch(() => {
        /* The build's own count stands. It is the listings this build ships,
           so there is nothing to guess and nothing to leave out. */
      });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

/** The years claim in words, for the hero's sentence. */
const YEARS_IN_WORDS: Record<number, string> = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };

const asAt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : null;

/* ------------------------------------------------------------------ */

interface LandingProps {
  onOpenCompany: () => void;
  onScrollTo: (id: string) => void;
  /* Opens the Margin Notes screen. The three cards on the band below and
     the closing button both use it, so a reader who wants to read a note
     lands on the note rather than on a card that does nothing. */
  onOpenNotes: (key?: string) => void;
  /* The feedback form and the analyst card are existing components and are
     dropped in here, before the closing call to action, so the page still
     ends on an invitation. */
  children?: React.ReactNode;
}

export const LandingPage: React.FC<LandingProps> = ({ onOpenCompany, onScrollTo, onOpenNotes, children }) => {
  const [launching, setLaunching] = useState(false);
  const reducedMotion = useReducedMotion();
  // The field mounts after the first paint, never before it.
  const [fieldWanted, setFieldWanted] = useState(false);
  const [fieldDrawn, setFieldDrawn] = useState(false);
  const [fieldFrozen, setFieldFrozen] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let a = 0, b = 0;
    a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setFieldWanted(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, []);
  // VISUAL_SYSTEM §8: a phone-width screen or a low-end device gets the
  // poster and no WebGL at all (src/design/constrained.ts says which signals).
  const constrained = useConstrained();
  const fieldOn = fieldWanted && !reducedMotion && !fieldFrozen && !constrained;
  const heroMode = fieldOn
    ? 'field'
    : `poster:${constrained ?? (reducedMotion ? 'reduced-motion' : fieldFrozen ? 'slow-frames' : 'loading')}`;
  const posterOn = !fieldOn || !fieldDrawn;
  const coverage = useCoverage();
  const countLabel = companyCountLabel(coverage.count);
  const builtAt = asAt(coverage.built);
  /* FOUR FIGURES, ONE ROW, EACH CUT TO WHAT IT IS (Nihar, 16 Nov 2026).
     Every tile is a number, a short label and at most one short line. The 26
     exchange names used to run to three lines under a tile and were the
     busiest text on an otherwise disciplined page; they sit behind a control
     now, for the reader who actually wants to scan for their own. */
  const covered = coverageCount();
  const coveredParts = coverageCountParts(covered.total);
  const STATS: (Stat & { label: string; text: string | null; names?: string[] })[] = [
    ...(coveredParts
      ? [{
          key: 'companies', to: coveredParts.value, suffix: coveredParts.suffix, text: null,
          label: 'Companies we can value',
          detail: null,
          /* WHAT WAS COUNTED, IN ONE LINE. Not "listings in this build",
             which was the size of the search index rather than the size of
             the universe. */
          /* AND WHEN, because a count with no date is not auditable. The SEC
             archive behind it was read on a particular day and
             `coverageCount()` already carries that date; it was being dropped
             on the floor. Still one line, as the band's format requires. */
          source:
            `${covered.secFilers.toLocaleString('en-GB')} SEC filers reporting annual revenue, plus ${covered.nonUsListings} listed elsewhere` +
            (asAt(covered.builtAt) ? `, as at ${asAt(covered.builtAt)}` : ''),
        }]
      : []),
    {
      key: 'years', to: CLAIMS.historyYears, suffix: 'Y', text: null,
      label: 'Years of filed history',
      detail: null,
      source: 'Read from each company\u2019s own filings',
    },
    ...(coverage.exchanges.length
      ? [{
          key: 'exchanges',
          to: coverage.exchanges.length,
          suffix: '',
          text: null,
          label: 'Exchanges',
          detail: null,
          source: 'Counted from the listings this build ships',
          names: coverage.exchanges,
        }]
      : []),
    {
      key: 'statements', to: 3, suffix: '', text: null,
      label: 'Statements read',
      detail: null,
      source: 'All three, or the company is refused',
    },
  ];
  /** Which stat has its list of names open, if any. */
  /* THE SECTION-BY-SECTION GLIDE (Nihar, 16 Nov 2026, LANDING_SPEC decision 1).
     Off under reduced motion -- where the reader gets a plain page and the
     object arrives already formed -- and off on a narrow screen, where the
     field does not run at all and there is nothing to form. */
  const glideOn = !reducedMotion && constrained === null;
  const glide = useSectionGlide(OBJECT_SECTIONS, glideOn);

  const [openNames, setOpenNames] = useState<string | null>(null);
  const [activeMargin, setActiveMargin] = useState(0);
  const marginRef = useRef<HTMLDivElement>(null);

  /* The fly-through: press the button and the object comes at you and past
     you, and the search screen is what is behind it. The navigation waits
     for the object to clear rather than cutting mid-flight. */
  const launch = () => {
    if (launching) return;
    setLaunching(true);
    window.setTimeout(() => {
      setLaunching(false);
      onOpenCompany();
    }, 1150);
  };

  /* THE PINNED FIGURES.
     The section is tall; the panel inside it is exactly one screen and
     sticks to the top. So the page keeps scrolling, the panel does not move,
     and only the note beside the figures changes. The sticky child must
     never be taller than the viewport — a sticky box taller than the screen
     pins the moment its top hits zero and everything below its fold becomes
     unreachable. */
  useEffect(() => {
    const el = marginRef.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      if (span <= 0) return;
      const p = Math.min(1, Math.max(0, -r.top / span));
      const i = Math.min(MARGIN_LINES.length - 1, Math.floor(p * MARGIN_LINES.length));
      setActiveMargin(i);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    read();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* Clicking a row scrolls to the point in the section where that row is the
     live one, so a click and a scroll cannot disagree about what is showing. */
  const chooseMargin = (i: number) => {
    const el = marginRef.current;
    if (!el) { setActiveMargin(i); return; }
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    if (span <= 0) { setActiveMargin(i); return; }
    const top = r.top + window.scrollY;
    window.scrollTo({
      top: top + span * ((i + 0.5) / MARGIN_LINES.length),
      behavior: 'smooth',
    });
  };

  const line = MARGIN_LINES[activeMargin];
  const ROW_H = 78;

  return (
    <div className="relative">
      {/* The night. It sits behind the canvas, so the sky the object stands
          in does not stop at the edge of the object. */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            `radial-gradient(ellipse 130% 85% at 50% 10%, ${NIGHT[0]} 0%, ${NIGHT[1]} 40%, ${NIGHT[2]} 78%, ${NIGHT[3]} 100%)`,
        }}
      />
      {/* TWO PICTURES, ONE FOR EACH SHAPE OF SCREEN (LANDING_SPEC 4; Nihar,
          5 December 2026). The wide one is cut for a landscape window. A phone
          used to be shown that same picture contained inside the hero, so the
          whole word arrived small in a thin band -- and before 13 November it
          was shown it cropped, which kept 29% of the width and left the name
          reading "rgina".

          The phone picture is the word at the width of the screen, in a band
          its own shape, so the element box IS the picture and nothing is
          cropped or letterboxed. `display: contents` on the <picture> keeps it
          out of the layout entirely, so the <img> still positions against the
          hero as it did.

          The two masks are in `index.css`, because the band and the full-bleed
          picture need different ones and an inline style cannot hold a media
          query. */}
      <picture className="contents">
        <source media="(max-width: 640px)" srcSet={HERO_POSTER_PHONE} width={684} height={165} />
        <img
          src={HERO_POSTER}
          alt=""
          aria-hidden="true"
          data-hero-poster
          data-hero-mode={heroMode}
          width={1440}
          height={900}
          fetchPriority="high"
          className="absolute inset-x-0 top-0 w-full aspect-[684/165] object-cover object-top sm:aspect-auto sm:h-screen sm:object-center z-[4] pointer-events-none"
          style={{
            opacity: posterOn ? 1 : 0,
            transition: 'opacity var(--m-dur-reveal) var(--m-ease-enter)',
          }}
        />
      </picture>
      {fieldOn && (
        <Suspense fallback={null}>
          <ParticleField
            sectionIds={OBJECT_SECTIONS}
            launching={launching}
            paused={paused}
            onFirstFrame={() => setFieldDrawn(true)}
            onFreeze={() => setFieldFrozen(true)}
            /* ONE GESTURE, ONE SECTION. The glide owns which formation the
               object is making; the object animates there on its own rather
               than tracking the scroll. Under reduced motion the glide stands
               aside and `still` makes the object arrive at once. */
            section={glideOn ? glide.index : null}
            still={reducedMotion}
          />
        </Suspense>
      )}

      <div className="relative z-10 pointer-events-none">
        {/* ---------------------------------------------------------- */}
        {/* the wordmark, drawn in particles above the words            */}
        {/* ---------------------------------------------------------- */}
        <Block id="hero" side="mid">
          {/* LANDING §2.1, final text. The display and lead steps are the
              landing page's alone (VISUAL_SYSTEM finding 8). "Live models"
              went because it reads as live market data. */}
          {/* CLEAR SPACE UNDER THE PARTICLE WORDMARK (2026-11-12).
              The wordmark is drawn in the canvas behind this column and sat
              ON the eyebrow: two pieces of type, one of them made of dust,
              occupying the same band. The hero's own text starts below the
              wordmark's lower edge now, so each has room of its own. */}
          <div aria-hidden="true" className="h-[22vh] min-h-[120px] max-h-[260px]" data-hero-clear />
          <Eyebrow centred>Source: company filings</Eyebrow>
          <h1
            className="text-display mb-6 mx-auto max-w-[1000px]"
            style={{ ...DISPLAY, color: INK, lineHeight: 1.05, textWrap: 'balance' as any }}
          >
            {/* No full stop here: the red square is the full stop. Written
                out, the line ended on two of them. */}
            Filed numbers. A model you can argue with
            <Mark />
          </h1>
          <p className="text-lead leading-[1.5] mx-auto max-w-[620px]" style={{ color: READ }}>
            Marginalia reads up to {YEARS_IN_WORDS[CLAIMS.historyYears] ?? CLAIMS.historyYears} years of a
            company&rsquo;s own filings, builds the three-statement model and DCF, and shows where every
            figure came from.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={launch}
              data-primary
              className="font-figure text-[15px] font-medium h-12 px-5 border transition-colors"
              style={{ borderColor: RED, background: 'rgba(139,30,30,0.2)', color: INK }}
            >
              Value a listed company
            </button>
            {isShipped('private-company') ? (
              <button
                type="button"
                onClick={launch}
                data-feature="private-company"
                className="font-figure text-[15px] font-medium h-12 px-5 border bg-transparent transition-colors hover:border-ink"
                style={{ borderColor: LINE, color: MUTED }}
              >
                Value a private company
              </button>
            ) : (
              /* LANDING §2.4: while private-company inputs are not shipped,
                 the ghost button is a text link to what is being built. */
              <button
                type="button"
                onClick={() => onScrollTo('beyond')}
                className="font-figure text-[15px] h-12 px-2 bg-transparent underline underline-offset-4 transition-colors hover:text-ink"
                style={{ color: MUTED }}
              >
                What is being built next &darr;
              </button>
            )}
          </div>
          {/* "Scroll to see how it works" removed (LANDING_SPEC finding 4).
              A page that has to ask to be scrolled has not earned the scroll,
              and the section below it already says what it is. */}

          {fieldOn && (
            /* WCAG 2.2.2: the motion can be stopped. 24×24 at the hero's
               lower edge, inside the pointer-events-none column, so it opts
               back in. */
            <button
              type="button"
              data-motion-toggle
              onClick={() => setPaused((v) => !v)}
              aria-pressed={paused}
              aria-label={paused ? 'Play the animation' : 'Pause the animation'}
              className="pointer-events-auto mx-auto mt-4 flex h-6 w-6 items-center justify-center border border-line-control text-muted hover:text-ink"
            >
              <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                {paused ? <path d="M3 2 L10 6 L3 10 Z" fill="currentColor" /> : <path d="M3 2 H5 V10 H3 Z M7 2 H9 V10 H7 Z" fill="currentColor" />}
              </svg>
            </button>
          )}
        </Block>

        {/* 01 — what you can do */}
        <Block id="routes" side="right">
          <Eyebrow n="01">What you can do</Eyebrow>
          <h2 className="text-title mb-8" style={{ ...DISPLAY, color: INK }}>
            Ways in
            <Mark />
          </h2>
          <div className="grid gap-6">
            {ROUTES.map((r) => {
              const shipped = r.feature.status === 'shipped';
              const opens = shipped && r.feature.id === 'listed-company';
              return (
              <button
                key={r.n}
                type="button"
                onClick={opens ? launch : undefined}
                disabled={!opens}
                data-feature={r.feature.id}
                data-feature-status={r.feature.status}
                className={`text-left ${opens ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-figure text-[13px] shrink-0 w-6" style={{ color: QUIET }}>
                    {r.n}
                  </span>
                  <span className="text-[20px] leading-[1.2]" style={{ fontFamily: TYPE.display, fontWeight: 600, color: INK }}>
                    {r.feature.title}
                  </span>
                  {!shipped && (
                    <span className="font-figure text-[13px]" style={{ color: MUTED }}>
                      {statusLabel(r.feature)}
                    </span>
                  )}
                </div>
                <p className="text-[15px] leading-[1.65] mt-2 pl-10" style={{ color: READ }}>
                  {claimFor(r.feature)}
                </p>
              </button>
              );
            })}
          </div>
        </Block>

        {/* 02 — the filings arrive */}
        <Block id="filings" side="left">
          <Eyebrow n="02">Where the numbers come from</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            Five years of accounts, exactly as filed
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            Type a ticker and the site reads the company&rsquo;s own annual
            filings &mdash; income statement, balance sheet, cash flow. Nothing
            is estimated at this stage and nothing is smoothed. What you see is
            what the company reported.
          </p>
          <Readout
            rows={[
              ['What is read', 'the company’s own filings'],
              ['How far back', 'up to five years'],
              ['What is adjusted', 'nothing'],
            ]}
          />
        </Block>

        {/* 03 — the forecast is built */}
        <Block id="forecast" side="right">
          <Eyebrow n="03">The forecast</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            Every forecast line is one assumption you can move
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            Growth, margin, tax rate, capital spending. Each one named on the
            screen, each one yours to change, and every figure underneath it
            recalculating while you watch.
          </p>
          <Readout
            rows={[
              ['What you set', 'growth, margin, tax, capital spending'],
              ['What follows', 'every projected line'],
              ['What is hidden', 'nothing'],
            ]}
          />
        </Block>

        {/* 04 — profit becomes cash */}
        <Block id="cash" side="left">
          <Eyebrow n="04">Profit becomes cash</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            Profit and cash are not the same number
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            Tax comes off, depreciation goes back on, and capital spending and
            the cash tied up in day-to-day trading come out. It is the step most
            summaries skip, and it is the one where the balance sheet has to
            balance in every forecast year. Here it does, and the check is on
            the page.
          </p>
          <Readout
            rows={[
              ['Taken off', 'tax'],
              ['Added back', 'depreciation'],
              ['Taken out', 'capital spending and working capital'],
            ]}
          />
        </Block>

        {/* 05 — the discount */}
        <Block id="discount" side="right">
          <Eyebrow n="05">What it is worth today</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            Every future year, collapsed into one number
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            Cash a company will earn years from now is worth less than cash in
            hand. Discounting spreads those years wide at the base and winds them
            inward, until they meet at a single figure: what the business is
            worth today.
          </p>
          <Readout
            rows={[
              ['At the base', 'every year the company is expected to earn'],
              ['On the way up', 'each year worth a little less than the last'],
              ['At the point', 'what all of it is worth today'],
            ]}
          />
        </Block>

        {/* 06 — three approaches */}
        <Block id="answers" side="left">
          <Eyebrow n="06">Three approaches</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            They do not agree, and they are not supposed to
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            What a business earns, what buyers pay for businesses like it, and
            what it owns outright are three different questions.{' '}
            <span data-feature="three-approaches" data-feature-status={featureById('three-approaches')?.status}>
              {isShipped('three-approaches')
                ? 'All three are run and all three are shown.'
                : 'All three are run; showing them side by side on one chart is being built.'}
            </span>{' '}
            They are not averaged into one tidy
            number, because an average of three different questions answers none
            of them.
          </p>
          <Readout
            rows={[
              ['What it earns', 'its future cash, discounted to today'],
              ['What it would fetch', 'what buyers pay for companies like it'],
              ['What it owns', 'its assets, less what it owes'],
            ]}
          />
        </Block>

        {/* 07 — edit it, then take it away */}
        <Block id="workbench" side="right">
          <Eyebrow n="07">The model is yours</Eyebrow>
          <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
            Change anything on the page, then take the model with you
            <Mark />
          </h2>
          <p className="text-[17px] leading-[1.6] mt-6" style={{ color: READ }}>
            Nothing here is a picture of a model. Every assumption is editable
            and the model rebuilds as you type. When you are done, download it as
            an Excel workbook with the formulas still live &mdash; inputs in one
            colour, formulas in another &mdash; so it opens on somebody
            else&rsquo;s desk and still works.
          </p>
          <Readout
            rows={[
              ['What you can edit', 'every assumption on the page'],
              ['What updates', 'the whole model, as you type'],
              ['What you download', 'a working Excel file, formulas intact'],
            ]}
          />
        </Block>

        {/* 08 — what is being built, said as a plan and not as a claim */}
        <Block id="beyond" side="left">
          <Eyebrow n="08">Being built next</Eyebrow>
          <h2 className="text-title mb-8" style={{ ...DISPLAY, color: INK }}>
            Three more things, and where each one has got to
            <Mark />
          </h2>
          <div className="grid gap-7">
            {NEXT.map((item) => (
              <div key={item.id} data-feature={item.id} data-feature-status={item.status}>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-[20px] leading-[1.2]" style={{ fontFamily: TYPE.display, fontWeight: 600, color: INK }}>
                    {item.title}
                  </span>
                  <span
                    className="font-figure text-[13px]"
                    style={{
                      color: item.status === 'in_build' ? INK : MUTED,
                      fontWeight: item.status === 'in_build' ? 600 : 400,
                    }}
                  >
                    {statusLabel(item)}
                  </span>
                </div>
                <p className="text-[15px] leading-[1.55] mt-2" style={{ color: MUTED }}>
                  {claimFor(item)}
                </p>
              </div>
            ))}
          </div>
        </Block>

        {/* and then it lets go.
            This section is deliberately long and the quote is pinned inside
            it, so the object has the whole of it to come apart in. Given a
            single screen the dispersal was over before the reader had
            finished the first line. */}
        {/* 190vh for one sentence and its attribution: about two and a half
            screens, most of it empty, to show a dispersal that does not read
            on either width. The sentence stays; the emptiness does not. */}
        {/* NOT A FLEX CONTAINER. Giving this section `flex items-center` on
            16 November made its sticky child a FLEX ITEM, and a flex item
            with no width sizes to its contents -- so the pinned pane stopped
            spanning the section and the quote, centred inside that shrunken
            pane, sat in the left third of the screen with the right side
            empty. The child pins and centres itself; the section only has to
            be tall enough to pin within. */}
        <section id="letgo" className="relative min-h-[100svh]">
          {/* A scrim across the whole section would dim the dispersal, which
              is the one thing this section exists to show. The only shading
              is a soft pool behind the quote, and it travels with it. */}
          <div
            className="absolute inset-x-0 bottom-0 h-[58vh] -z-10 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(9,9,11,.96) 0%, rgba(9,9,11,.52) 42%, rgba(9,9,11,0) 100%)',
            }}
          />
          <div className="sticky top-0 w-full h-[100svh] flex items-center justify-center">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  /* A POOL, NOT A LID (18 Nov 2026). At .95 in the middle this
                     blotted out the very thing the section exists to show: the
                     burst passes straight through the centre of the screen, and
                     an almost opaque ellipse sat over it. Lightened until the
                     quote still reads against moving points but the flight is
                     visible through it. */
                  'radial-gradient(ellipse 40rem 13rem at 50% 50%, rgba(9,9,11,.72) 0%, rgba(9,9,11,.54) 38%, rgba(9,9,11,.24) 64%, rgba(9,9,11,0) 84%)',
              }}
            />
            <div className="relative w-full max-w-[42rem] mx-auto px-6 sm:px-10 lg:px-16 text-center pointer-events-auto">
              <Eyebrow centred>And then it lets go</Eyebrow>
              <p
                className="font-serif italic text-[20px] leading-[1.45]"
                style={{ color: INK }}
              >
                &ldquo;It is better to be vaguely right than exactly wrong.&rdquo;
              </p>
              {/* THE CREDIT READS AS THE OWNER SET IT (Nihar, 16 November
                  2026, second decision): the name alone, with "Attributed to"
                  removed. The evidence is not lost -- LANDING_SPEC decision 1
                  records that the line traces to Carveth Read's `Logic`
                  (1898) ch. 22 and that Oxford Reference calls the Keynes
                  attribution often wrong -- so anyone who revisits this can
                  see what was known when the decision was taken. */}
              <p className="font-figure text-[13px] mt-4" style={{ color: MUTED }}>
                John Maynard Keynes
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================ */}
      {/* Below here the object has gone and the page is read normally. */}
      {/* The panel is pulled up over the last section so that it rises  */}
      {/* across the object as you scroll rather than following it — the */}
      {/* moment the page changes register from being shown to reading.  */}
      {/* No overflow:hidden on this wrapper: it would make itself the   */}
      {/* scroll container for everything inside and break the pinned    */}
      {/* section further down.                                          */}
      {/* ============================================================ */}
      {/* THE CREAM BAND NO LONGER CLIMBS OVER THE QUOTE. Pulling it up 16vh
          was a device from when the sections were one long scroll: the panel
          rose across the object as you went. With each shape section holding
          a whole screen it simply ate the bottom sixth of the one screen the
          dispersal has to happen on, so the burst flew out behind a sheet of
          paper. */}
      <div className="relative z-10" style={{ background: '#0B0B0D' }}>
        {/* 09 — coverage, counted up on arrival */}
        <section
          id="numbers"
          data-ground="paper"
          className="w-full"
          style={{
            background: PAPER.ground,
            /* THE ONE ROUNDED THING ON THE SITE (Nihar, 16 November 2026).
               DESIGN.md's form language is square -- "a ruled sheet, not a
               card deck" -- and this is a NAMED EXCEPTION to it, recorded in
               DESIGN.md under "The one exception" and allowed by name in
               verify:craft. The cream band is where the page changes
               register from being shown to being read, and the owner wants
               that edge to read as a sheet laid over the dark, not as a
               butt join. No shadow comes back with it: the radius is the
               whole exception. */
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            overflow: 'hidden',
          }}
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 lg:pt-28 pb-10 lg:pb-12">
            {/* MUTED, SENTENCE CASE, UNNUMBERED (2026-11-12). The number
                "09" counts sections of a page a reader never agreed to read in
                order, and an accent-coloured rule drew the eye to a label
                rather than to the figures under it. */}
            <p className="font-figure text-[13px] mb-10" style={{ color: PAPER.quiet }}>
              Coverage
            </p>
            {/* THE GRID FITS WHAT THERE IS. A fixed three-column grid left a
                third of the section empty whenever a stat was withheld, and
                the count was withheld on the live site — so the page showed a
                wide blank where its headline figure belongs. The columns are
                the number of stats, capped at three. */}
            {/* ONE ROW AT 1440, TWO BY TWO ON A PHONE (Nihar, 16 Nov 2026).
                The columns are the number of stats, so a withheld figure
                closes the row up rather than leaving the wide blank that
                shipped in November. */}
            <div
              className={`grid gap-y-12 gap-x-8 ${
                STATS.length >= 4
                  ? 'grid-cols-2 lg:grid-cols-4'
                  : STATS.length === 3
                    ? 'grid-cols-2 lg:grid-cols-3'
                    : STATS.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 max-w-[42rem]'
              }`}
              data-coverage-stats={STATS.length}
            >
              {STATS.map((s) => (
                <div key={s.key} data-stat={s.key}>
                  {/* ONE TYPE STYLE FOR ALL FOUR FIGURES, and it is the
                      FIGURE face, not Newsreader. The container used to set
                      `DISPLAY` -- Newsreader at weight 800 -- which every
                      numeral inherited except "6,900+", whose own span set
                      the figure face and so stood out as a different, lighter
                      letterform beside three heavy ones. Setting the figure
                      face here settles that AND keeps LANDING_SPEC checklist
                      13, "no Newsreader on a number", which the band had been
                      breaking since it was written.

                      AND ALL FOUR COUNT UP. The companies tile printed a
                      finished label while its three neighbours animated, so
                      one number in four sat still. It counts to the rounded
                      figure it prints, from `coverageCountParts`, so there is
                      no second rounding rule to drift. */}
                  <div className="font-figure text-hero leading-none" style={{ color: PAPER.ink }}>
                    <CountUp to={s.to} suffix={s.suffix} />
                  </div>
                  {/* SENTENCE CASE, NOT TRACKED CAPITALS. Uppercase tracked
                      labels are on the VISUAL_SYSTEM Avoid list by name. */}
                  <div className="font-figure text-[13px] mt-4" style={{ color: PAPER.ink }}>
                    {s.label}
                  </div>
                  {s.detail ? (
                    <div className="font-figure text-[13px] mt-2 leading-[1.5]" style={{ color: PAPER.quiet }}>
                      {s.detail}
                    </div>
                  ) : null}
                  <div className="font-figure text-[13px] mt-1 leading-[1.5]" data-stat-source style={{ color: PAPER.quiet }}>
                    {s.source}
                  </div>
                  {/* THE NAMES, FOR THE READER WHO WANTS THEM. Twenty-six
                      exchange names set as a comma run were three lines of
                      the busiest text on the page, answering a question
                      ("is mine here?") in the hardest possible form. They
                      open on demand. The control carries the 24x24 hit area
                      the landing spec's decision line sets, and 44x44 on a
                      coarse pointer. */}
                  {s.names?.length ? (
                    <div className="mt-2">
                      <button
                        type="button"
                        data-stat-names={s.key}
                        aria-expanded={openNames === s.key}
                        onClick={() => setOpenNames(openNames === s.key ? null : s.key)}
                        className="font-figure text-[13px] underline underline-offset-2 h-6 min-w-6 pointer-coarse:h-11 px-1 -mx-1 cursor-pointer"
                        style={{ color: PAPER.quiet }}
                      >
                        {openNames === s.key ? 'Hide the names' : 'Which ones?'}
                      </button>
                      {openNames === s.key ? (
                        <p className="font-figure text-[13px] mt-2 leading-[1.6]" style={{ color: PAPER.quiet }}>
                          {s.names.join(' · ')}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10 — every figure has a source. Pinned: the screen holds still
                and only the note changes. */}
        <section
          id="in-the-margin"
          data-ground="paper"
          ref={marginRef}
          className="relative w-full"
          style={{
            background: PAPER.ground,
            // THE SCRUB IS THE SCROLL DISTANCE PER ROW, not decoration, so it
            // is shortened rather than dropped: 62vh a row meant roughly a
            // screen of scrolling to advance one line of a four-line table.
            // 30vh is still a deliberate step and costs half the page.
            height: `calc(100vh + ${MARGIN_LINES.length * 30}vh)`,
          }}
        >
          {/* Top-aligned, not centred. Centred in a full screen it left a
              blank run of cream between the coverage figures and this
              heading that read as the page having stopped. The padding is
              only what it takes to clear the fixed header. */}
          <div className="sticky top-0 h-screen flex items-start overflow-hidden">
            <div className="w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-16 pt-24">
              <p
                className="font-figure text-[12px] tracking-[0.22em] uppercase mb-5 flex items-center gap-3"
                style={{ color: PAPER.accentText }}
              >
                <span className="h-px w-8" style={{ background: RED }} />
                10 &middot; In the margin
              </p>
              <h2
                className="text-title mb-10 lg:mb-14 max-w-[18ch]"
                style={{ ...DISPLAY, color: PAPER.ink }}
              >
                Every figure has a source
                <Mark />
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-0">
                <div>
                  {/* IT SAYS WHOSE FIGURES THESE ARE. "Sample output" over
                      four invented numbers was the weakest evidence on the
                      page sitting directly under its strongest promise. */}
                  <div className="font-figure text-[13px] mb-5" style={{ color: PAPER.quiet }}>
                    {MARGIN_SNAPSHOT.company} ({MARGIN_SNAPSHOT.ticker}) · {MARGIN_SNAPSHOT.periods} ·{' '}
                    {MARGIN_SNAPSHOT.unit}
                  </div>
                  <div className="relative border-t" style={{ borderColor: PAPER.line }}>
                    {MARGIN_LINES.map((item, i) => {
                      const on = i === activeMargin;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => chooseMargin(i)}
                          className="w-full text-left flex items-baseline justify-between border-b px-1 transition-colors"
                          style={{
                            borderColor: PAPER.line,
                            height: ROW_H,
                            /* THE SELECTED ROW IS MARKED BY ITS RULE AND ITS
                               WEIGHT, NOT BY A PINK WASH. One red on this site,
                               and it belongs to the one thing to do -- not to
                               whichever row a scroll position happens to be on. */
                            background: 'transparent',
                          }}
                        >
                          <span className="font-figure text-[14px]" style={{ color: on ? PAPER.ink : PAPER.quiet }}>
                            {item.label}
                          </span>
                          <span
                            className="font-figure text-section tabular-nums"
                            /* A FIGURE IS ALWAYS INK (DESIGN.md C16). A filed
                               number printed in the accent reads as a flag on
                               the number itself. */
                            style={{ color: PAPER.ink, opacity: on ? 1 : 0.55 }}
                          >
                            {item.figure}
                          </span>
                        </button>
                      );
                    })}
                    <div
                      className="hidden lg:block absolute h-px pointer-events-none transition-all duration-500"
                      style={{
                        background: RED,
                        left: '100%',
                        width: 72,
                        top: activeMargin * ROW_H + ROW_H / 2,
                      }}
                    />
                  </div>
                </div>

                <div className="lg:pl-28 lg:pt-16">
                  {/* THE LABEL IS NOT ACCENT-TEXT. Nine accent words sat in
                      one viewport here against a budget of five
                      (VISUAL_SYSTEM 3.1), and a row label is not the one
                      thing to do on the screen. */}
                  <div className="font-figure text-[13px] mb-4" style={{ color: PAPER.quiet }}>
                    {line.label}
                  </div>
                  {/* THE DEFINITION IS SET IN THE BODY FACE. It was Newsreader,
                      which is outside the pairing rule: the serif carries
                      titles, not prose (LANDING_SPEC 3.2). */}
                  <p className="text-[20px] leading-[1.5] max-w-[30ch]" style={{ color: PAPER.ink }}>
                    {line.note}
                  </p>
                  {/* AND THE FIVE YEARS BEHIND THE ONE FIGURE, so the number
                      beside the row is not the only thing a reader is given. */}
                  <div
                    className="font-figure text-[13px] tabular-nums mt-5 pt-4 border-t"
                    style={{ color: PAPER.read, borderColor: PAPER.line }}
                  >
                    {line.years}
                  </div>
                  <div className="font-figure text-[13px] mt-2" style={{ color: PAPER.quiet }}>
                    {line.source} · {MARGIN_SNAPSHOT.source}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <MarginNotesSection onOpenNotes={onOpenNotes} />

        {children}

        {/* Final call to action */}
        <section
          id="open"
          className="w-full"
          style={{
            background: '#0B0B0D',

          }}
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-16 py-24 lg:py-32 flex flex-col items-center text-center">
            <h2 className="text-title" style={{ ...DISPLAY, color: INK }}>
              Open a company
              <Mark />
            </h2>
            <div className="mt-12 flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                onClick={onOpenCompany}
                className="font-figure text-[12px] tracking-[0.16em] uppercase px-6 py-3.5 border"
                style={{ borderColor: RED, background: 'rgba(139,30,30,0.22)', color: INK }}
              >
                Value a listed company
              </button>
              <button
                type="button"
                /* CALLED WITH NOTHING, not with the click. `onOpenNotes` takes
                   an optional note key and React hands an onClick handler its
                   MouseEvent as the first argument, so passing the function
                   directly stored a synthetic event in `noteKey` where a string
                   or null belongs. The notes screen guards its lookup, so it
                   opened the first note either way and nothing showed —
                   a latent bug the typecheck could not see (`KI-28`). */
                onClick={() => onOpenNotes()}
                className="font-figure text-[12px] tracking-[0.16em] uppercase px-6 py-3.5 border bg-transparent hover:border-[#8B1E1E] transition-colors"
                style={{ borderColor: LINE, color: MUTED }}
              >
                Read the margin notes
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LandingPage;