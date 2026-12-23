// FILE: src/data/companies.ts
// @ts-ignore — JS engine and data files have no TS declarations
import AAPL_DATA from './AAPL.js';
// @ts-ignore
import { buildModel, buildDCF, INTEGRITY_REFUSAL_CODES } from '../engine/model.js';
// @ts-ignore
import { computePlainRatios } from './plainRatios.js';

import { CompanyData, CompanyFinancials, ValuationDrivers, DCFResult, ForecastRow } from '../types';
import { asMultiple } from './figureFormat';

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------
const r = (n: number | null, dp = 0): number => {
  if (n == null) return 0;
  const f = Math.pow(10, dp);
  return Math.round(n * f) / f;
};

// ---------------------------------------------------------------------------
// DEFAULT SLIDER POSITIONS FOR A GIVEN DATA FILE
// ---------------------------------------------------------------------------
// What the sliders read when nobody has touched them. These are taken from the
// model's FIRST forecast year, which is how the dashboard has always populated
// them. Recomputed here from the same source so that buildOverridden can tell
// an untouched slider from a moved one.
//
// This function is exported because the dashboard needs the same numbers to
// show the default in grey beside anything the user has changed.
export function defaultDriversFor(source: any): Partial<ValuationDrivers> {
  try {
    const M: any = buildModel(source);
    const D: any = buildDCF(M, source);
    const nH: number = M.nH;
    const revLast: number = M.revenue[nH - 1] ?? 1;
    const revNext: number = M.revenue[nH] ?? revLast;
    const ebitNext: number = M.ebit[nH] ?? 0;
    return {
      revenueGrowthPct: r((revNext / revLast - 1) * 100, 1),
      operatingMarginPct: r((ebitNext / revNext) * 100, 1),
      taxRatePct: r((M.taxRate[nH] ?? 0.21) * 100, 1),
      capexPctOfRev: r(Math.abs((M.ppe.capex[nH] ?? 0) / revNext) * 100, 1),
      waccPct: D.applicable ? r(D.wacc * 100, 1) : undefined,
      terminalGrowthPct: r((source.dcf?.longTermGrowthRate ?? 0.025) * 100, 1),

      // Deeper assumptions, adjustable from the full-screen model views.
      betaValue: r(
        D.waccDetail?.beta ?? source.dcf?.costOfCapital?.equityBeta ?? 1,
        2
      ),
      riskFreeRatePct: r((source.dcf?.costOfCapital?.riskFreeRate ?? 0.045) * 100, 2),
      marketRiskPremiumPct: r(
        (source.dcf?.costOfCapital?.marketRiskPremium ?? 0.05) * 100,
        2
      ),
      exitMultipleX: r(source.dcf?.exitEbitdaMultiple ?? 12, 1),
      rndMarginPct: r(((M.rndMargin?.[nH] ?? 0) as number) * 100, 1),
      sgaMarginPct: r(((M.sgaMargin?.[nH] ?? 0) as number) * 100, 1),
      depreciationPctOfAssets: r(
        ((M.depreciationPercentOfAssets?.[nH] ?? 0) as number) * 100,
        1
      ),
      dividendPayoutPct: r(((M.dividendPayoutRatio?.[nH] ?? 0) as number) * 100, 1),
    };
  } catch {
    // If the clean run fails for any reason, fall back to overriding
    // everything, which is the behaviour this file had before.
    return {};
  }
}

// ---------------------------------------------------------------------------
// REPORTED HISTORY, STRAIGHT FROM THE FILINGS
// ---------------------------------------------------------------------------
// Reported history is a FACT. It does not belong to a model, and it must not
// change when the user switches between the derived and analyst views. So this
// reads the fetched statements directly rather than anything the engine
// produced, which also means every company shows every year the filing gave us
// (five, where the source has five) instead of however many years a hand-built
// data file happens to carry.
//
// A figure the filing does not provide comes back as null, never 0. Apple's
// FY2023 balance sheet lines were previously printed as "$0" when what was
// meant was "not available".
export function financialsFromStatements(statements: any[]): CompanyFinancials {
  const rows = Array.isArray(statements) ? statements : [];
  const num = (v: any): number | null =>
    typeof v === 'number' && isFinite(v) ? v : null;

  const pick = (fn: (row: any, i: number) => number | null, dp = 0) =>
    rows.map((row, i) => {
      const v = fn(row, i);
      return v === null ? null : r(v, dp);
    });

  return {
    years: rows.map((row) => 'FY' + String(row.fiscalYear).slice(2)),
    revenue: pick((row) => num(row.revenue)),
    revenueGrowth: pick((row, i) => {
      const prev = num(rows[i - 1]?.revenue);
      const now = num(row.revenue);
      // The earliest year has no prior year to grow from. That is an absence,
      // not zero growth.
      if (prev === null || now === null || prev === 0) return null;
      return (now / prev - 1) * 100;
    }, 1),
    grossMargin: pick((row) => {
      const rev = num(row.revenue), cogs = num(row.cogs);
      if (rev === null || cogs === null || rev === 0) return null;
      return ((rev - cogs) / rev) * 100;
    }, 1),
    ebitdaMargin: pick((row) => {
      const rev = num(row.revenue);
      const ebit = num(row.operatingIncome), da = num(row.depreciation);
      if (rev === null || ebit === null || rev === 0) return null;
      return ((ebit + (da ?? 0)) / rev) * 100;
    }, 1),
    netIncome: pick((row) => num(row.netIncome)),
    operatingCashFlow: pick((row) => num(row.operatingCashFlow)),
    freeCashFlow: pick((row) => {
      const ocf = num(row.operatingCashFlow), capex = num(row.capex);
      if (ocf === null || capex === null) return null;
      return ocf - Math.abs(capex);
    }),
    totalDebt: pick((row) => num(row.longTermDebt)),
    cashAndEquivalents: pick((row) => num(row.cash)),
    capex: pick((row) => {
      const capex = num(row.capex);
      return capex === null ? null : Math.abs(capex);
    }),
  };
}

