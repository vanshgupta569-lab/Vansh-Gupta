// FILE: src/data/excelSummarySheet.ts
//
// Marginalia — Excel export: the Valuation summary sheet (build step 5, job B6)
//
// THE SIDE-BY-SIDE TABLE, IN THE FILE (`VALUATION_SIDE_BY_SIDE_SPEC` rule 12).
// One row per approach — income, market, asset — each with its low, its point
// and its high, shown side by side and never combined (standing decision 4).
//
// EVERY NUMBER ON THIS SHEET IS A FORMULA (KI-4). A low pasted from the
// engine's answer is right when the file opens and wrong on the first edit, so
// nothing here is a copy of a result:
//
//  - The income rows read the DCF sheet. Each flexes one terminal assumption by
//    the engine's own steps (`sensitivitySteps`) with the discount rate held,
//    which is the row of the engine's sensitivity grid the screen reads. Change
//    the discount rate on the DCF sheet and these rows move.
//  - The market row works from the peer multiples the screen used, laid out
//    as inputs, applied to this company's reported figures on the model sheet
//    and bridged with the DCF sheet's own net debt, claims and share count.
//  - The asset row works from the filed balance sheet and the reader's
//    recovery rates, laid out as inputs, by the formulas `assetApproach.ts`
//    uses.
//
// The words are the screen's. Each row's name, the sentence under it and the
// reason a refused approach gives come from `valuationSummary`, the function
// the page itself reads, so the file cannot describe an approach in words the
// page does not use.

import ExcelJS from 'exceljs';
import { buildAssetApproach, RECOVERY_LABELS, type RecoveryRates } from './assetApproach';
import type { MarketApproachResult } from './marketApproach';
import {
  valuationSummary,
  SIDE_BY_SIDE_CAPTION,
  NO_OVERLAP_NOTE,
} from './valuationSummary';
import { PERPETUITY_BAND_LABEL, EXIT_BAND_LABEL } from './companies';

type Sheet = ExcelJS.Worksheet;

const isNum = (v: any): v is number => typeof v === 'number' && isFinite(v);

/** What the screen's asset approach is built from (`assetInputsFrom`), with the reader's rates. */
export interface AssetInputs {
  reported: any;
  shares: number | null;
  recovery: RecoveryRates;
  isFinancial: boolean;
}

export const SUMMARY_SHEET = 'Valuation summary';

/** The text a missing filed figure carries. A blank would read as a reported nil. */
const NOT_REPORTED = 'not reported';

// ---- THE SHEET'S ROW NUMBERS, IN ONE PLACE ----------------------------------
//
// The check in `verify/workbook-vs-site.mts` reads these rather than keeping a
// second copy of the layout.
const C = { label: 3, unit: 4, low: 5, point: 6, high: 7, h: 8, i: 9 } as const;
const STEP_COLS = [5, 6, 7, 8, 9];

export const SUMMARY_ROWS = (() => {
  const table = 5;
  const income = 21;
  const market = income + 8;
  const asset = market + 14;
  const spans = asset + 28;
  return {
    bandTable: table,
    header: table + 1,
    perp: table + 2, perpDetail: table + 3,
    exit: table + 4, exitDetail: table + 5,
    market: table + 6, marketDetail: table + 7,
    asset: table + 8, assetDetail: table + 9,
    caption: table + 11,
    overlap: table + 12,
    price: table + 14,

    bandIncome: income,
    growthStep: income + 1, growth: income + 2, growthValue: income + 3,
    multipleStep: income + 4, multiple: income + 5, multipleValue: income + 6,

    bandMarket: market,
    marketHeader: market + 1,
    // EV / EBITDA, EV / Sales, Price / Earnings, in that order.
    multiples: [market + 2, market + 3, market + 4],
    netDebt: market + 5, claims: market + 6, shares: market + 7,
    perShareHeader: market + 9,
    perShare: [market + 10, market + 11, market + 12],

    bandAsset: asset,
    assetHeader: asset + 1,
    totalAssets: asset + 2, totalLiabilities: asset + 3, currentAssets: asset + 4,
    cash: asset + 5, receivables: asset + 6, inventory: asset + 7, ppe: asset + 8,
    goodwill: asset + 9, intangibles: asset + 10, assetShares: asset + 11,
    recoveryHeader: asset + 13,
    // In the order of RECOVERY_LABELS.
    recovery: [asset + 14, asset + 15, asset + 16, asset + 17, asset + 18, asset + 19, asset + 20],
    measureHeader: asset + 22,
    book: asset + 23, tangibleBook: asset + 24, ncav: asset + 25, liquidation: asset + 26,

    bandSpans: spans,
    spanIncome: spans + 1, spanMarket: spans + 2, spanAsset: spans + 3,
  };
})();

