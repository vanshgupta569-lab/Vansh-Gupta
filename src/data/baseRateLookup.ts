// FILE: src/data/baseRateLookup.ts
//
// HOW OFTEN DID COMPANIES LIKE THIS ONE GROW THIS FAST? (build step 5, job D4;
// `docs/BASE_RATE_SPEC.md`, `docs/STEP5_BUILD_PLAN.md` §4.)
//
// A fact about a group's history, never a forecast for this company and never
// a verdict on the assumption. Everything the sentence on screen needs comes
// back from here, so the words cannot say more than the table does:
//
//   - THE GROUP IS FIXED IN ADVANCE: the company's starting-revenue band, five
//     years, nominal (rule 8). It is never chosen by the answer.
//   - THE DENOMINATOR IS ALWAYS THERE (rule 5), counted in five-year PERIODS,
//     not companies, because one company with a long record supplies one
//     period for each starting year (rule 13). The distinct companies behind
//     them are returned beside it.
//   - BELOW 30 PERIODS THERE IS NO NUMBER (rule 12): "too few comparable
//     companies" instead.
//   - A COMPANY OUTSIDE THE TABLE'S UNIVERSE NEVER GETS ITS FIGURE (rule 3):
//     "not yet available", unless the reader asks for the US group, in which
//     case the result says it is a US reference group.
//
// The table is passed in rather than imported, so the screen can load its
// 190KB only when it is needed and the suite can test the rules on a table it
// builds itself.

/** Rule 12, DECIDED at 30 and documented in BASE_RATE_SPEC. */
export const MINIMUM_PERIODS = 30;

/** The default the group is fixed at (rule 8): five years, nominal. */
export const DEFAULT_HORIZON = 5;
export const DEFAULT_BASIS = 'nominal' as const;

export interface BaseRateCell {
  n: number;
  companies: number;
  firstStart: number;
  lastEnd: number;
  dist: [number, number][];
}

export interface BaseRateTable {
  builtAt: string;
  universe: string;
  bands: string[];
  table: Record<'nominal' | 'real', Record<string, BaseRateCell>>;
}

export interface BaseRateQuery {
  /** Where the company's figures come from, and in what currency. */
  source: string | null;
  currency: string | null;
  country?: string | null;
  /** The last reported year's revenue, in US dollars (not millions). */
  startRevenueUsd: number | null;
  /** The model's own five-year revenue growth, as a fraction (0.073 = 7.3%). */
  cagr: number | null;
  /** The reader asked for the US group for a company outside it (rule 3). */
  useUsReference?: boolean;
}

export type BaseRateResult =
  | {
      kind: 'rate';
      reference: boolean;
      band: string;
      horizon: number;
      basis: 'nominal' | 'real';
      /** The threshold counted against, on the table's tenth-of-a-point grid. */
      threshold: number;
      x: number;
      n: number;
      companies: number;
      firstStart: number;
      lastEnd: number;
      share: number;
      /** 95% Wilson interval for the share (rule 12). */
      interval: [number, number];
      builtAt: string;
    }
  | { kind: 'tooFew'; reference: boolean; band: string; horizon: number; n: number; builtAt: string }
  | { kind: 'notAvailable'; message: string }
  | { kind: 'noAnswer'; message: string };

export const BAND_LIMITS: [string, number][] = [
  ['under $0.5bn', 0.5e9],
  ['$0.5bn–$2bn', 2e9],
  ['$2bn–$5bn', 5e9],
  ['$5bn–$25bn', 25e9],
  ['$25bn and above', Infinity],
];

/** The band a starting revenue falls in — the only thing that picks the group. */
export function bandFor(revenueUsd: number): string {
  return BAND_LIMITS.find(([, below]) => revenueUsd < below)![0];
}

/** Is this company inside the table's universe: an SEC filer reporting in USD? */
export function inUsUniverse(q: Pick<BaseRateQuery, 'source' | 'currency'>): boolean {
  return q.source === 'SEC EDGAR' && q.currency === 'USD';
}