// ---------------------------------------------------------------------------
// BUILD A MODEL RUN WITH SLIDER OVERRIDES
// ---------------------------------------------------------------------------
// IMPORTANT: an override is applied ONLY where the user has actually moved that
// slider away from its default. Previously every driver was written into the
// data file on every run, which quietly replaced the file's own assumptions
// even when nobody had touched anything.
//
// That mattered. Apple's curated file forecasts DECAYING segment growth (iPhone
// 3.0% falling to 1.0%, Services 13% falling to 11%). The old code read the
// first forecast year's blended rate, 5.5%, and held it flat for all five
// years, which compounded into a larger 2030 and a larger valuation: $169.61 a
// share instead of the workbook's $154.34. The site was showing an overridden
// model and calling it the analyst model.
//
// With this change, an untouched dashboard reproduces the data file exactly,
// and the sliders do what they appear to do: change one thing at a time.
// How many years a data file forecasts. `forecastYears` is a LIST of years, so
// its length is the count; reading it as a number is an easy mistake.
function forecastCount(d: any): number {
  return Array.isArray(d?.assumptions?.forecastYears)
    ? d.assumptions.forecastYears.length
    : Number(d?.assumptions?.forecastYears ?? 5);
}

function buildOverridden(source: any, drivers: ValuationDrivers): any {
  // Deep-clone so we never mutate the original data file
  const d = JSON.parse(JSON.stringify(source));

  const defaults = defaultDriversFor(source);

  // A driver counts as "touched" when it differs from its default. Both sides
  // are rounded to one decimal place, which is the precision the sliders work
  // in, so floating-point noise never counts as a change.
  const touchedNum = (key: keyof ValuationDrivers, dp: number): boolean => {
    const fallback = defaults[key];
    if (fallback === undefined || fallback === null) return false;
    return r(Number(drivers[key]), dp) !== r(Number(fallback), dp);
  };

  const touched = (key: keyof ValuationDrivers): boolean => {
    const fallback = defaults[key];
    if (fallback === undefined || fallback === null) return true; // no default known: honour the slider
    return r(Number(drivers[key]), 1) !== r(Number(fallback), 1);
  };

  // ---------------------------------------------------------------------------
  // WHY THESE ARE SHIFTS AND NOT REPLACEMENTS
  //
  // These three overrides used to replace the model's own forecast path with a
  // single flat number: one growth rate for all five years, one gross margin
  // for all five years, capex at one percentage of revenue. For a company whose
  // forecast is already flat — which is every model the site derives from
  // filings — that is the same thing, and nothing was wrong.
  //
  // For a hand-built model it was badly wrong. Apple's workbook forecasts
  // decaying growth and a margin that falls from 28.9% to 24.4%, and its capex
  // is a rising line. The slider's default is the FIRST forecast year, so the
  // moment anything was touched, years two to five jumped up to the first
  // year's level. Marking the competitive position a WEAKNESS raised the value
  // from $186.69 to $190.70, because the half point of margin taken off was
  // swamped by four years of margin being flattened back up.
  //
  // A qualitative view that moves the answer the wrong way is worse than no
  // feature at all, so each of these now moves the model's own path rather than
  // discarding it. Setting a driver back to its default is exactly a no-op, and
  // moving it half a point moves every forecast year by half a point while the
  // shape the analyst chose survives.
  // ---------------------------------------------------------------------------

  // 1. Revenue growth — shift every segment's growth path by the same amount
  if (touched('revenueGrowthPct')) {
    const delta =
      (drivers.revenueGrowthPct - Number(defaults.revenueGrowthPct ?? 0)) / 100;

    // A FADE IS RE-STRUCK FROM THE NEW STARTING RATE, NOT SHIFTED.
    //
    // Shifting every year of a fade by the same delta would move the last
    // forecast year off the terminal rate and put back the step the fade exists
    // to remove. The slider says what the company grows at NOW, so the fade is
    // rebuilt from that rate to the same terminal rate.
    const isFade = (rule: any) =>
      rule && typeof rule === 'object' && !Array.isArray(rule) && rule.method === 'fadeToTerminal';

    // A segment can be set to a rule ('trailingTwoYearAverage') rather than a
    // list of rates. There is nothing to shift in such a rule, so it is run
    // once on the untouched model and the rates it produces are shifted.
    const needsPath = Object.values(d.assumptions.segmentGrowth).some(
      (rule) => !Array.isArray(rule) && !isFade(rule)
    );
    const baseline: any = needsPath ? buildModel(source) : null;
    // forecastYears is the list of years being forecast, so its length is the
    // count. Written out because reading it as a number is an easy mistake.
    const nF: number = Array.isArray(d.assumptions.forecastYears)
      ? d.assumptions.forecastYears.length
      : Number(d.assumptions.forecastYears ?? 5);

    for (const seg of Object.keys(d.assumptions.segmentGrowth)) {
      const rule = d.assumptions.segmentGrowth[seg];
      if (isFade(rule)) {
        d.assumptions.segmentGrowth[seg] = { ...rule, start: rule.start + delta };
        continue;
      }
      const path: number[] = Array.isArray(rule)
        ? rule
        : (baseline.segmentGrowth?.[seg] ?? []).slice(
            baseline.nH,
            baseline.nH + nF
          );
      d.assumptions.segmentGrowth[seg] = path.map((g: number) => g + delta);
    }
  }

  // 2. Operating margin — shift the gross margin path by the same amount.
  //    Operating margin is gross margin less R&D and SG&A, both of which are
  //    percentages of revenue and neither of which is being changed here, so a
  //    point on the gross line is a point on the operating line. That is also
  //    why the old arithmetic is gone: it rebuilt a gross margin target out of
  //    the R&D margin and an average of historical SG&A, and where that average
  //    differed from the forecast SG&A margin, setting the slider back to its
  //    own default did not reproduce the model it started from.
  //    THE SHIFT IS NOT SCALED, and it used to be. Until 2026-09-25 stock
  //    compensation was forecast as a share of total OPERATING COSTS, so a point
  //    on gross margin cut operating costs and cut the SBC charge with them:
  //    operating profit moved by d × (1 + share), and the shift was divided by
  //    (1 + share) to make the operating margin move by exactly what the slider
  //    said. SBC is now a share of REVENUE (`METHODOLOGY.md` §5), which gross
  //    margin does not touch, so operating profit already moves by exactly d and
  //    dividing made the slider UNDER-move by that factor — a point asked for
  //    delivered 0.87 of a point on Palantir, 0.89 on Broadcom, 0.91 on Meta,
  //    and a median 0.9876 across the 56 valued companies (`KI-23`, fixed
  //    2026-09-28). The correction is the division's removal, and it is worth
  //    keeping in mind that the scaling was not wrong when it was written: it
  //    was made wrong by a change somewhere else, and nothing failed when that
  //    happened, because at rest every driver reproduces the model exactly.
  if (touched('operatingMarginPct')) {
    const delta =
      (drivers.operatingMarginPct - Number(defaults.operatingMarginPct ?? 0)) / 100;
    d.assumptions.grossMargin = d.assumptions.grossMargin.map((g: number) => g + delta);
  }

  // 3. Tax rate override
  if (touched('taxRatePct')) {
    d.assumptions.taxRate = drivers.taxRatePct / 100;
  }

  // 4. Capital spending — scale the whole capex line rather than flattening it
  //    to one percentage of revenue. The slider reads as the first forecast
  //    year's capex as a share of revenue, so the scale is simply the ratio of
  //    where it has been moved to where it started, and the method the model
  //    uses to project capex (a percentage of revenue, a percentage of R&D, or
  //    a growth rate) is left alone.
  if (touched('capexPctOfRev')) {
    const base = Number(defaults.capexPctOfRev ?? 0);
    if (base > 0) {
      d.assumptions.capexScale = drivers.capexPctOfRev / base;
    } else {
      // No sensible baseline to scale from — fall back to reading the slider
      // as a flat percentage of revenue, which is what it says on the label.
      d.assumptions.capexMethod = 'percentOfRevenue';
      d.assumptions.capexRatio = drivers.capexPctOfRev / 100;
    }
  }

  // 5. WACC direct override (bypasses CAPM). Left alone when untouched, so the
  //    engine's own CAPM figure is used at full precision rather than the
  //    one-decimal rounded version the slider displays.
  if (touched('waccPct')) {
    d.dcf.waccOverride = drivers.waccPct / 100;
  }

  // 6. Terminal growth
  if (touched('terminalGrowthPct')) {
    d.dcf.longTermGrowthRate = drivers.terminalGrowthPct / 100;
  }

  // 7. The deeper assumptions, adjustable from the full-screen model views.
  //    Beta, the risk-free rate and the market risk premium are the three
  //    inputs the discount rate is actually built from, so changing them is
  //    more honest than dragging the finished WACC: the reader can see the
  //    figure they moved flow through the CAPM line into the rate.
  if (drivers.betaValue !== undefined && d.dcf?.costOfCapital) {
    if (r(Number(drivers.betaValue), 2) !== r(Number(defaults.betaValue), 2)) {
      d.dcf.costOfCapital.equityBeta = Number(drivers.betaValue);
      d.dcf.costOfCapital.betaSource = 'equityBeta';
      // A hand-set beta replaces the CAPM output, so any WACC override that
      // was sitting there from the slider must go, or it would win.
      delete d.dcf.waccOverride;
    }
  }
  if (drivers.riskFreeRatePct !== undefined && d.dcf?.costOfCapital) {
    if (r(Number(drivers.riskFreeRatePct), 2) !== r(Number(defaults.riskFreeRatePct), 2)) {
      d.dcf.costOfCapital.riskFreeRate = Number(drivers.riskFreeRatePct) / 100;
      delete d.dcf.waccOverride;
    }
  }
  if (drivers.marketRiskPremiumPct !== undefined && d.dcf?.costOfCapital) {
    if (
      r(Number(drivers.marketRiskPremiumPct), 2) !==
      r(Number(defaults.marketRiskPremiumPct), 2)
    ) {
      d.dcf.costOfCapital.marketRiskPremium = Number(drivers.marketRiskPremiumPct) / 100;
      delete d.dcf.waccOverride;
    }
  }
  if (drivers.exitMultipleX !== undefined && d.dcf) {
    if (r(Number(drivers.exitMultipleX), 1) !== r(Number(defaults.exitMultipleX), 1)) {
      d.dcf.exitEbitdaMultiple = Number(drivers.exitMultipleX);
    }
  }
  // 8. Research and selling costs — SHIFTS, for the reason at the top of this
  //    function, which these two did not follow until now.
  //
  //    Both used to write the slider's own value into every forecast year.
  //    Apple's curated file forecasts R&D at 10% of revenue in the first
  //    forecast year and 13% thereafter, and the slider's default is the FIRST
  //    year, so any nudge flattened years two to five back DOWN to the first
  //    year's level. Moving R&D from 9.3% to 9.7% — a reader saying the company
  //    depends on research it cannot cut — took R&D spending from $56.7bn to
  //    $44.8bn in 2027, raised operating profit, and raised the value from
  //    $141.98 to $154.80 a share. A qualitative verdict of "this hurts" made
  //    the company worth 9% MORE. Found on 2026-09-27, when the qualitative
  //    factors began driving these two drivers; the fault was already here for
  //    anyone who dragged the slider in the full-screen model view.
  //
  //    A shift also disposes of the basis problem the old code solved by hand.
  //    The sliders read the model's margins, which exclude D&A and SBC, while
  //    the assumptions are on the filed basis, which includes them. The
  //    embedded share depends only on reported history, which no slider
  //    changes, so a point on one basis is a point on the other and the
  //    add-back cancels out of a difference. Setting a slider back to its own
  //    default is exactly a no-op.
  if (drivers.rndMarginPct !== undefined && touchedNum('rndMarginPct', 1)) {
    const delta =
      (Number(drivers.rndMarginPct) - Number(defaults.rndMarginPct ?? 0)) / 100;
    const path = d.assumptions.researchDevelopmentMargin;
    d.assumptions.researchDevelopmentMargin = Array.isArray(path)
      ? path.map((m: number) => Number(m) + delta)
      : Array(forecastCount(d)).fill(Number(path ?? 0) + delta);
  }
  if (drivers.sgaMarginPct !== undefined && touchedNum('sgaMarginPct', 1)) {
    const delta =
      (Number(drivers.sgaMarginPct) - Number(defaults.sgaMarginPct ?? 0)) / 100;
    const rule = d.assumptions.sellingGeneralAdminMargin;
    if (Array.isArray(rule)) {
      d.assumptions.sellingGeneralAdminMargin = rule.map((m: number) => Number(m) + delta);
    } else if (typeof rule === 'number') {
      d.assumptions.sellingGeneralAdminMargin = rule + delta;
    } else {
      // 'avgOfHistory' is a rule with no level to shift, so the level the
      // engine would have computed from it is read off the untouched model and
      // shifted. Apple's file uses this rule, so this is the path the slider
      // actually takes there.
      const baseline: any = buildModel(source);
      const base = Number(baseline.sgaMarginReportedBasis?.[baseline.nH] ?? 0) || 0;
      d.assumptions.sellingGeneralAdminMargin = base + delta;
    }
  }
  if (
    drivers.depreciationPctOfAssets !== undefined &&
    touchedNum('depreciationPctOfAssets', 1)
  ) {
    d.assumptions.depreciationAsPercentOfAssets =
      Number(drivers.depreciationPctOfAssets) / 100;
  }
  if (drivers.dividendPayoutPct !== undefined && touchedNum('dividendPayoutPct', 1)) {
    d.assumptions.dividendPayoutRatio = Number(drivers.dividendPayoutPct) / 100;
  }

  return d;
}

