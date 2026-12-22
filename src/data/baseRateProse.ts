// FILE: src/data/baseRateProse.ts
//
// THE BASE-RATE FIGURES IN THE METHOD PAGE'S PROSE, FROM THE TABLE ITSELF
// (build step 5, job D6).
//
// A figure typed into an article is a copy: right the day it is written and
// wrong after the next rebuild, which is the trap `CLAUDE.md` names first. So
// `content/explainers/how-often-companies-grow-this-fast.md` carries
// placeholders, and this fills them from `src/data/baseRates.json` when the
// page is built. A placeholder this does not know stops the build.
//
//   {{base-rate:built}}       the date the table was built
//   {{base-rate:filers}}      filers read from the SEC archive
//   {{base-rate:companies}}   filers that contributed at least one period
//   {{base-rate:periods}}     company-periods behind the table
//   {{base-rate:span}}        "first to last": the years the periods cover
//   {{base-rate:cpi}}         the years the inflation series covers
//   {{base-rate:minimum}}     the fewest periods a group needs for a figure
//   {{base-rate:table:H:B}}   on a line of its own: the table for H years, basis B

import { MINIMUM_PERIODS } from './baseRateLookup';

const pct = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v * 100).toFixed(1)}%`;
const count = (v: number) => v.toLocaleString('en-US');

/** The threshold the method page's table counts at: 15% a year. */
export const METHOD_TABLE_THRESHOLD = 0.15;

function table(t: any, horizon: string, basis: string): string {
  if (!['nominal', 'real'].includes(basis)) throw new Error(`base-rate table: no basis "${basis}"`);
  const rows = (t.bands as string[]).map((band) => {
    const cell = t.table?.[basis]?.[`${horizon}y|${band}`];
    if (!cell) throw new Error(`base-rate table: no ${basis} ${horizon}-year cell for ${band}`);
    const x = cell.atOrAbove[String(METHOD_TABLE_THRESHOLD)];
    const share = cell.median === null ? 'too few periods' : `${pct(x / cell.n)} (${count(x)} of ${count(cell.n)})`;
    const median = cell.median === null ? 'too few periods' : pct(cell.median);
    return `| ${band} | ${count(cell.n)} | ${count(cell.companies)} | ${median} | ${share} |`;
  });
  return [
    `| Starting revenue | Periods | Companies | Median growth a year | Grew ${Math.round(METHOD_TABLE_THRESHOLD * 100)}% a year or more |`,
    '|---|---|---|---|---|',
    ...rows,
  ].join('\n');
}

export function fillBaseRates(markdown: string, t: any): string {
  const cells = ['nominal', 'real'].flatMap((b) => Object.values<any>(t.table?.[b] ?? {}));
  const values: Record<string, string> = {
    built: new Date(t.builtAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    filers: count(t.filersRead),
    companies: count(t.filersUsed),
    periods: count(t.windows),
    span: `${Math.min(...cells.map((c) => c.firstStart))} to ${Math.max(...cells.map((c) => c.lastEnd))}`,
    cpi: String(t.cpiCovers),
    minimum: String(MINIMUM_PERIODS),
  };
  return markdown.replace(/\{\{base-rate:([^}]+)\}\}/g, (_, key: string) => {
    const tableArgs = key.match(/^table:(\d+):(\w+)$/);
    if (tableArgs) return table(t, tableArgs[1], tableArgs[2]);
    if (!(key in values)) throw new Error(`unknown base-rate placeholder "{{base-rate:${key}}}"`);
    return values[key];
  });
}

export default { fillBaseRates, METHOD_TABLE_THRESHOLD };