/** 95% Wilson score interval for x successes in n. */
export function wilson(x: number, n: number, z = 1.959964): [number, number] {
  const p = x / n;
  const z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

export function baseRateFor(t: BaseRateTable, q: BaseRateQuery): BaseRateResult {
  const us = inUsUniverse(q);
  if (!us && !q.useUsReference) {
    const where = q.country ? q.country : q.currency ? `companies reporting in ${q.currency}` : 'this market';
    return { kind: 'notAvailable', message: `Base rates for ${where} are not yet available.` };
  }
  if (!us && q.currency !== 'USD') {
    return {
      kind: 'noAnswer',
      message: `No US reference group: the revenue is in ${q.currency ?? 'another currency'}, and placing it in a US size band would need an exchange rate the table does not use.`,
    };
  }
  if (typeof q.startRevenueUsd !== 'number' || !isFinite(q.startRevenueUsd) || q.startRevenueUsd <= 0) {
    return { kind: 'noAnswer', message: 'No base rate: the last reported revenue is not a positive figure.' };
  }
  if (typeof q.cagr !== 'number' || !isFinite(q.cagr)) {
    return { kind: 'noAnswer', message: 'No base rate: the model has no five-year revenue forecast to compare.' };
  }
  const band = bandFor(q.startRevenueUsd);
  const cell = t.table[DEFAULT_BASIS]?.[`${DEFAULT_HORIZON}y|${band}`];
  const reference = !us;
  if (!cell || cell.n < MINIMUM_PERIODS) {
    return { kind: 'tooFew', reference, band, horizon: DEFAULT_HORIZON, n: cell?.n ?? 0, builtAt: t.builtAt };
  }
  // The threshold is the model's growth to the tenth of a point the screen
  // prints it at, so the sentence states exactly the rate that was counted.
  const step = Math.round(q.cagr * 1000);
  const x = cell.dist.filter(([s]) => s >= step).reduce((sum, [, c]) => sum + c, 0);
  return {
    kind: 'rate',
    reference,
    band,
    horizon: DEFAULT_HORIZON,
    basis: DEFAULT_BASIS,
    threshold: step / 1000,
    x,
    n: cell.n,
    companies: cell.companies,
    firstStart: cell.firstStart,
    lastEnd: cell.lastEnd,
    share: x / cell.n,
    interval: wilson(x, cell.n),
    builtAt: t.builtAt,
  };
}

/** The model's five-year revenue growth, read off the engine's forecast. */
export function modelCagr(revenue: (number | null)[] | undefined, nH: number, horizon = DEFAULT_HORIZON): number | null {
  const from = revenue?.[nH - 1];
  const to = revenue?.[nH - 1 + horizon];
  if (typeof from !== 'number' || typeof to !== 'number' || !(from > 0) || !(to > 0)) return null;
  return Math.pow(to / from, 1 / horizon) - 1;
}

/**
 * WORDS A BASE RATE MAY NOT USE (BASE_RATE_SPEC rule 15): it reports how
 * often something happened, never whether this assumption is reasonable. Held
 * on top of the site-wide advice list (`BANNED_WORDS` in `screener.ts`).
 */
export const BASE_RATE_VERDICT_WORDS = ['unrealistic', 'should', 'likely', 'aggressive'];

/**
 * ALLOWED ON THE METHOD PAGE ONLY (Nihar, 22 December 2026), where they are
 * named in order to say the page does not make that judgement. Never on the
 * valuation screen.
 */
export const METHOD_PAGE_ALLOWED_WORDS = ['unrealistic', 'aggressive', 'cautious'];

/** The method page, which the panel links to. */
export const METHOD_PAGE_SLUG = 'how-often-companies-grow-this-fast';

const pct1 = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v * 100).toFixed(1)}%`;
const num = (v: number) => v.toLocaleString('en-US');
const YEARS: Record<number, string> = { 3: 'three', 5: 'five', 10: 'ten' };

export interface BaseRateWords {
  /** Set only for a US reference group the reader asked for (rule 3). */
  label: string | null;
  /** The model's own growth, stated first so the comparison is visible. */
  model: string | null;
  /** "X of N", as numbers, for the screen to set large. */
  count: { x: number; n: number } | null;
  /** Everything else, in reading order. */
  lines: string[];
}

/** Every word the panel shows, from one place, so the suite can read it all. */
export function describeBaseRate(r: BaseRateResult, cagr: number | null): BaseRateWords {
  const model =
    typeof cagr === 'number' && isFinite(cagr)
      ? `This model grows revenue ${pct1(Math.round(cagr * 1000) / 1000)} a year over its five forecast years.`
      : null;
  if (r.kind === 'notAvailable' || r.kind === 'noAnswer') return { label: null, model, count: null, lines: [r.message] };
  const group = `US companies whose revenue was ${r.band} at the start`;
  const label = r.reference
    ? 'US reference group, shown because you asked: this company is not in it, because the table holds US filers reporting in dollars.'
    : null;
  if (r.kind === 'tooFew') {
    return {
      label,
      model,
      count: null,
      lines: [
        `${group}: too few comparable periods to give a figure — ${num(r.n)} in this group, and at least ${MINIMUM_PERIODS} are needed.`,
      ],
    };
  }
  const built = new Date(r.builtAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return {
    label,
    model,
    count: { x: r.x, n: r.n },
    lines: [
      `${YEARS[r.horizon] ?? r.horizon}-year periods in which ${group} grew revenue ${pct1(r.threshold)} a year or more, before inflation, ${r.firstStart}–${r.lastEnd}.`,
      `The ${num(r.n)} periods come from ${num(r.companies)} companies: a company with a long record supplies one period for each year it could start from.`,
      `Allowing for the size of the group, the share lies between ${pct1(r.interval[0])} and ${pct1(r.interval[1])} (a 95% Wilson interval).`,
      'This is how often other companies did it, not a forecast for this one. And growth is not value: it adds value only when it earns more than it costs.',
      'Reported revenue includes acquisitions; nothing here is adjusted for them.',
      `From SEC filings, table built ${built}.`,
    ],
  };
}

export default { baseRateFor, bandFor, inUsUniverse, wilson, modelCagr, describeBaseRate, MINIMUM_PERIODS };
