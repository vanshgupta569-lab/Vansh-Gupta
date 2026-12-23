// FILE: verify/summarySheet.mts
//
// THE WORKBOOK'S VALUATION SUMMARY (build step 5, job B6), checked from the
// file itself.
//
// Two claims, both read off the workbook as recalculated by HyperFormula — the
// formulas in the file, not the code that wrote them:
//
// 1. EACH ROW RECALCULATES TO THE SCREEN'S FIGURE. The expected value is what
//    the valuation screen shows, computed the way the screen computes it
//    (`valuationSummary`, the function the page reads), and compared with
//    what the sheet's formulas produce. Names and the overlap sentence too.
//
// 2. THE FIRST EDIT MOVES THE ROWS (KI-4). A row pasted with the engine's
//    answer is right when the file opens, so a comparison at rest cannot tell
//    a formula from a copy. Each approach's driving input is edited in the
//    workbook — the discount rate on the DCF sheet, every peer multiple, total
//    liabilities — and the row it feeds must move while the rows it does not
//    feed stay where they were.
//
//    The discount rate is typed over to the rate one step up the engine's own
//    sensitivity grid, and the income rows must then land on the ENGINE'S
//    figures at that rate, not merely move: a formula that carried the old rate
//    as a pasted number in one place and a link in another would still move,
//    to the wrong value.
//
// THE PEER SET IS A TEST FIXTURE. The saved payloads carry no peers, so seven
// made-up peers at known multiples stand in for the set the screen would
// fetch. They exist only here and never reach the site.

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..').split(path.sep).join('/');

const { SUMMARY_ROWS, SUMMARY_SHEET } = await import(`file:///${REPO}/src/data/excelSummarySheet.ts`);
const { buildMarketApproach, trailingFiguresFrom } = await import(`file:///${REPO}/src/data/marketApproach.ts`);
const { assetInputsFrom, buildAssetApproach, DEFAULT_RECOVERY } = await import(
  `file:///${REPO}/src/data/assetApproach.ts`
);
const { valuationSummary } = await import(`file:///${REPO}/src/data/valuationSummary.ts`);
const { PERPETUITY_BAND_LABEL, EXIT_BAND_LABEL } = await import(`file:///${REPO}/src/data/companies.ts`);

const isNum = (v: any): v is number => typeof v === 'number' && isFinite(v);

/** Seven peers at 9 to 24 times EBITDA. A fixture: see the head of this file. */
const testPeers = (scale = 1) => ({
  candidates: [9, 10, 12, 14, 16, 20, 24].map((m, i) => ({
    symbol: `TEST${i}`,
    name: `Test peer ${i}`,
    evToEbitda: m * scale,
    evToSales: (m / 5) * scale,
    priceToEarnings: m * 2 * scale,
    selectedByDefault: true,
  })),
});

/**
 * THE PEERS A HUNDRED TIMES DEARER, so the market range sits far above the
 * other two and the "do not overlap" sentence has a case to appear in. With
 * the ordinary set every company's ranges meet, and a sentence only ever seen
 * absent has not been checked at all.
 */
export const APART_SCALE = 100;

/** The market result and the asset inputs a case is exported with, built as the screen builds them. */
export function approachInputsFor(model: any, dcf: any, source: any) {
  const market = buildMarketApproach(testPeers(), trailingFiguresFrom(model, dcf, source), null);
  const marketApart = buildMarketApproach(testPeers(APART_SCALE), trailingFiguresFrom(model, dcf, source), null);
  const found = assetInputsFrom(
    source?.rawStatements,
    model,
    source?.meta?.historicalYears,
    trailingFiguresFrom(model, dcf, source).dilutedShares
  );
  const assetInputs = found ? { ...found, recovery: DEFAULT_RECOVERY, isFinancial: false } : null;
  let asset: any;
  try {
    asset = assetInputs
      ? buildAssetApproach(assetInputs.reported, assetInputs.shares, assetInputs.recovery, assetInputs.isFinancial)
      : undefined;
  } catch {
    asset = undefined;
  }
  return { market, marketApart, assetInputs, asset };
}

export interface SummaryResult {
  problems: string[];
  rows: number;
  edits: number;
  /** Workbooks where the peers were moved apart and the sentence had to appear. */
  apart: number;
  /** Income rows compared with the engine's own figures after the rate edit. */
  landed: number;
}

