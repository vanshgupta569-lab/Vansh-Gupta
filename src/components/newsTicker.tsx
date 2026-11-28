// FILE: src/components/newsTicker.tsx
//
// THE HEADLINES, ON THE COMPANY OVERVIEW (Nihar, 29 November 2026).
//
// `VISUAL_SYSTEM.md` §1 puts "live tickers" on its Avoid list, beside flashing
// prices and a clock. This is the ONE NAMED EXCEPTION to that rule, recorded
// there and dated, and it lives on the Overview only — the valuation screen
// carries no news at all, because a screen whose subject is one company's
// worth should not have headlines crawling across it while you read.
//
// WHAT "CALM" MEANS HERE, point by point:
//
//   - IT CRAWLS SLOWLY, and it only crawls when the headlines are actually
//     wider than the space they are in. A strip that fits does not move.
//   - IT STOPS WHEN A READER IS TRYING TO READ IT: on hover, and on keyboard
//     focus reaching any link inside it, which is the half everybody forgets.
//   - IT HAS A VISIBLE PAUSE BUTTON, not a hidden one and not hover alone —
//     a reader on a touch screen cannot hover, and WCAG 2.2.2 asks for a
//     mechanism to stop anything that moves for more than five seconds.
//   - REDUCED MOTION GETS A STILL LIST. Not a paused crawl: a list, wrapped,
//     with every headline readable at once.
//   - THERE IS NO SECOND COPY. The usual seamless-loop trick renders the
//     headlines twice and hides one from screen readers; this travels out and
//     back instead, so every headline is in the page exactly once.
import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../design/motion';

export interface NewsItem {
  id: string | number;
  time: string;
  headline: string;
  source: string;
  url?: string;
}

/** Seconds per 100px travelled. Slow on purpose. */
const SECONDS_PER_100PX = 7;

export const NewsTicker: React.FC<{ items: NewsItem[]; loading?: boolean }> = ({ items, loading = false }) => {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement | null>(null);
  const strip = useRef<HTMLDivElement | null>(null);
  const [travel, setTravel] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);

  /* HOW FAR IT HAS TO GO, measured rather than guessed: the strip's width less
     the window's. Nought means it fits, and a strip that fits never moves. */
  useEffect(() => {
    const measure = () => {
      const b = box.current;
      const s = strip.current;
      if (!b || !s) return;
      setTravel(Math.max(0, Math.round(s.scrollWidth - b.clientWidth)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (box.current) observer.observe(box.current);
    if (strip.current) observer.observe(strip.current);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items]);

  const moving = !reduced && travel > 0 && !paused && !held;

  const row = (
    <>
      {items.map((news) => {
        const body = (
          <>
            <span className="text-quiet tabular-nums">{news.time}</span>
            <span className="text-read">{news.headline}</span>
            <span className="text-quiet">({news.source})</span>
          </>
        );
        return news.url ? (
          <a
            key={news.id}
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            /* FOCUS STOPS IT. A reader tabbing through the headlines is
               reading them; moving the thing they are reading away from under
               the cursor is the whole complaint about tickers. */
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            className="inline-flex items-center gap-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2F0EA]"
          >
            {body}
          </a>
        ) : (
          <span key={news.id} className="inline-flex items-center gap-2">
            {body}
          </span>
        );
      })}
    </>
  );

  if (!items.length) {
    return (
      <div className="border border-line bg-page px-4 py-3 font-figure text-[13px] text-quiet" data-news-ticker="empty">
        {loading ? 'Loading the news…' : 'No recent headlines found for this company.'}
      </div>
    );
  }

  /* A READER WHO HAS ASKED FOR LESS MOTION GETS A LIST, not a stopped crawl.
     Every headline wraps and is readable at once, which is what they were
     asking for. */
  if (reduced) {
    return (
      <div className="border border-line bg-page px-4 py-3" data-news-ticker="still">
        <div className="font-figure text-[13px] text-quiet mb-2">Recent headlines</div>
        <div className="flex flex-col gap-1.5 font-figure text-[13px]">{row}</div>
      </div>
    );
  }

  return (
    <div className="border border-line bg-page px-4 py-3 flex items-center gap-4" data-news-ticker={moving ? 'moving' : 'still'}>
      <span className="font-figure text-[13px] text-quiet shrink-0">Recent headlines</span>

      <div
        ref={box}
        className="relative min-w-0 flex-1 overflow-hidden"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
      >
        <div
          ref={strip}
          data-news-strip
          className="inline-flex gap-10 whitespace-nowrap font-figure text-[13px]"
          style={
            travel > 0
              ? {
                  /* OUT AND BACK, so there is no second copy to hide from a
                     screen reader and no jump when it restarts. */
                  animationName: 'mg-news-crawl',
                  animationDuration: `${Math.max(24, (travel / 100) * SECONDS_PER_100PX * 2)}s`,
                  animationTimingFunction: 'linear',
                  animationIterationCount: 'infinite',
                  animationDirection: 'alternate',
                  animationPlayState: moving ? 'running' : 'paused',
                  ['--mg-news-travel' as any]: `-${travel}px`,
                }
              : undefined
          }
        >
          {row}
        </div>
      </div>

      {/* THE CONTROL IS VISIBLE AND IT IS A BUTTON. Hover is not a mechanism
          on a touch screen, and WCAG 2.2.2 wants one for anything that moves
          for more than five seconds. */}
      {travel > 0 && (
        <button
          type="button"
          data-news-pause
          aria-pressed={paused}
          onClick={() => setPaused((v) => !v)}
          className="shrink-0 font-figure text-[13px] text-quiet hover:text-ink border border-line px-2 py-1 min-h-11 sm:min-h-0 sm:py-1 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2F0EA]"
        >
          {paused ? 'Play' : 'Pause'}
        </button>
      )}
    </div>
  );
};

export default NewsTicker;