// True when the engine refused because the model's balance sheet does not
// balance, or the filing lacks a line net debt depends on. Such a model gets
// no valuation of ANY kind on the site: not the DCF, not the market or asset
// approach, not residual income, not the reverse DCF.
export function isIntegrityRefusal(code: string | null | undefined): boolean {
  return typeof code === 'string' && (INTEGRITY_REFUSAL_CODES as string[]).includes(code);
}

// ---------------------------------------------------------------------------
// CALCULATE DCF — called by TerminalDashboard on every slider change
// ---------------------------------------------------------------------------
// `source` is any engine-shaped data file: the curated AAPL.js, or one derived
// on the fly from filings by deriveModel(). The engine treats both identically.
export function calculateDCFFor(
  source: any,
  drivers: ValuationDrivers,
  marketPriceOverride?: number | null
): DCFResult {
  const d = buildOverridden(source, drivers);

  // The premium/discount comparison must use the price the shares trade at
  // now, not the price frozen into the data file when the model was built.
  // The model's own valuation is unaffected — this only changes what it is
  // being compared against.
  if (typeof marketPriceOverride === 'number' && marketPriceOverride > 0) {
    d.dcf.sharePrice = marketPriceOverride;
  }
  const M: any = buildModel(d);
  const D: any = buildDCF(M, d);

  // Guard: engine said DCF is not applicable
  if (!D.applicable) {
    return {
      applicable: false,
      message: D.message,
      refusalCode: D.code ?? null,
      targetPrice: 0,
      pvExplicitFCF: 0,
      pvTerminalValue: 0,
      enterpriseValueBillion: 0,
      impliedEquityValueBillion: 0,
      wacc: drivers.waccPct / 100,
      terminalGrowthRate: drivers.terminalGrowthPct / 100,
      forecastRows: [],
    };
  }

  // Guard: a value per share at or below zero is a failed model, not a cheap
  // share. Rule: show the refusal, never a number the model cannot stand
  // behind. Tata Motors produced -2.56 a share from a history that spanned a
  // demerger; the derivation now sets non-comparable periods aside before it
  // gets here, but the same thing can arise from a heavily indebted company
  // whose net debt exceeds the discounted value of its cash flows, and a
  // negative price per share is meaningless in either case.
  // A value per share must be a real, positive, finite number. Infinity slipped
  // through the old test because Infinity > 0 is true: a company with no share
  // count divided by zero and the header printed an infinity sign with a NaN%
  // discount beside it. The same test now catches a WACC at or below the
  // terminal growth rate, which makes the perpetuity formula diverge.
  const perShare = D.perpetuity?.valuePerShare;
  const waccAboveGrowth = D.wacc > (d.dcf?.longTermGrowthRate ?? 0);
  if (!(typeof perShare === 'number' && isFinite(perShare) && perShare > 0 && waccAboveGrowth)) {
    return {
      applicable: false,
      message: !waccAboveGrowth
        ? 'The discount rate is at or below the growth assumed after the ' +
          'forecast, which makes the valuation diverge: a company cannot grow ' +
          'faster than its cost of capital forever. Lower the terminal growth ' +
          'rate or raise the discount rate.'
        : 'This model does not produce a usable value per share. Either the ' +
          'discounted cash flows do not cover the net debt subtracted from ' +
          'them, or an input the calculation depends on is missing. Either way ' +
          'it is a failure of the model, not a cheap share, so no value is ' +
          'shown. The reported figures below are unaffected.',
      targetPrice: 0,
      pvExplicitFCF: 0,
      pvTerminalValue: 0,
      enterpriseValueBillion: 0,
      impliedEquityValueBillion: 0,
      wacc: D.wacc,
      terminalGrowthRate: d.dcf.longTermGrowthRate,
      forecastRows: [],
    };
  }

  // Build the 5-year forecast rows for the FORECASTED tab
  const forecastRows: ForecastRow[] = D.years.map((year: number, t: number) => {
    const i = M.nH + t;
    const wcChange =
      -(M.wc.accountsReceivable.change[i] ?? 0)
      - (M.wc.inventory.change[i] ?? 0)
      + (M.wc.accountsPayable.change[i] ?? 0)
      + (M.wc.accruedExpenses.change[i] ?? 0)
      - (M.wc.otherCurrentAssets.change[i] ?? 0)
      - (M.wc.deferredTaxAssets.change[i] ?? 0)
      - (M.wc.otherAssets.change[i] ?? 0)
      + (M.wc.otherNonCurrentLiabilities.change[i] ?? 0);
    return {
      year,
      revenue: r(M.revenue[i]),
      revenueGrowthPct: r((M.revenueGrowth[i] ?? 0) * 100, 1),
      ebit: r(M.ebit[i]),
      operatingMarginPct: r(((M.ebit[i] ?? 0) / (M.revenue[i] ?? 1)) * 100, 1),
      taxAmt: r(-(M.taxes[i] ?? 0)),
      ebiat: r(D.ebiat[t]),
      da: r(M.depreciationAmortisation[i] ?? 0),
      capex: r(M.ppe.capex[i] ?? 0),      // positive = cash outflow (the engine carries capex positive)
      wcChange: r(-wcChange),              // positive = cash outflow
      ufcf: r(D.unleveredFCF[t]),
      discountFactor: r(D.discountFactor[t], 4),
      pvUfcf: r(D.presentValue[t]),
    };
  });

  // Equity bridge uses netDebt from the engine (negative = net cash)
  const equityBridge = D.perpetuity;
  const evM = equityBridge.enterpriseValue;          // in $M
  const eqM = equityBridge.equityValue;              // in $M

  return {
    applicable: true,
    targetPrice: r(equityBridge.valuePerShare, 2),
    pvExplicitFCF: r(D.pvStageOne / 1000, 1),         // billions
    pvTerminalValue: r(D.pvTerminalPerpetuity / 1000, 1),
    enterpriseValueBillion: r(evM / 1000, 1),
    impliedEquityValueBillion: r(eqM / 1000, 1),
    wacc: D.wacc,
    terminalGrowthRate: d.dcf.longTermGrowthRate,
    forecastRows,
    /* THE SENSITIVITY GRID AND THE AXES IT IS PRINTED AGAINST.
       This object is built field by field, and these two were never added —
       so `dcfResult.sensitivity` and `dcfResult.sensitivityAxes` were both
       undefined on the valuation screen and the grid rendered NO cells at
       all: twenty-five blanks and a line reading "Hover a cell to inspect the
       valuation at that pair."
       The engine has computed both all along. It is the handover that lost
       them, which is why nothing in `verify` saw it: every check of the grid's
       ARITHMETIC passed, because the arithmetic was never wrong. */
    sensitivity: D.sensitivity,
    sensitivityAxes: D.sensitivityAxes,
  };
}