/**
 * @param hf        the workbook, recalculated. It is EDITED here, so call this last.
 * @param expected  the rows the screen shows, `{label, low, point, high}` by approach
 * @param overlap   the screen's overlap sentence, null for none, undefined where
 *                  the screen's sentence is not known (the curated file)
 */
export function checkSummarySheet(
  ticker: string,
  hf: any,
  sheets: Record<string, any[][]>,
  expected: { perp?: any; exit?: any; market?: any; asset?: any },
  overlap: string | null | undefined,
  atHigherRate?: { wacc: number; perp?: any; exit?: any } | null,
  apartOverlap?: string | null
): SummaryResult {
  const problems: string[] = [];
  const id = hf.getSheetId(SUMMARY_SHEET);
  if (id === undefined) return { problems: [`${ticker}: the workbook has no ${SUMMARY_SHEET} sheet`], rows: 0, edits: 0, landed: 0, apart: 0 };
  const get = (row: number, col: number) => hf.getCellValue({ sheet: id, row: row - 1, col: col - 1 });
  const S = SUMMARY_ROWS;
  const ROWS = { perp: S.perp, exit: S.exit, market: S.market, asset: S.asset } as const;
  const read = () =>
    Object.fromEntries(
      Object.entries(ROWS).map(([k, row]) => [k, { label: get(row, 3), low: get(row, 5), point: get(row, 6), high: get(row, 7) }])
    ) as Record<keyof typeof ROWS, any>;

  // ---- 1. AT REST, EACH ROW IS THE SCREEN'S ----------------------------
  const before = read();
  let rows = 0;
  const near = (a: any, b: number, tol: number) => isNum(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  for (const key of Object.keys(ROWS) as (keyof typeof ROWS)[]) {
    const want = expected[key];
    const got = before[key];
    if (!want) {
      if ([got.low, got.point, got.high].some(isNum)) {
        problems.push(`${ticker}: the ${key} row carries a figure the screen does not show (${got.low}, ${got.point}, ${got.high})`);
      }
      continue;
    }
    rows++;
    if (got.label !== want.label) problems.push(`${ticker}: the ${key} row is named "${got.label}", the screen "${want.label}"`);
    if (!near(got.low, want.low, 1e-9)) problems.push(`${ticker}: ${key} low ${got.low} in the file, ${want.low} on the screen`);
    if (!near(got.high, want.high, 1e-9)) problems.push(`${ticker}: ${key} high ${got.high} in the file, ${want.high} on the screen`);
    // The screen rounds its income points to the cent; the file carries them whole.
    if (isNum(want.point)) {
      if (!isNum(got.point) || Math.abs(got.point - want.point) > 0.005 + 1e-9 * Math.abs(want.point)) {
        problems.push(`${ticker}: ${key} point ${got.point} in the file, ${want.point} on the screen`);
      }
    } else if (isNum(got.point)) {
      problems.push(`${ticker}: ${key} has a point (${got.point}) where the screen draws none`);
    }
  }
  const note = get(S.overlap, 3);
  if (overlap !== undefined && (note || null) !== overlap) {
    problems.push(`${ticker}: the overlap sentence reads "${note}", the screen "${overlap ?? ''}"`);
  }

  // ---- 2. THE FIRST EDIT MOVES WHAT IT FEEDS AND NOTHING ELSE ------------
  //
  // Each edit is made, read, and undone, so the next starts from rest.
  let edits = 0;
  let landed = 0;
  const same = (a: any, b: any) => (isNum(a) && isNum(b) ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)) : a === b);
  // MOVED MEANS NOT WHAT IT WAS. A pasted figure is exactly what it was; a
  // formula may also go blank, as the asset point does where the edit lets a
  // second measure through and the row becomes a range with no point.
  const moved = (a: any, b: any) => !same(a, b);
  // Several cells at once where one approach's figures come from several
  // inputs: every figure the row prints has to move, or one pasted figure
  // among formulas would pass.
  const edit = (
    what: string,
    sheet: string,
    cells: [number, number][],
    to: (v: number) => number,
    feeds: (keyof typeof ROWS)[],
    landsOn?: { perp?: any; exit?: any }
  ) => {
    const sid = hf.getSheetId(sheet);
    const undo: [number, number, any][] = [];
    for (const [row, col] of cells) {
      const was = hf.getCellValue({ sheet: sid, row, col });
      if (!isNum(was)) continue;
      undo.push([row, col, hf.getCellSerialized({ sheet: sid, row, col })]);
      hf.setCellContents({ sheet: sid, row, col }, [[to(was)]]);
    }
    if (!undo.length) {
      problems.push(`${ticker}: ${what} holds no number in the file, so it cannot be edited`);
      return;
    }
    const after = read();
    for (const key of Object.keys(ROWS) as (keyof typeof ROWS)[]) {
      if (!expected[key]) continue;
      for (const part of ['low', 'point', 'high'] as const) {
        const a = after[key][part];
        const b = before[key][part];
        if (!isNum(b)) continue;
        if (feeds.includes(key) && !moved(a, b)) {
          problems.push(`${ticker}: editing ${what} did not move the ${key} ${part} (${b} before, ${a} after) — a pasted value, not a formula`);
        }
        if (!feeds.includes(key) && !same(a, b)) {
          problems.push(`${ticker}: editing ${what} moved the ${key} ${part}, which it does not feed (${b} to ${a})`);
        }
      }
    }
    // Where the engine says where the rows should land, they must land there.
    for (const key of ['perp', 'exit'] as const) {
      const want = landsOn?.[key];
      if (!want) continue;
      landed++;
      const got = after[key];
      for (const part of ['low', 'point', 'high'] as const) {
        if (!near(got[part], want[part], 1e-9)) {
          problems.push(`${ticker}: after ${what}, the ${key} ${part} is ${got[part]} in the file and ${want[part]} in the engine`);
        }
      }
    }
    for (const [row, col, v] of undo) hf.setCellContents({ sheet: sid, row, col }, [[v]]);
    edits++;
  };

  const rowLabelled = (sheet: string, re: RegExp) => (sheets[sheet] || []).findIndex((r) => re.test(String(r?.[2] ?? '')));
  const wacc = rowLabelled('DCFModel', /^Weighted average cost of capital$/);
  if (wacc < 0) problems.push(`${ticker}: the DCF sheet has no row labelled "Weighted average cost of capital"`);
  else if (expected.perp || expected.exit) {
    // Typed over the formula, as a reader who wants a different rate would.
    edit(
      'the discount rate on the DCF sheet',
      'DCFModel',
      [[wacc, 4]],
      (v) => (atHigherRate ? atHigherRate.wacc : v + 0.01),
      ['perp', 'exit'],
      atHigherRate ?? undefined
    );
  }
  if (expected.market) {
    // Every peer multiple a tenth higher: each implied value moves, so the
    // low, the median and the high all must.
    const cells = S.multiples.flatMap((r: number) => [4, 5, 6].map((c) => [r - 1, c] as [number, number]));
    edit('the peers\u2019 multiples', SUMMARY_SHEET, cells, (v) => v * 1.1, ['market']);
  }
  if (expected.asset) {
    // Total liabilities, because every measure subtracts them; total assets
    // would leave net current asset value where it was.
    edit('total liabilities', SUMMARY_SHEET, [[S.totalLiabilities - 1, 5]], (v) => v * 0.9, ['asset']);
  }
  // THE SENTENCE, MADE TO APPEAR. Every peer multiple a hundred times higher,
  // and the sentence must then read as the screen's function reads it for the
  // same peers.
  let apart = 0;
  if (expected.market && apartOverlap !== undefined) {
    const sid = hf.getSheetId(SUMMARY_SHEET);
    const cells = S.multiples.flatMap((r: number) => [4, 5, 6].map((c) => [r - 1, c] as [number, number]));
    const undo: [number, number, any][] = [];
    for (const [row, col] of cells) {
      const was = hf.getCellValue({ sheet: sid, row, col });
      if (!isNum(was)) continue;
      undo.push([row, col, hf.getCellSerialized({ sheet: sid, row, col })]);
      hf.setCellContents({ sheet: sid, row, col }, [[was * APART_SCALE]]);
    }
    const shown = get(S.overlap, 3) || null;
    if (shown !== apartOverlap) {
      problems.push(`${ticker}: with the peers moved apart the sentence reads "${shown ?? ''}", the screen "${apartOverlap ?? ''}"`);
    }
    if (apartOverlap) apart++;
    for (const [row, col, v] of undo) hf.setCellContents({ sheet: sid, row, col }, [[v]]);
  }
  return { problems, rows, edits, landed, apart };
}

