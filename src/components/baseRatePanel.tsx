// FILE: src/components/baseRatePanel.tsx
//
// HOW OFTEN COMPANIES GREW THIS FAST, beside the valuation (build step 5, job
// D5; `docs/BASE_RATE_SPEC.md`). The figures and every word come from
// `src/data/baseRateLookup.ts`; this only sets them out.
//
// No red, no green, no pass or fail (rule 15): the bar is the palette's
// neutral read colour on its line colour, whatever the share. And the table
// is fetched only when this section is on screen, so its 190KB never slows a
// page that does not show it.
import React, { useEffect, useState } from 'react';
import {
  baseRateFor,
  describeBaseRate,
  modelCagr,
  inUsUniverse,
  METHOD_PAGE_SLUG,
  type BaseRateTable,
} from '../data/baseRateLookup';
import { explainerPath } from '../data/explainers';

export const BaseRatePanel: React.FC<{
  /** The engine's model, whose forecast revenue the growth is read from. */
  model: any;
  /** Where the figures came from: `meta.source`, `meta.currency`, `meta.currencyBasis.country`. */
  meta: any;
}> = ({ model, meta }) => {
  const [table, setTable] = useState<BaseRateTable | null>(null);
  const [failed, setFailed] = useState(false);
  const [useUsReference, setUseUsReference] = useState(false);

  useEffect(() => {
    let live = true;
    import('../data/baseRates.json')
      .then((m) => live && setTable((m as any).default ?? m))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const query = {
    source: meta?.source ?? null,
    currency: meta?.currency ?? null,
    country: meta?.currencyBasis?.country ?? null,
    // The model is in millions of its reporting currency.
    startRevenueUsd:
      typeof model?.revenue?.[model.nH - 1] === 'number' ? model.revenue[model.nH - 1] * 1_000_000 : null,
    cagr: modelCagr(model?.revenue, model?.nH),
    useUsReference,
  };

  if (failed) {
    return <p className="text-[14px] text-quiet">The base-rate table could not be loaded.</p>;
  }
  if (!table) {
    return <p className="text-[14px] text-quiet">Loading the base-rate table.</p>;
  }

  const result = baseRateFor(table, query);
  const words = describeBaseRate(result, query.cagr);
  // With a count, the first line is the count's own caption; without one, every
  // line is a sentence on its own.
  const caption = words.count ? words.lines[0] : null;
  const rest = words.count ? words.lines.slice(1) : words.lines;
  const offerReference = result.kind === 'notAvailable' && !inUsUniverse(query) && query.currency === 'USD';

  return (
    <div data-base-rate={result.kind} className="max-w-2xl">
      {words.model && <p className="text-[15px] leading-relaxed text-read mb-5">{words.model}</p>}
      {words.label && (
        <p data-base-rate-reference className="text-[13px] leading-snug text-quiet mb-3">
          {words.label}
        </p>
      )}
      {words.count && (
        <>
          <p className="font-display font-semibold text-ink tabular-nums" style={{ fontSize: 'var(--m-size-tile)' }}>
            <span data-base-rate-x>{words.count.x.toLocaleString('en-US')}</span> of{' '}
            <span data-base-rate-n>{words.count.n.toLocaleString('en-US')}</span>
          </p>
          {/* THE COUNT'S OWN SENTENCE, straight after it: it is what the two
              numbers are a count of, and read apart they say nothing. */}
          <p className="mt-1 text-[14px] leading-relaxed text-read">{caption}</p>
          {/* THE SAME DENOMINATOR AS THE SENTENCE (rule 17): a bar of N, filled X. */}
          <div
            data-base-rate-bar
            role="img"
            aria-label={`${words.count.x.toLocaleString('en-US')} of ${words.count.n.toLocaleString('en-US')}`}
            className="mt-3 h-2 w-full bg-line"
          >
            <div className="h-2 bg-read" style={{ width: `${(words.count.x / words.count.n) * 100}%` }} />
          </div>
        </>
      )}
      <div className="mt-4 space-y-2">
        {rest.map((line) => (
          <p key={line} className="text-[14px] leading-relaxed text-read">
            {line}
          </p>
        ))}
      </div>
      {offerReference && (
        <button
          type="button"
          data-base-rate-show-reference
          onClick={() => setUseUsReference(true)}
          className="mt-4 h-11 sm:h-9 px-4 border border-line-control text-[13px] text-ink hover:border-ink cursor-pointer"
        >
          Show the US reference group
        </button>
      )}
      <p className="mt-5 text-[13px]">
        <a href={explainerPath(METHOD_PAGE_SLUG)} className="text-read underline underline-offset-4 hover:text-ink">
          How these figures are made
        </a>
      </p>
    </div>
  );
};

export default BaseRatePanel;