// Both the model and the DCF for a source with the current slider positions
// applied, for the full-screen views. One run, so every schedule on those
// screens comes from the same calculation that produced the headline value.
export function buildFullModel(source: any, drivers: ValuationDrivers): any {
  const d = buildOverridden(source, drivers);
  const M: any = buildModel(d);
  const D: any = buildDCF(M, d);
  return { model: M, dcf: D, applied: d };
}

// The engine model for a source with the current slider positions applied.
// Exported so the dashboard can read forecast ratios off the same schedules the
// valuation uses, rather than rebuilding the forecast a second way.
export function buildModelFor(source: any, drivers?: ValuationDrivers): any {
  const d = drivers ? buildOverridden(source, drivers) : source;
  return buildModel(d);
}

// ---------------------------------------------------------------------------
// THE VALUATION RANGE — what feeds the football field chart
// ---------------------------------------------------------------------------
// The published range is not an invented band around a single number. It is the
// two valuation methods the model actually runs, each widened by the same
// sensitivity steps the grid already uses, which is exactly how the football
// field in the Excel workbook is built (DCF sheet rows 120 to 144):
//
//   perpetuity, at terminal growth plus and minus one percentage point
//   exit multiple, at the exit EBITDA multiple plus and minus one turn
//   the 52-week trading range, for comparison
//
// Nothing here is a confidence interval and none of it is a forecast of the
// share price. Each bar is a value the model produces under stated inputs.
/**
 * ONE THING A ROW RESTS ON, as the sheet behind a tapped row lists it
 * (`VALUATION_SIDE_BY_SIDE_SPEC` rule 10, job B7). A number is a value per
 * share and the screen formats it in the company's currency; a string is
 * already worded.
 */
