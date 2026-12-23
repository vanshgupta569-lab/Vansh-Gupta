// FILE: src/components/valuationSections.tsx
// Marginalia — valuation range and ratio sections
//
// Two blocks that sit under the header on the company screen:
//
//   FootballField — every value the model produces, side by side, against the
//                   price the shares actually trade at
//   RatioBand     — the ratios, reported years and forecast years, each with
//                   the formula that produced it
//
// Neither invents anything. The football field draws only bars the engine
// computed; the ratio band prints only ratios that could be worked out from
// what the filing gave us, and leaves the rest off the screen rather than
// filling them with zeroes.

import React, { useMemo, useState } from 'react';
import { ValuationBand } from '../data/companies';
import { RATIO_DEFINITIONS } from '../data/ratios.js';
import { EYEBROW, UI, BODY, SidePanel } from './instrument';

// ---------------------------------------------------------------------------
// FOOTBALL FIELD
// ---------------------------------------------------------------------------

// A bar can come from any of the three approaches to value, plus one bar that
// is not a valuation at all. The variant decides how it is drawn, so a reader
// can tell at a glance which bars are this model's own work and which are the
// market's. Oxblood is reserved for the income approach; the market approach
// gets the paper colour; anything that is only there for reference stays grey.
export interface FieldBand extends ValuationBand {
  variant?: 'income' | 'market' | 'asset' | 'reference';
}

interface FootballFieldProps {
  bands: FieldBand[];
  /**
   * RULES 6 TO 8 (job B4): what was refused and why, the fixed caption, and
   * the neutral non-overlap sentence. Taken from `valuationSummary` rather
   * than worked out here, so the chart and the export cannot disagree about
   * which approaches were attempted.
   */
  approaches?: {
    attempted: number;
    shown: number;
    refused: { variant: string; label: string; reason: string }[];
    caption: string;
    overlapNote: string | null;
  };
  marketPrice: number;
  fiftyTwoWeekHigh?: number | null;
  fiftyTwoWeekLow?: number | null;
  currencySymbol: string;
}

/**
 * WORDS THE PRICE LINE PASSES BEHIND (KI-44): positioned above the line
 * (`z-10`), on the panel ground the valuation section is drawn on, with a
 * little room either side so the line stops short of the letters.
 */
const TEXT_OVER_LINE = 'relative z-20 bg-panel px-1.5 -mx-1.5';