/** The columns the side-by-side rows keep their three figures in. */
export const SUMMARY_COLS = { low: 'E', point: 'F', high: 'G' } as const;

export interface SummarySheetContext {
  DR: Record<string, any>;
  R: Record<string, number>;
  /** The DCF sheet's value column. */
  F: string;
  /** A column number as its letters. */
  L: (index: number) => string;
  /** The model sheet's column for the last reported year. */
  lastHistoricalCol: string;
  refusal: { code?: string; message?: string } | null;
  steps: { growth: number[]; multiple: number[] } | null;
  perShareAtGrowth: (g: string) => string;
  perShareAtMultiple: (m: string) => string;
  market: MarketApproachResult | null;
  assetInputs: AssetInputs | null;
  companyName: string;
  currencySymbol: string;
  UNIT: string;
  newSheet: (name: string, tab: string, freeze?: boolean) => Sheet;
  title: (ws: Sheet, a: string, b: string) => void;
  band: (ws: Sheet, row: number, text: string, fill: string, colour: string, endCol: number) => void;
  label: (ws: Sheet, row: number, name: string, unit: string, o?: any) => void;
  styleInput: (cell: ExcelJS.Cell, fmt: string) => void;
  styleCalc: (cell: ExcelJS.Cell, fmt: string, o?: any) => void;
  fmt: { PCT1: string; MULT: string; money: (s?: string) => string; money2: (s?: string) => string };
  colors: { OXBLOOD: string; WHITE: string; GREY: string };
  FONT: { name: string; size: number };
}