export interface BandAssumption {
  label: string;
  value: string | number;
}

export interface ValuationBand {
  label: string;
  low: number;
  high: number;
  point: number;
  detail: string;
  /** What the row's range was flexed on and what was held. */
  assumptions?: BandAssumption[];
}

/** Why the income approach has no bands, in the engine's own words. */
export interface ApproachRefusal {
  code: string | null;
  message: string;
}

/**
 * THE INCOME APPROACH'S BANDS, AND THE REASON THERE ARE NONE (job B4).
 *
 * `valuationBandsFor` returns `[]` for a refused company, which is correct and
 * silent: the screen could say there was no range but not why, and rule 6 of
 * `VALUATION_SIDE_BY_SIDE` wants the engine's own sentence in the row rather
 * than a blank. The build is the same one, so the refusal comes back from it
 * rather than from a second pass — a second pass could also disagree with the
 * first.
 */
export function valuationBandsWithRefusal(
  source: any,
  drivers: ValuationDrivers,
  marketPriceOverride?: number | null
): { bands: ValuationBand[]; refusal: ApproachRefusal | null } {
  try {
    const d = buildOverridden(source, drivers);
    if (typeof marketPriceOverride === 'number' && marketPriceOverride > 0) {
      d.dcf.sharePrice = marketPriceOverride;
    }
    const M: any = buildModel(d);
    const D: any = buildDCF(M, d);
    if (!D.applicable) {
      return {
        bands: [],
        refusal: {
          code: typeof D.code === 'string' ? D.code : null,
          message:
            typeof D.message === 'string' && D.message.trim()
              ? D.message
              : 'The income approach was refused and the engine gave no reason, which is itself a fault.',
        },
      };
    }
    return { bands: valuationBandsFor(source, drivers, marketPriceOverride), refusal: null };
  } catch (err) {
    return {
      bands: [],
      refusal: {
        code: null,
        message:
          'The income approach could not be built for this company. ' +
          'Nothing is shown rather than a figure that means nothing.',
      },
    };
  }
}