export const FootballField: React.FC<FootballFieldProps> = ({
  bands,
  approaches,
  marketPrice,
  fiftyTwoWeekHigh,
  fiftyTwoWeekLow,
  currencySymbol,
}) => {
  // The 52-week range is a fact about the market, not an output of the model,
  // so it is drawn in a different colour and labelled as such. It is included
  // because a valuation that sits far outside the range the shares have
  // actually traded in is worth noticing.
  const rows: FieldBand[] = useMemo(() => {
    const out: FieldBand[] = [...bands];
    if (
      typeof fiftyTwoWeekLow === 'number' &&
      typeof fiftyTwoWeekHigh === 'number' &&
      fiftyTwoWeekHigh > fiftyTwoWeekLow
    ) {
      out.push({
        label: '52-week trading range',
        low: fiftyTwoWeekLow,
        high: fiftyTwoWeekHigh,
        point: marketPrice,
        detail: 'where the shares have actually traded',
        variant: 'reference',
      });
    }
    return out;
  }, [bands, fiftyTwoWeekHigh, fiftyTwoWeekLow, marketPrice]);

  const scale = useMemo(() => {
    const values: number[] = [marketPrice];
    for (const row of rows) values.push(row.low, row.high);
    const usable = values.filter((v) => typeof v === 'number' && isFinite(v) && v > 0);
    if (usable.length < 2) return null;

    const rawMin = Math.min(...usable);
    const rawMax = Math.max(...usable);
    const pad = Math.max((rawMax - rawMin) * 0.12, rawMax * 0.02);
    const min = Math.max(0, rawMin - pad);
    const max = rawMax + pad;
    return { min, max, span: max - min };
  }, [rows, marketPrice]);

  // RULE 10 (job B7): the same rows as a table, so nothing on this chart is
  // carried by colour or position alone, and the row a reader tapped, whose
  // assumptions open in a panel (a bottom sheet on a phone).
  const [asTable, setAsTable] = useState(false);
  const [opened, setOpened] = useState<FieldBand | null>(null);

  if (!rows.length || !scale) return null;

  const pos = (value: number) =>
    Math.min(100, Math.max(0, ((value - scale.min) / scale.span) * 100));

  // Rule 9: rounded on the chart and in the table, exact in the panel.
  const fmt = (value: number) =>
    `${currencySymbol}${value.toLocaleString(undefined, {
      maximumFractionDigits: value >= 1000 ? 0 : 2,
    })}`;
  const exact = (value: number) =>
    `${currencySymbol}${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const hasPointOf = (row: FieldBand) => typeof row.point === 'number' && isFinite(row.point);
  // One figure rather than a range is drawn as a tick and printed as one number.
  const isPointRow = (row: FieldBand) => pos(row.high) - pos(row.low) < 0.9;
  const rangeText = (row: FieldBand) =>
    isPointRow(row) && hasPointOf(row) ? fmt(row.point as number) : `${fmt(row.low)} – ${fmt(row.high)}`;
  const whereIsPrice = (row: FieldBand) =>
    marketPrice >= row.low && marketPrice <= row.high
      ? 'inside'
      : marketPrice > row.high
      ? 'above'
      : 'below';
  // The numbers a check reads off each row, the same on the chart and the table.
  const rowData = (row: FieldBand) => ({
    'data-variant': row.variant ?? 'income',
    'data-label': row.label,
    'data-low': String(row.low),
    'data-high': String(row.high),
    'data-point': hasPointOf(row) ? String(row.point) : '',
    'data-range': rangeText(row),
  });
  const openOnKey = (row: FieldBand) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpened(row);
    }
  };

  return (
    <section className="border-t border-line pt-8 sm:pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
        <h2 className="font-serif text-xl sm:text-2xl text-[#F2F0EA]">
          Football field
        </h2>
        <span className="font-figure text-[12px] tracking-[0.2em] text-[#8A8A8F] uppercase">
          02 — valuation range
        </span>
      </div>

      <p className="text-[15px] leading-relaxed text-[#8A8A8F] max-w-2xl mb-7">
        The standard way an analyst lays out every value a company could be
        worth, side by side, against what it actually trades at. The oxblood
        bars are the income approach, this model's own discounted cash flow.
        The pale solid bar is the market approach, taken from what buyers pay
        for comparable companies. The dashed bar is the asset approach, a floor
        rather than an estimate. The grey bar is not a valuation at all, only
        the range the shares have traded in. There is no confidence interval here
        and no forecast of the share price: the width of a bar is the range its
        own method gives when its main assumption is moved, nothing more.
      </p>

      {/* RULE 10: THE SAME ROWS AS A TABLE. One button, the house's pressed
          state, saying what pressing it will show. */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <span className={`${UI} text-quiet`}>Select a row to see what it rests on.</span>
        <button
          type="button"
          aria-pressed={asTable}
          data-field-view={asTable ? 'table' : 'chart'}
          onClick={() => setAsTable((v) => !v)}
          className={`h-9 sm:h-8 px-3 border text-[13px] cursor-pointer ${
            asTable
              ? 'bg-panel border-accent text-ink font-semibold'
              : 'border-line-control text-muted hover:text-ink'
          }`}
        >
          {asTable ? 'View as chart' : 'View as table'}
        </button>
      </div>

      {asTable ? (
        <FieldTable
          rows={rows}
          refused={approaches?.refused ?? []}
          marketPrice={marketPrice}
          fmt={fmt}
          rangeText={rangeText}
          hasPointOf={hasPointOf}
          isPointRow={isPointRow}
          rowData={rowData}
          onOpen={setOpened}
          openOnKey={openOnKey}
        />
      ) : (
      <>

      {/* One vertical line for the market price, drawn across every bar. It has
          to span the whole chart: a reader needs to see, at a glance, which
          bars the traded price falls inside and which it does not. Drawn as an
          overlay on the same 0-100% scale the bars use, so it lines up.

          THE LINE PASSES BEHIND THE WORDS, NOT THROUGH THEM (KI-44). It ran
          through the sentence under every bar on a phone and two of five on a
          desktop, and a rule through text reads as text struck out. Every line
          of words in a row sits on `TEXT_OVER_LINE`: the section's own panel
          ground, above the line, so the line is knocked out where the words
          are and drawn everywhere else. One line, one price, nothing moved. */}
      <div className="relative">
        <div
          data-price-line
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#F2F0EA]/70 z-10"
          style={{ left: `${pos(marketPrice)}%` }}
        />

        <div className="space-y-6">
          {rows.map((row) => {
            const left = pos(row.low);
            const right = pos(row.high);
            const width = Math.max(right - left, 0.6);
            // A ROW CAN HAVE NO POINT (job B3). The asset approach's point was
            // the median of its surviving measures, which is an average across
            // measures that answer different questions — the thing standing
            // decision 4 forbids. Rule 5 allows a point only where there is no
            // honest range, so a row with a real range now arrives with
            // `point: null` and nothing is drawn for it.
            const hasPoint = hasPointOf(row);
            const pointPos = hasPoint ? pos(row.point as number) : 0;
            const isReference = row.variant === 'reference';
            // A method can produce one figure rather than a range: the asset
            // approach often has a single surviving measure. Drawing that as a
            // rectangle 0.6% wide looks like a rendering fault, so a single
            // value is drawn as a tick. The shape carries the meaning: a bar is
            // a range, a tick is one number.
            const isPoint = isPointRow(row);
            const barTone =
              row.variant === 'reference'
                ? 'bg-[#8A8A8F]/8 border-[#8A8A8F]/30'
                : row.variant === 'market'
                ? 'bg-[#F2F0EA]/14 border-[#F2F0EA]/75'
                : row.variant === 'asset'
                // Dashed, because this bar is a floor rather than an estimate.
                // The broken edge says "boundary" where a solid one would say
                // "answer", and that is exactly the difference.
                ? 'bg-[#F2F0EA]/5 border-[#F2F0EA]/45 border-dashed'
                : 'bg-[#8B1E1E]/25 border-[#8B1E1E]/60';

            return (
              <div
                key={row.label}
                role="button"
                tabIndex={0}
                aria-label={`${row.label}, ${rangeText(row)}. Show what it rests on`}
                data-field-row
                {...rowData(row)}
                onClick={() => setOpened(row)}
                onKeyDown={openOnKey(row)}
                className="cursor-pointer -mx-2 px-2 py-1 transition-colors hover:bg-panel focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 mb-2" data-field-label>
                  <span className={`font-figure text-[13px] tracking-wider text-[#F2F0EA] uppercase ${TEXT_OVER_LINE}`}>
                    {row.label}
                  </span>
                  <span className={`font-figure text-[13px] text-[#8A8A8F] ${TEXT_OVER_LINE}`}>
                    {rangeText(row)}
                  </span>
                </div>

                <div className="relative h-7" data-field-bar>
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center">
                    <div className="h-px w-full bg-[#222228]" />
                  </div>

                  {isPoint ? (
                    <div
                      className={`absolute inset-y-0 w-[3px] ${
                        row.variant === 'asset'
                          ? 'bg-[#F2F0EA]/70'
                          : row.variant === 'market'
                          ? 'bg-[#F2F0EA]/85'
                          : 'bg-[#8B1E1E]'
                      }`}
                      style={{ left: `${left}%` }}
                    />
                  ) : (
                    <div
                      className={`absolute inset-y-1 border ${barTone}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  )}

                  {!isReference && !isPoint && hasPoint && (
                    <div
                      className="absolute inset-y-0 w-px bg-[#F2F0EA]/40"
                      style={{ left: `${pointPos}%` }}
                      title={`base case ${fmt(row.point as number)}`}
                    />
                  )}
                </div>

                <div className={`font-sans text-[13px] leading-snug text-[#8A8A8F] mt-1.5 w-fit max-w-full ${TEXT_OVER_LINE}`} data-field-sentence>
                  {row.detail}
                  {!isReference && !isPoint && hasPoint
                    ? ` · base case ${fmt(row.point as number)}`
                    : ''}
                  <span className="ml-2 text-[#8A8A8F]">
                    · market price sits {whereIsPrice(row)} this range
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---- RULE 6: AN APPROACH THAT WAS REFUSED IS STILL A ROW ----------
          A refused approach left out of the chart leaves a reader looking at
          two approaches in agreement with nothing said about the third, which
          is the most misleading shape this screen can take. The row carries
          the engine's own sentence; it has no bar, because there is no range,
          and the dashes say that rather than a bar of zero width. */}
      {approaches?.refused?.length ? (
        <div className="mt-6 space-y-4 border-t border-[#222228] pt-5">
          {approaches.refused.map((r) => (
            <div key={r.variant} data-field-refused={r.variant} data-label={r.label}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 mb-1">
                <span className="font-figure text-[13px] tracking-wider text-[#8A8A8F] uppercase">
                  {r.label}
                </span>
                <span className="font-figure text-[13px] text-[#8A8A8F]">—</span>
              </div>
              <div className="font-sans text-[13px] leading-snug text-[#8A8A8F] max-w-2xl">
                {r.reason}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* The scale, with the market price labelled directly under its line. */}
      <div className="relative mt-6 pt-4 border-t border-[#222228]">
        <div className="flex justify-between font-figure text-[12px] text-[#8A8A8F]">
          <span>{fmt(scale.min)}</span>
          <span>{fmt(scale.max)}</span>
        </div>
        <div
          data-price-label
          className="absolute top-4 font-figure text-[12px] text-[#F2F0EA] whitespace-nowrap"
          style={{
            left: `${Math.min(88, Math.max(12, pos(marketPrice)))}%`,
            transform: 'translateX(-50%)',
          }}
        >
          market price {fmt(marketPrice)}
        </div>
      </div>
      </>
      )}

      {/* ---- RULES 7 AND 8 -------------------------------------------------
          The caption is fixed wording and comes from one constant, so this
          page and the workbook cannot word it differently. The non-overlap
          sentence is neutral and appears only where no two of the shown
          ranges intersect — never as a verdict on which one is right. */}
      {approaches ? (
        <div className="mt-5 font-sans text-[13px] leading-relaxed text-[#8A8A8F]">
          {approaches.overlapNote ? <span>{approaches.overlapNote} </span> : null}
          <span>{approaches.caption}</span>
        </div>
      ) : null}

      {/* RULE 10: A TAPPED ROW OPENS WHAT IT RESTS ON — a bottom sheet on a
          phone, a side panel on a desktop — with its figures exact (rule 9). */}
      {opened ? (
        <SidePanel
          ariaLabel={`What ${opened.label} rests on`}
          eyebrow="Valuation range"
          title={opened.label}
          closeLabel="Close"
          onClose={() => setOpened(null)}
          data={{ 'field-sheet': opened.label }}
        >
          <dl className="mt-4 border-t border-line pt-3">
            {(
              [
                ['Low', exact(opened.low)],
                ...(hasPointOf(opened) ? [[opened.variant === 'reference' ? 'Price' : 'Point', exact(opened.point as number)]] : []),
                ['High', exact(opened.high)],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-1">
                <dt className={`${EYEBROW} text-quiet`}>{k}</dt>
                <dd className="font-figure text-[15px] tabular-nums text-ink" data-sheet-figure={k}>{v}</dd>
              </div>
            ))}
          </dl>
          {/* The row's sentence only where the list below does not already
              say it: the asset row's word on what its balance sheet holds, the
              trading range, or a row with no list. */}
          {opened.detail && (!opened.assumptions?.length || opened.variant === 'asset') ? (
            <p className={`${BODY} text-read mt-3`}>{opened.detail}</p>
          ) : null}
          {opened.assumptions?.length ? (
            <div className="mt-4 border-t border-line pt-3">
              <div className={`${EYEBROW} text-quiet mb-1.5`}>What it rests on</div>
              <dl>
                {opened.assumptions.map((a) => (
                  <div key={a.label} className="flex items-baseline justify-between gap-4 py-1" data-sheet-assumption>
                    <dt className={`${UI} text-muted shrink-0`}>{a.label}</dt>
                    <dd className={`${UI} text-read text-right min-w-0 break-words tabular-nums`}>
                      {typeof a.value === 'number' ? exact(a.value) : a.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          <p className={`${UI} text-quiet mt-4 border-t border-line pt-3`}>
            The market price, {fmt(marketPrice)}, sits {whereIsPrice(opened)} this range.
          </p>
        </SidePanel>
      ) : null}
    </section>
  );
};

/**
 * THE SAME ROWS AS A TABLE (rule 10, job B7). Every figure the chart draws,
 * in words and numbers, so nothing depends on colour or on reading a position
 * off an axis: each approach, its low, its point and its high, the refused
 * approaches with their reasons, and the market price the rows are read
 * against. The figures come from the chart's own formatting, so the two views
 * cannot print a row differently.
 */
const FieldTable: React.FC<{
  rows: FieldBand[];
  refused: { variant: string; label: string; reason: string }[];
  marketPrice: number;
  fmt: (v: number) => string;
  rangeText: (row: FieldBand) => string;
  hasPointOf: (row: FieldBand) => boolean;
  isPointRow: (row: FieldBand) => boolean;
  rowData: (row: FieldBand) => Record<string, string>;
  onOpen: (row: FieldBand) => void;
  openOnKey: (row: FieldBand) => (e: React.KeyboardEvent) => void;
}> = ({ rows, refused, marketPrice, fmt, rangeText, hasPointOf, isPointRow, rowData, onOpen, openOnKey }) => {
  const cell = 'py-2.5 pl-3 text-right font-figure text-[13px] tabular-nums align-top';
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" data-field-table>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className={`${EYEBROW} text-quiet text-left py-2 pr-3`}>Approach</th>
            <th scope="col" className={`${EYEBROW} text-quiet text-right py-2 pl-3`}>Low</th>
            <th scope="col" className={`${EYEBROW} text-quiet text-right py-2 pl-3`}>Point</th>
            <th scope="col" className={`${EYEBROW} text-quiet text-right py-2 pl-3`}>High</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const one = isPointRow(row) && hasPointOf(row);
            return (
              <tr
                key={row.label}
                tabIndex={0}
                aria-label={`${row.label}, ${rangeText(row)}. Show what it rests on`}
                data-table-row
                {...rowData(row)}
                onClick={() => onOpen(row)}
                onKeyDown={openOnKey(row)}
                className="border-b border-line cursor-pointer transition-colors hover:bg-panel focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
              >
                <th scope="row" className="py-2.5 pr-3 text-left align-top font-normal">
                  <div className={`${UI} text-ink`}>{row.label}</div>
                  {row.detail ? <div className={`${UI} text-quiet mt-0.5`}>{row.detail}</div> : null}
                </th>
                <td className={`${cell} text-read`}>{one ? '' : fmt(row.low)}</td>
                {/* The trading range's "point" is the market price, which has
                    its own row below; the chart draws no point for it either. */}
                <td className={`${cell} text-ink`}>
                  {hasPointOf(row) && row.variant !== 'reference' ? fmt(row.point as number) : '—'}
                </td>
                <td className={`${cell} text-read`}>{one ? '' : fmt(row.high)}</td>
              </tr>
            );
          })}
          {refused.map((r) => (
            <tr key={r.variant} className="border-b border-line" data-table-refused={r.variant} data-label={r.label}>
              <th scope="row" className="py-2.5 pr-3 text-left align-top font-normal">
                <div className={`${UI} text-muted`}>{r.label}</div>
                <div className={`${UI} text-quiet mt-0.5`}>{r.reason}</div>
              </th>
              <td colSpan={3} className={`${cell} text-quiet`}>not available</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr data-table-price={String(marketPrice)}>
            <th scope="row" className={`${UI} text-ink text-left py-2.5 pr-3 font-normal`}>Market price</th>
            <td colSpan={3} className={`${cell} text-ink`}>{fmt(marketPrice)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

// ---------------------------------------------------------------------------
// RATIO BAND
// ---------------------------------------------------------------------------

interface RatioPeriod {
  label: string;
  fiscalYear: number;
  forecast?: boolean;
  ratios: Record<string, { value: number | null; display: string | null }>;
}

interface RatioBandProps {
  reported: { periods: RatioPeriod[]; applicable: Record<string, boolean> };
  forecast: { periods: RatioPeriod[]; applicable: Record<string, boolean> };
}

export const RatioBand: React.FC<RatioBandProps> = ({ reported, forecast }) => {
  const [openFormula, setOpenFormula] = useState<string | null>(null);

  const periods = useMemo(
    () => [...reported.periods, ...forecast.periods],
    [reported.periods, forecast.periods]
  );

  // A ratio that never computed for this company is left off the screen
  // entirely. A software company has no inventory days; showing a row of
  // dashes would imply the figure exists and we failed to find it.
  const definitions = useMemo(
    () =>
      RATIO_DEFINITIONS.filter(
        (d: any) => reported.applicable[d.key] || forecast.applicable[d.key]
      ),
    [reported.applicable, forecast.applicable]
  );

  if (!periods.length || !definitions.length) return null;

  const groups: string[] = [];
  for (const d of definitions as any[]) {
    if (!groups.includes(d.group)) groups.push(d.group);
  }

  const firstForecast = reported.periods.length;

  return (
    <section className="border-t border-line pt-8 sm:pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
        <h2 className="font-serif text-xl sm:text-2xl text-[#F2F0EA]">
          How the business actually runs
        </h2>
        <span className="font-figure text-[12px] tracking-[0.2em] text-[#8A8A8F] uppercase">
          01 — ratios
        </span>
      </div>

      <p className="text-[15px] leading-relaxed text-[#8A8A8F] max-w-2xl mb-6">
        Reported years come from the filings. Forecast years are read off the
        model's own schedules, so you can see whether the forecast quietly
        assumes the business gets better at collecting cash than it has ever
        been. Balances are year end. Tap any ratio name for its formula.
      </p>

      <div className="overflow-x-auto -mx-5 sm:-mx-7 px-5 sm:px-7">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-b border-[#222228]">
              <th className="text-left font-figure text-[12px] tracking-[0.15em] text-[#8A8A8F] uppercase pb-3 pr-4">
                Ratio
              </th>
              {periods.map((period, i) => (
                <th
                  key={period.label + i}
                  className={`text-right font-figure text-[12px] tracking-[0.15em] uppercase pb-3 px-3 ${
                    period.forecast ? 'text-[#8B1E1E]' : 'text-[#8A8A8F]'
                  }`}
                >
                  {period.label}
                  {i === firstForecast && (
                    <span className="block text-[12px] tracking-normal normal-case text-[#8A8A8F]">
                      forecast
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {groups.map((group) => (
              <React.Fragment key={group}>
                <tr>
                  <td
                    colSpan={periods.length + 1}
                    className="font-figure text-[12px] tracking-[0.2em] text-[#8A8A8F] uppercase pt-5 pb-2"
                  >
                    {group}
                  </td>
                </tr>

                {(definitions as any[])
                  .filter((d) => d.group === group)
                  .map((d) => (
                    <React.Fragment key={d.key}>
                      <tr className="border-b border-[#222228]/60">
                        <td className="py-2.5 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFormula(openFormula === d.key ? null : d.key)
                            }
                            className="text-left text-[15px] text-[#F2F0EA] hover:text-[#8B1E1E] transition-colors"
                          >
                            {d.label}
                            <span className="ml-2 font-figure text-[12px] text-[#8A8A8F]">
                              {openFormula === d.key ? '−' : '?'}
                            </span>
                          </button>
                        </td>

                        {periods.map((period, i) => {
                          const cell = period.ratios[d.key];
                          return (
                            <td
                              key={period.label + i}
                              className={`py-2.5 px-3 text-right font-figure text-[15px] ${
                                cell?.display === null || cell?.display === undefined
                                  ? 'text-[#8A8A8F]'
                                  : period.forecast
                                  ? 'text-[#A1A1AA]'
                                  : 'text-[#F2F0EA]'
                              }`}
                            >
                              {cell?.display ?? '—'}
                            </td>
                          );
                        })}
                      </tr>

                      {openFormula === d.key && (
                        <tr>
                          <td
                            colSpan={periods.length + 1}
                            className="pb-4 pt-1 text-[14px] leading-relaxed text-[#8A8A8F]"
                          >
                            <span className="font-figure text-[#F2F0EA]">
                              {d.formula}
                            </span>
                            {d.note && <span className="block mt-1.5">{d.note}</span>}
                            {d.reportedOnly && (
                              <span className="block mt-1.5">
                                Shown for reported years only. The forecast
                                balance sheet accumulates cash by construction,
                                which would distort this ratio rather than
                                inform it.
                              </span>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default { FootballField, RatioBand };