export function buildValuationSummarySheet(ctx: SummarySheetContext) {
  const { DR, R, F, refusal, market, assetInputs, newSheet, title, band, label, styleInput, styleCalc, fmt, colors, FONT } = ctx;
  const S = SUMMARY_ROWS;
  const ws = newSheet(SUMMARY_SHEET, colors.OXBLOOD);
  const PS = fmt.money2(ctx.currencySymbol);
  const MONEY = fmt.money();
  const DCF = (row: number) => `DCFModel!$${F}$${row}`;
  const MS = (row: number) => `'3-StatementModel'!$${ctx.lastHistoricalCol}$${row}`;
  const at = (col: number, row: number) => `${ctx.L(col)}${row}`;
  const lastCol = C.i;

  title(
    ws,
    `${ctx.companyName} - valuation summary`,
    'Every figure here is a formula on the DCF sheet, the model sheet or the inputs below. ' +
      'Change an input and the row it feeds moves.'
  );

  const calc = (row: number, col: number, formula: string, numFmt: string, o: any = {}) => {
    const cell = ws.getCell(row, col);
    cell.value = { formula } as any;
    styleCalc(cell, numFmt, o);
  };
  const input = (row: number, col: number, v: any, numFmt: string) => {
    const cell = ws.getCell(row, col);
    cell.value = isNum(v) ? v : NOT_REPORTED;
    styleInput(cell, numFmt);
  };
  const note = (row: number, text: string, col: number = C.label) => {
    const cell = ws.getCell(row, col);
    cell.value = text;
    cell.font = { ...FONT, size: 10, italic: true, color: { argb: colors.GREY } };
  };
  const header = (row: number, cells: [number, string][]) => {
    for (const [col, text] of cells) {
      const cell = ws.getCell(row, col);
      cell.value = text;
      cell.font = { ...FONT, bold: true };
      cell.alignment = { horizontal: col === C.label ? 'left' : 'right' };
    }
  };

  // ---- THE WORDS, FROM THE SCREEN'S OWN FUNCTION ----------------------------
  //
  // Called with no income source, so it returns the market and asset rows —
  // their names, their sentences, and the reasons where they were refused —
  // exactly as the page prints them. The income rows are this sheet's, below.
  let asset: any = null;
  if (assetInputs) {
    try {
      asset = buildAssetApproach(assetInputs.reported, assetInputs.shares, assetInputs.recovery, assetInputs.isFinancial);
    } catch {
      asset = null;
    }
  }
  const words = valuationSummary(null, {} as any, null, market ?? undefined, asset ?? undefined);
  const shownRow = (variant: 'market' | 'asset') => words.fieldBands.find((b) => b.variant === variant) ?? null;
  const refusedRow = (variant: 'income' | 'market' | 'asset') => words.approaches.refused.find((r) => r.variant === variant) ?? null;

  // ---- THE TABLE -------------------------------------------------------------
  band(ws, S.bandTable, 'The three approaches, side by side', colors.OXBLOOD, colors.WHITE, lastCol);
  header(S.header, [[C.label, 'Approach'], [C.low, 'Low'], [C.point, 'Point'], [C.high, 'High']]);
  ws.getCell(S.header, C.unit).value = `${ctx.currencySymbol}/sh`;
  ws.getCell(S.header, C.unit).font = { ...FONT, italic: true, color: { argb: colors.GREY } };

  const approachRow = (row: number, name: string, low: string | null, point: string | null, high: string | null) => {
    label(ws, row, name, '', { bold: true });
    if (low !== null) calc(row, C.low, low, PS);
    if (point !== null) calc(row, C.point, point, PS, { bold: true });
    if (high !== null) calc(row, C.high, high, PS);
  };
  const refusedApproach = (row: number, name: string, reason: string) => {
    label(ws, row, name, '', { bold: true });
    for (const col of [C.low, C.point, C.high]) {
      const cell = ws.getCell(row, col);
      cell.value = 'not available';
      cell.font = { ...FONT, italic: true, color: { argb: colors.GREY } };
      cell.alignment = { horizontal: 'right' };
    }
    return reason;
  };

  // A range of cells on one row, and the three figures any range of values gives.
  const span = (row: number, cols: number[]) => `${at(cols[0], row)}:${at(cols[cols.length - 1], row)}`;
  const lowOf = (r: string) => `IF(COUNT(${r})=0,"",MIN(${r}))`;
  const highOf = (r: string) => `IF(COUNT(${r})=0,"",MAX(${r}))`;
  // A value that is not positive is no value: the screen drops it from the
  // range, and so does the sheet.
  const positive = (v: string) => `IFERROR(IF((${v})>0,${v},""),"")`;

  // -- income --
  const incomeShown = !refusal && !!ctx.steps;
  if (incomeShown) {
    const g = span(S.growthValue, STEP_COLS);
    const m = span(S.multipleValue, STEP_COLS);
    approachRow(S.perp, PERPETUITY_BAND_LABEL, lowOf(g), `IF(COUNT(${g})=0,"",${DCF(DR.vpsPerp)})`, highOf(g));
    note(S.perpDetail, `Growth after the forecast moved by the steps in row ${S.growthStep}, the discount rate held.`);
    approachRow(S.exit, EXIT_BAND_LABEL, lowOf(m), `IF(COUNT(${m})=0,"",${DCF(DR.vpsExit)})`, highOf(m));
    note(S.exitDetail, `The exit multiple moved by the steps in row ${S.multipleStep}, the discount rate held.`);
  } else {
    // The engine's own sentence for this company; the row's name is the
    // screen's.
    const reason = refusedApproach(
      S.perp,
      refusedRow('income')?.label || '',
      refusal?.message || 'The income approach produced no range.'
    );
    note(S.perpDetail, reason);
  }

  // -- market --
  const marketShown = !refusal && !!shownRow('market') && !!market;
  if (marketShown) {
    const pts = S.perShare.map((r) => at(C.point, r));
    approachRow(
      S.market,
      shownRow('market')!.label,
      lowOf(`${at(C.h, S.perShare[0])}:${at(C.h, S.perShare[2])}`),
      `IF(COUNT(${pts[0]}:${pts[2]})=0,"",MEDIAN(${pts[0]}:${pts[2]}))`,
      highOf(`${at(C.i, S.perShare[0])}:${at(C.i, S.perShare[2])}`)
    );
    note(S.marketDetail, shownRow('market')!.detail || '');
  } else {
    const r = refusedRow('market');
    note(S.marketDetail, refusedApproach(S.market, r?.label || 'Market — peer multiples', r?.reason || ''));
  }

  // -- asset --
  // The workings need a balance sheet and a share count to divide by; without
  // them the row is refused in the screen's words and there is nothing to lay out.
  const assetWorked = !!assetInputs?.reported && isNum(assetInputs.shares) && assetInputs.shares > 0;
  const measureCells = `${at(C.point, S.book)}:${at(C.point, S.liquidation)}`;
  if (shownRow('asset') && assetWorked) {
    approachRow(
      S.asset,
      shownRow('asset')!.label,
      lowOf(measureCells),
      // One measure is one figure; more than one is a range with no honest
      // point inside it (rule 5).
      `IF(COUNT(${measureCells})=1,MAX(${measureCells}),"")`,
      highOf(measureCells)
    );
    note(S.assetDetail, shownRow('asset')!.detail || '');
  } else {
    const r = refusedRow('asset');
    note(S.assetDetail, refusedApproach(S.asset, r?.label || 'Asset — what it owns', r?.reason || ''));
  }

  // Rule 8, and rule 7 as a formula: the sentence appears only where no two
  // approaches' ranges meet, decided from the ranges in rows S.spanIncome to
  // S.spanAsset, so a changed input that separates them writes it.
  note(S.caption, SIDE_BY_SIDE_CAPTION);
  {
    const lo = (r: number) => at(C.low, r);
    const hi = (r: number) => at(C.high, r);
    const meet = (a: number, b: number) =>
      `AND(ISNUMBER(${lo(a)}),ISNUMBER(${lo(b)}),${lo(a)}<=${hi(b)},${lo(b)}<=${hi(a)})`;
    const spans = [S.spanIncome, S.spanMarket, S.spanAsset];
    const counted = `COUNT(${lo(S.spanIncome)}:${lo(S.spanAsset)})`;
    const cell = ws.getCell(S.overlap, C.label);
    cell.value = {
      formula:
        `IF(AND(${counted}>=2,NOT(OR(${meet(spans[0], spans[1])},${meet(spans[0], spans[2])},${meet(spans[1], spans[2])}))),` +
        `"${NO_OVERLAP_NOTE}","")`,
    } as any;
    cell.font = { ...FONT, size: 10, bold: true };
  }
  if (!refusal) {
    label(ws, S.price, 'Share price the values were struck at', `${ctx.currencySymbol}/sh`);
    calc(S.price, C.point, DCF(DR.price), PS, { cross: true });
  }

  // ---- INCOME: ONE TERMINAL ASSUMPTION MOVED --------------------------------
  if (incomeShown) {
    const steps = ctx.steps!;
    band(ws, S.bandIncome, 'Income: one terminal assumption moved, the discount rate held', colors.OXBLOOD, colors.WHITE, lastCol);
    label(ws, S.growthStep, 'Step in growth after the forecast', '%');
    label(ws, S.growth, 'Growth after the forecast', '%');
    label(ws, S.growthValue, 'Value per share at that growth', `${ctx.currencySymbol}/sh`, { bold: true });
    label(ws, S.multipleStep, 'Step in the exit multiple', 'x');
    label(ws, S.multiple, 'Exit EBITDA multiple', 'x');
    label(ws, S.multipleValue, 'Value per share at that multiple', `${ctx.currencySymbol}/sh`, { bold: true });
    STEP_COLS.forEach((col, k) => {
      input(S.growthStep, col, steps.growth[k], fmt.PCT1);
      calc(S.growth, col, `${DCF(DR.growth)}+${at(col, S.growthStep)}`, fmt.PCT1, { cross: true });
      calc(S.growthValue, col, positive(ctx.perShareAtGrowth(at(col, S.growth))), PS);
      input(S.multipleStep, col, steps.multiple[k], fmt.MULT);
      calc(S.multiple, col, `${DCF(DR.multiple)}+${at(col, S.multipleStep)}`, fmt.MULT, { cross: true });
      calc(S.multipleValue, col, positive(ctx.perShareAtMultiple(at(col, S.multiple))), PS);
    });
  }

  // ---- MARKET: THE PEERS' MULTIPLES APPLIED TO THIS COMPANY -----------------
  if (marketShown) {
    const mk = market!;
    band(ws, S.bandMarket, 'Market: the peers\u2019 multiples applied to this company\u2019s reported figures', colors.OXBLOOD, colors.WHITE, lastCol);
    header(S.marketHeader, [[C.label, 'Multiple'], [C.unit, 'Peers'], [C.low, '25th pct'], [C.point, 'Median'], [C.high, '75th pct'], [C.h, 'Company']]);
    const keys = ['evToEbitda', 'evToSales', 'priceToEarnings'] as const;
    const metricRow = { evToEbitda: R.ebitda, evToSales: R.rev, priceToEarnings: R.ni } as const;
    keys.forEach((key, k) => {
      const m = mk.multiples.find((x) => x.key === key);
      const row = S.multiples[k];
      label(ws, row, `${m?.label ?? key}, on the company\u2019s reported ${key === 'evToEbitda' ? 'EBITDA' : key === 'evToSales' ? 'revenue' : 'earnings'}`, '');
      const peers = ws.getCell(row, C.unit);
      peers.value = m ? `${m.spreadPeers}${m.spreadBasis === 'min-max' ? ' (min to max)' : ''}` : '';
      peers.font = { ...FONT, italic: true, color: { argb: colors.GREY } };
      peers.alignment = { horizontal: 'center' };
      input(row, C.low, m?.spreadLow, fmt.MULT);
      input(row, C.point, m?.median, fmt.MULT);
      input(row, C.high, m?.spreadHigh, fmt.MULT);
      calc(row, C.h, MS(metricRow[key]), MONEY, { cross: true });
    });
    label(ws, S.netDebt, 'Net debt, from the DCF sheet', ctx.UNIT);
    calc(S.netDebt, C.point, DCF(DR.netDebt), MONEY, { cross: true });
    label(ws, S.claims, 'Minority interests and preferred stock, from the DCF sheet', ctx.UNIT);
    calc(S.claims, C.point, `${DCF(DR.minority)}+${DCF(DR.preferred)}`, MONEY, { cross: true });
    label(ws, S.shares, 'Net diluted shares, from the DCF sheet', '# M');
    calc(S.shares, C.point, DCF(DR.shares), MONEY, { cross: true });

    header(S.perShareHeader, [[C.label, 'What each multiple implies per share'], [C.low, 'at 25th'], [C.point, 'at median'], [C.high, 'at 75th'], [C.h, 'Low used'], [C.i, 'High used']]);
    const nd = at(C.point, S.netDebt);
    const cl = at(C.point, S.claims);
    const sh = at(C.point, S.shares);
    keys.forEach((key, k) => {
      const row = S.perShare[k];
      const src = S.multiples[k];
      const metric = at(C.h, src);
      label(ws, row, mk.multiples.find((x) => x.key === key)?.label ?? key, `${ctx.currencySymbol}/sh`, { indent: 1 });
      // A price-to-earnings multiple is already an equity figure, so it takes
      // no net debt step; the two enterprise multiples take the same bridge as
      // the DCF. Each only where the multiple and the company figure are both
      // positive, as on the screen.
      const implied = (mult: string) =>
        key === 'priceToEarnings'
          ? `IF(AND(ISNUMBER(${mult}),ISNUMBER(${metric})),IF(AND(${mult}>0,${metric}>0,${sh}>0),${mult}*${metric}/${sh},""),"")`
          : `IF(AND(ISNUMBER(${mult}),ISNUMBER(${metric})),IF(AND(${mult}>0,${metric}>0,${sh}>0),(${mult}*${metric}-${nd}-${cl})/${sh},""),"")`;
      for (const col of [C.low, C.point, C.high]) {
        calc(row, col, positive(implied(at(col, src))), PS);
      }
      // A multiple whose bound could not be struck falls back to its own
      // point, so the range can never be narrower than the points inside it.
      const p = at(C.point, row);
      calc(row, C.h, `IF(ISNUMBER(${p}),IF(ISNUMBER(${at(C.low, row)}),${at(C.low, row)},${p}),"")`, PS);
      calc(row, C.i, `IF(ISNUMBER(${p}),IF(ISNUMBER(${at(C.high, row)}),${at(C.high, row)},${p}),"")`, PS);
    });
  }

  // ---- ASSET: WHAT THE BALANCE SHEET SAYS THE SHARES ARE WORTH ---------------
  if (assetWorked) {
    const rep = assetInputs!.reported || {};
    band(ws, S.bandAsset, 'Asset: what the balance sheet says the shares are worth', colors.OXBLOOD, colors.WHITE, lastCol);
    header(S.assetHeader, [[C.label, `As filed${isNum(rep.fiscalYear) ? `, fiscal ${rep.fiscalYear}` : ''}`]]);
    const filed: [number, string, any][] = [
      [S.totalAssets, 'Total assets', rep.totalAssets],
      [S.totalLiabilities, 'Total liabilities', rep.totalLiabilities],
      [S.currentAssets, 'Current assets', rep.currentAssets],
      [S.cash, 'Cash and equivalents', rep.cash],
      [S.receivables, 'Trade receivables', rep.receivables],
      [S.inventory, 'Inventory', rep.inventory],
      [S.ppe, 'Property, plant and equipment, net', rep.ppeNet],
      [S.goodwill, 'Goodwill', rep.goodwill],
      [S.intangibles, 'Other intangibles', rep.intangibles],
    ];
    for (const [row, name, v] of filed) {
      label(ws, row, name, ctx.UNIT, { indent: 1 });
      input(row, C.point, v, MONEY);
    }
    label(ws, S.assetShares, 'Diluted shares, from the filing', '# M', { indent: 1 });
    input(S.assetShares, C.point, assetInputs!.shares, MONEY);

    header(S.recoveryHeader, [[C.label, 'Recovery rates in a liquidation (your judgement)']]);
    RECOVERY_LABELS.forEach((r, k) => {
      label(ws, S.recovery[k], r.label, '%', { indent: 1 });
      input(S.recovery[k], C.point, assetInputs!.recovery[r.key], fmt.PCT1);
    });

    header(S.measureHeader, [[C.label, 'What the balance sheet implies per share']]);
    const v = (row: number) => at(C.point, row);
    const n = (row: number) => `N(${v(row)})`;
    // A measure left out says why, beside it, worked out from the same cells:
    // a blank alone would read as a figure nobody computed.
    const whyBlank = (row: number, needs: number[]) => {
      const cell = ws.getCell(row, C.h);
      const missing = needs.length ? `OR(${needs.map((r) => `ISTEXT(${v(r)})`).join(',')})` : 'FALSE';
      cell.value = {
        formula:
          `IF(ISNUMBER(${v(row)}),"",IF(${missing},"not computed: the filing does not give a line it needs",` +
          `"zero or below here, so not counted"))`,
      } as any;
      cell.font = { ...FONT, size: 10, italic: true, color: { argb: colors.GREY } };
    };
    const sh = v(S.assetShares);
    const book = `(${v(S.totalAssets)}-${v(S.totalLiabilities)})`;
    // A line the filing does not give counts as nothing in a sum, as the
    // engine counts it (`or0` in assetApproach.ts); a measure that needs the
    // line itself is not computed at all.
    const soft = `(${n(S.goodwill)}+${n(S.intangibles)})`;
    label(ws, S.book, 'Book value per share', `${ctx.currencySymbol}/sh`, { bold: true });
    calc(S.book, C.point, positive(`${book}/${sh}`), PS);
    whyBlank(S.book, [S.totalAssets, S.totalLiabilities]);
    label(ws, S.tangibleBook, 'Tangible book value per share', `${ctx.currencySymbol}/sh`, { bold: true });
    calc(
      S.tangibleBook,
      C.point,
      `IF(AND(ISTEXT(${v(S.goodwill)}),ISTEXT(${v(S.intangibles)})),"",${positive(`(${book}-${soft})/${sh}`)})`,
      PS
    );
    {
      // Tangible book needs at least one of the two lines it removes.
      const cell = ws.getCell(S.tangibleBook, C.h);
      cell.value = {
        formula:
          `IF(ISNUMBER(${v(S.tangibleBook)}),"",IF(AND(ISTEXT(${v(S.goodwill)}),ISTEXT(${v(S.intangibles)})),` +
          `"not computed: the filing does not give goodwill or intangibles separately","zero or below here, so not counted"))`,
      } as any;
      cell.font = { ...FONT, size: 10, italic: true, color: { argb: colors.GREY } };
    }
    label(ws, S.ncav, 'Net current asset value per share', `${ctx.currencySymbol}/sh`, { bold: true });
    calc(S.ncav, C.point, `IF(ISTEXT(${v(S.currentAssets)}),"",${positive(`(${v(S.currentAssets)}-${v(S.totalLiabilities)})/${sh}`)})`, PS);
    whyBlank(S.ncav, [S.currentAssets]);
    label(ws, S.liquidation, 'Liquidation value per share', `${ctx.currencySymbol}/sh`, { bold: true });
    if (assetInputs!.isFinancial) {
      note(S.liquidation, 'not computed for a lender: its assets are loans, and what they fetch depends on the credit behind them', C.point);
    } else {
      const rate = (k: number) => v(S.recovery[k]);
      const otherCurrent = `MAX(0,${v(S.currentAssets)}-${n(S.cash)}-${n(S.receivables)}-${n(S.inventory)})`;
      const otherNonCurrent = `MAX(0,${v(S.totalAssets)}-${v(S.currentAssets)}-${v(S.ppe)}-${soft})`;
      const recovered =
        `${n(S.cash)}*${rate(0)}+${n(S.receivables)}*${rate(1)}+${n(S.inventory)}*${rate(2)}+${otherCurrent}*${rate(3)}` +
        `+${v(S.ppe)}*${rate(4)}+${soft}*${rate(5)}+${otherNonCurrent}*${rate(6)}`;
      calc(
        S.liquidation,
        C.point,
        `IF(OR(ISTEXT(${v(S.currentAssets)}),ISTEXT(${v(S.ppe)})),"",${positive(`(${recovered}-${v(S.totalLiabilities)})/${sh}`)})`,
        PS
      );
      whyBlank(S.liquidation, [S.currentAssets, S.ppe]);
    }
  }

  // ---- WHERE EACH APPROACH'S RANGE RUNS --------------------------------------
  //
  // The income approach is one approach with two rows, so its range is their
  // union: two bands of the same approach failing to meet is not two approaches
  // disagreeing.
  band(ws, S.bandSpans, 'Where each approach\u2019s range runs, for the sentence in row ' + S.overlap, colors.OXBLOOD, colors.WHITE, lastCol);
  const spanRow = (row: number, name: string, lows: string, highs: string) => {
    label(ws, row, name, `${ctx.currencySymbol}/sh`, { indent: 1 });
    calc(row, C.low, lowOf(lows), PS);
    calc(row, C.high, highOf(highs), PS);
  };
  spanRow(S.spanIncome, 'Income', `${at(C.low, S.perp)},${at(C.low, S.exit)}`, `${at(C.high, S.perp)},${at(C.high, S.exit)}`);
  spanRow(S.spanMarket, 'Market', at(C.low, S.market), at(C.high, S.market));
  spanRow(S.spanAsset, 'Asset', at(C.low, S.asset), at(C.high, S.asset));

  return ws;
}