/**
 * THE TWO INCOME ROWS' NAMES, once: the screen's bars and the workbook's
 * Valuation summary both print them, and two spellings of one row would read
 * as two rows.
 */
export const PERPETUITY_BAND_LABEL = 'Income — DCF, perpetuity growth';
export const EXIT_BAND_LABEL = 'Income — DCF, EV / EBITDA exit multiple';

export function valuationBandsFor(
  source: any,
  drivers: ValuationDrivers,
  marketPriceOverride?: number | null
): ValuationBand[] {
  try {
    const d = buildOverridden(source, drivers);
    if (typeof marketPriceOverride === 'number' && marketPriceOverride > 0) {
      d.dcf.sharePrice = marketPriceOverride;
    }
    const M: any = buildModel(d);
    const D: any = buildDCF(M, d);
    if (!D.applicable) return [];

    const bands: ValuationBand[] = [];

    // The sensitivity grids are [waccStep][otherStep]. The middle wacc row is
    // the base WACC, so reading across it varies only the terminal assumption.
    const middle = Math.floor((d.dcf.sensitivity.waccSteps.length - 1) / 2);
    const growthRow: number[] = (D.sensitivity?.perpetuity || [])[middle] || [];
    const multipleRow: number[] = (D.sensitivity?.exitMultiple || [])[middle] || [];

    const clean = (row: number[]) =>
      row.filter((v) => typeof v === 'number' && isFinite(v) && v > 0);

    const growthValues = clean(growthRow);
    if (growthValues.length) {
      const growthPct = (d.dcf.longTermGrowthRate ?? 0) * 100;
      const step = (d.dcf.sensitivity.growthSteps.slice(-1)[0] ?? 0.01) * 100;
      bands.push({
        label: PERPETUITY_BAND_LABEL,
        low: Math.min(...growthValues),
        high: Math.max(...growthValues),
        point: r(D.perpetuity.valuePerShare, 2),
        detail: `terminal growth ${(growthPct - step).toFixed(1)}% to ${(
          growthPct + step
        ).toFixed(1)}%`,
        assumptions: [
          { label: 'Growth after the forecast, moved', value: `${(growthPct - step).toFixed(1)}% to ${(growthPct + step).toFixed(1)}%` },
          { label: 'Growth at the point', value: `${growthPct.toFixed(1)}%` },
          { label: 'Discount rate, held', value: `${(D.wacc * 100).toFixed(1)}%` },
        ],
      });
    }

    const multipleValues = clean(multipleRow);
    if (multipleValues.length) {
      const multiple = d.dcf.exitEbitdaMultiple ?? 0;
      const step = d.dcf.sensitivity.multipleSteps.slice(-1)[0] ?? 1;
      const whereFrom =
        source.meta?.source === 'analyst model' || !source.provenance?.exitMultiple
          ? 'taken from the market'
          : 'an assumption, not read off this company\'s market';
      bands.push({
        // THE METHOD'S ONE NAME (TEARSHEET_SPEC D4). This read `EV / EBITDA
        // exit`, and a bare `exit` is on the banned list: `exit` is a
        // recommendation, and only the fixed phrase `exit multiple` is
        // exempt. Found by job B4's scan over every row string.
        label: EXIT_BAND_LABEL,
        low: Math.min(...multipleValues),
        high: Math.max(...multipleValues),
        point: r(D.exitMultipleValuation.valuePerShare, 2),
        // Worth naming plainly, and naming honestly: for the curated Apple
        // file the multiple came from the workbook it was built from, which
        // took it off the market. For a derived company it is a flat
        // assumption, and saying "taken from the market" of a number nobody
        // read off any market was a claim this model could not support
        // (KI-19). The bar is an income approach either way — the five
        // forecast years are discounted cash flow and only the terminal value
        // is a multiple — but where the multiple came from is now stated.
        detail: `exit multiple ${(multiple - step).toFixed(1)}x to ${(
          multiple + step
        ).toFixed(1)}x, ${whereFrom}`,
        assumptions: [
          { label: 'Exit multiple, moved', value: `${(multiple - step).toFixed(1)}\u00D7 to ${(multiple + step).toFixed(1)}\u00D7` },
          { label: 'Multiple at the point', value: `${multiple.toFixed(1)}\u00D7` },
          { label: 'Where the multiple came from', value: whereFrom },
          { label: 'Discount rate, held', value: `${(D.wacc * 100).toFixed(1)}%` },
        ],
      });
    }

    return bands;
  } catch {
    return [];
  }
}