/**
 * The rows the screen shows for this case, from the screen's own function.
 *
 * The curated Apple file is a data file rather than a company record, and the
 * screen's `valuationSummary` rebuilds the model from a record, so for it the
 * income rows are read off its DCF's sensitivity grid exactly as
 * `valuationBandsFor` reads them: the base discount rate's row, the positive
 * values, lowest and highest, and the method's own value as the point.
 */
export function expectedRows(
  c: { source: any; dcf: any; drivers?: any; curated?: boolean },
  market: any,
  asset: any,
  marketApart?: any
): {
  rows: { perp?: any; exit?: any; market?: any; asset?: any };
  overlap: string | null | undefined;
  atHigherRate: { wacc: number; perp?: any; exit?: any } | null;
  /** The screen's sentence with the peers moved apart; undefined for the curated file. */
  apartOverlap: string | null | undefined;
} {
  const summary = c.curated
    ? valuationSummary(null, {} as any, null, market, asset)
    : valuationSummary(c.source, c.drivers, c.dcf.marketPrice, market, asset);
  const pick = (re: RegExp) => summary.fieldBands.find((b: any) => re.test(b.label)) ?? undefined;
  const rows: any = {
    perp: pick(/perpetuity/i),
    exit: pick(/exit multiple/i),
    market: summary.fieldBands.find((b: any) => b.variant === 'market'),
    asset: summary.fieldBands.find((b: any) => b.variant === 'asset'),
  };
  if (c.curated) {
    const grid = c.dcf.sensitivity;
    const mid = Math.floor((grid.perpetuity.length - 1) / 2);
    const clean = (row: number[]) => row.filter((v) => isNum(v) && v > 0);
    const g = clean(grid.perpetuity[mid]);
    const m = clean(grid.exitMultiple[mid]);
    rows.perp = g.length
      ? { label: PERPETUITY_BAND_LABEL, low: Math.min(...g), high: Math.max(...g), point: c.dcf.perpetuity.valuePerShare }
      : undefined;
    rows.exit = m.length
      ? { label: EXIT_BAND_LABEL, low: Math.min(...m), high: Math.max(...m), point: c.dcf.exitMultipleValuation.valuePerShare }
      : undefined;
  }
  // THE ENGINE'S ROWS AT THE HIGHEST DISCOUNT RATE ITS GRID HOLDS: the grid's
  // last row, read exactly as the base row is read for the screen, with the
  // middle column (the base growth, the base multiple) as each point.
  const grid = c.dcf.sensitivity;
  const axis = c.dcf.sensitivityAxes?.wacc;
  let atHigherRate: { wacc: number; perp?: any; exit?: any } | null = null;
  if (grid && Array.isArray(axis) && axis.length) {
    const top = axis.length - 1;
    const rowOf = (cells: number[] | undefined, label: string) => {
      const good = (cells || []).filter((v) => isNum(v) && v > 0);
      const mid = (cells || [])[Math.floor(((cells || []).length - 1) / 2)];
      return good.length && isNum(mid) ? { label, low: Math.min(...good), high: Math.max(...good), point: mid } : undefined;
    };
    atHigherRate = {
      wacc: axis[top],
      perp: rows.perp ? rowOf(grid.perpetuity?.[top], PERPETUITY_BAND_LABEL) : undefined,
      exit: rows.exit ? rowOf(grid.exitMultiple?.[top], EXIT_BAND_LABEL) : undefined,
    };
  }
  // The overlap sentence is only the screen's where the screen saw every row.
  const apartOverlap =
    c.curated || !marketApart
      ? undefined
      : valuationSummary(c.source, c.drivers, c.dcf.marketPrice, marketApart, asset).approaches.overlapNote;
  return { rows, overlap: c.curated ? undefined : summary.approaches.overlapNote, atHigherRate, apartOverlap };
}