// Apple's curated, Excel-verified data file, exported so the dashboard can run
// it directly.
export const AAPL_SOURCE = AAPL_DATA;

// Back-compatible wrapper: Apple's curated model.
export function calculateDCF(drivers: ValuationDrivers): DCFResult {
  return calculateDCFFor(AAPL_DATA, drivers);
}

// ---------------------------------------------------------------------------
// PRE-RUN THE BASE APPLE MODEL (module load time)
// ---------------------------------------------------------------------------
const _M: any = buildModel(AAPL_DATA);
const _D: any = buildDCF(_M, AAPL_DATA);
const _nH: number = _M.nH;

// Historical operating cash flow per year (from reported data in the data file)
// FY2023 and FY2024 are known filings; FY2025 is derived from model components.
const _histOCF: number[] = [110543, 118254, 0];
const _histCapex: number[] = [10959, 9447, 12715];
_histOCF[2] = r(
  (_M.netIncome[2] ?? 0)
  + (_M.depreciationAmortisation[2] ?? 0)
  + (_M.stockBasedCompensation[2] ?? 0)
  - (_M.wc.accountsReceivable.change[2] ?? 0)
  - (_M.wc.inventory.change[2] ?? 0)
  + (_M.wc.accountsPayable.change[2] ?? 0)
  + (_M.wc.accruedExpenses.change[2] ?? 0)
  - (_M.wc.otherCurrentAssets.change[2] ?? 0)
  - (_M.wc.deferredTaxAssets.change[2] ?? 0)
);

const _lastH = _nH - 1;
const _netDebtM: number =
  (_M.balanceSheet.longTermDebt[_lastH] ?? 0)
  - (_M.balanceSheet.cashAndSecurities[_lastH] ?? 0);
const _ebitdaLast: number = _M.ebitda[_lastH] ?? 1;
const _revLast: number = _M.revenue[_lastH] ?? 1;

// Default drivers from the real engine (first forecast year)
const _realWacc: number = (_D.applicable ? _D.wacc : 0.0936) * 100;
const _rg26 = r(((_M.revenue[_nH] ?? _revLast) / _revLast - 1) * 100, 1);
const _ebit26 = _M.ebit[_nH] ?? 0;
const _rev26  = _M.revenue[_nH] ?? 1;

const AAPL_DEFAULT_DRIVERS: ValuationDrivers = {
  revenueGrowthPct:   _rg26,
  operatingMarginPct: r((_ebit26 / _rev26) * 100, 1),
  taxRatePct:         r((_M.taxRate[_nH] ?? 0.152) * 100, 1),
  capexPctOfRev:      r(Math.abs((_M.ppe.capex[_nH] ?? 0) / _rev26) * 100, 1),
  waccPct:            r(_realWacc, 1),
  terminalGrowthPct:  r((AAPL_DATA.dcf.longTermGrowthRate ?? 0.04) * 100, 1),
  // net debt in billions; negative = net cash (Apple has net cash)
  netDebtBillion:     r(_netDebtM / 1000, 2),
  sharesOutstandingBillion: r((AAPL_DATA.dcf.dilutedSharesCount ?? 14714.676) / 1000, 3),
};

// THE FIVE RATIOS — the same calculation every company gets, fed from Apple's
// reported years so the curated and derived views are comparable. The score,
// its radar and its badge were removed on 4 November 2026 (S2); the ratios are
// the part a reader can check.
const _healthRows = _M.years.slice(0, _nH).map((year: number, i: number) => ({
  fiscalYear: year,
  revenue: _M.revenue[i],
  operatingIncome: _M.ebit[i],
  netIncome: _M.netIncome[i],
  depreciation: _M.depreciationAmortisation[i],
  cash: _M.balanceSheet.cashAndSecurities[i],
  currentAssets:
    (_M.balanceSheet.cashAndSecurities[i] ?? 0) +
    (_M.wc.accountsReceivable.ending[i] ?? 0) +
    (_M.wc.inventory.ending[i] ?? 0) +
    (_M.wc.otherCurrentAssets.ending[i] ?? 0) +
    (_M.wc.deferredTaxAssets.ending[i] ?? 0),
  currentLiabilities:
    (_M.wc.accountsPayable.ending[i] ?? 0) + (_M.wc.accruedExpenses.ending[i] ?? 0),
  longTermDebt: _M.balanceSheet.longTermDebt[i],
  totalAssets: _M.balanceSheet.totalAssets[i],
  operatingCashFlow: _histOCF[i],
}));

const AAPL_RATIOS = computePlainRatios(_healthRows);

// ---------------------------------------------------------------------------
// COMPANY RECORDS
// ---------------------------------------------------------------------------
export const COMPANIES_DATA: Record<string, CompanyData> = {

  AAPL: {
    ticker:          'AAPL',
    name:            'Apple Inc.',
    isin:            'US0378331005',
    currency:        'USD',
    currencySymbol:  '$',
    price:           AAPL_DATA.dcf.sharePrice,
    priceChangePct:  -1.23,   // placeholder — will come from fetcher
    marketCapStr:    r(AAPL_DATA.dcf.sharePrice * AAPL_DATA.dcf.dilutedSharesCount / 1e6, 2) + 'T',
    // The curated record's three ratios, under the same rule as every other
    // company's: a ratio the filing cannot support is absent rather than nought
    // (`docs/STUDIO_SPEC.md` conflict 6). Apple's filing supports all three, so
    // nothing here is null today — the guard is the rule, not a fix.
    roePct:
      typeof _M.ratios.roe[_lastH] === 'number' && isFinite(_M.ratios.roe[_lastH])
        ? r(_M.ratios.roe[_lastH] * 100, 1)
        : null,
    roaPct:
      typeof _M.ratios.roa[_lastH] === 'number' && isFinite(_M.ratios.roa[_lastH])
        ? r(_M.ratios.roa[_lastH] * 100, 1)
        : null,
    opMarginPct: _rev26 ? r((_ebit26 / _rev26) * 100, 1) : null,
    // G10, as for every other company: one decimal rule, a real minus sign
    // and the multiplication sign. Apple is in net cash, so this is negative.
    netDebtEbitda:   asMultiple(_ebitdaLast ? _netDebtM / _ebitdaLast : null),
    sector:          'Technology',
    exchange:        'NASDAQ',
    description:     'Designer and maker of iPhone, Mac, iPad, wearables, and the Services ecosystem.',
    engineBacked:    true,
    financials: {
      years: _M.years.slice(0, _nH).map((y: number) => 'FY' + String(y).slice(2)),
      revenue:           _M.revenue.slice(0, _nH).map((v: number | null) => r(v ?? 0)),
      revenueGrowth:     _M.revenueGrowth.slice(0, _nH).map((v: number | null) => r((v ?? 0) * 100, 1)),
      // As reported: the filed gross margin, D&A and SBC inside cost of sales.
      grossMargin:       _M.grossMarginReportedBasis.slice(0, _nH).map((v: number | null) => r((v ?? 0) * 100, 1)),
      ebitdaMargin:      _M.ebitda.slice(0, _nH).map((v: number | null, i: number) =>
        r(((v ?? 0) / (_M.revenue[i] ?? 1)) * 100, 1)),
      netIncome:         _M.netIncome.slice(0, _nH).map((v: number | null) => r(v ?? 0)),
      operatingCashFlow: _histOCF.slice(0, _nH),
      freeCashFlow:      _histOCF.slice(0, _nH).map((ocf, i) => ocf - _histCapex[i]),
      totalDebt:         _M.balanceSheet.longTermDebt.slice(0, _nH).map((v: number | null) => r(v ?? 0)),
      cashAndEquivalents:_M.balanceSheet.cashAndSecurities.slice(0, _nH).map((v: number | null) => r(v ?? 0)),
      capex:             _histCapex.slice(0, _nH),
    },
    dataSource:      'SEC EDGAR',
    defaultDrivers:  AAPL_DEFAULT_DRIVERS,
    plainRatios:     AAPL_RATIOS,
    excelModels: [
      {
        label: '3-Statement Model',
        url: 'https://drive.google.com/file/d/1JXl7kpF8iZw5KVpKFd4IUkvUYcdoY51X/view?usp=sharing',
      },
      {
        label: 'DCF Valuation Model',
        url: 'https://drive.google.com/file/d/13pl9-M7EskMqasRM6dCHepnqnUfymS5D/view?usp=sharing',
      },
    ],
    recentNews: [
      {
        id: '1',
        time: 'Loading...',
        headline: 'Live news will appear here once the news fetcher is connected.',
        source: 'Marginalia',
        type: 'PLACEHOLDER',
      },
    ],
  },

  // Only companies with a real, hand-built data file live here. Everything
  // else is fetched and modelled on demand — see src/data/autoCompany.ts.

};