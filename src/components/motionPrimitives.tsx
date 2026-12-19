import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, AnimatePresence, useInView } from 'motion/react';
import { pickLoadingCard, LOADING_CARD_LABEL } from '../data/loadingCards';
import { EYEBROW, LABEL, BODY, UI } from './instrument';
import { LOADING } from '../data/loadingTimeline';

/**
 * Shared motion helpers for the dashboard.
 *
 * The rule applied throughout: motion marks a CHANGE. A figure moves because
 * it just became a different figure, not for decoration. Anything that would
 * move while a reader is trying to read a number is left still.
 */

export const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const listen = (e: MediaQueryListEvent) => setReduced(e.matches);
    query.addEventListener('change', listen);
    return () => query.removeEventListener('change', listen);
  }, []);
  return reduced;
};

/* ------------------------------------------------------------------ */
/* Tweened figure                                                       */
/* A number that eases to its new value instead of jumping. Used for    */
/* anything a slider can change.                                        */
/* ------------------------------------------------------------------ */

interface TweenNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Briefly tint on change: green when rising, oxblood when falling. */
  flash?: boolean;
  className?: string;
}

export const TweenNumber: React.FC<TweenNumberProps> = ({
  value,
  decimals = 2,
  prefix = '',
  suffix = '',
  flash = false,
  className = '',
}) => {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const previous = useRef(value);
  const [direction, setDirection] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (previous.current === value) return;

    const from = previous.current;
    previous.current = value;

    if (reduced || !isFinite(from) || !isFinite(value)) {
      setShown(value);
      return;
    }

    if (flash) {
      setDirection(value > from ? 'up' : 'down');
      const clear = setTimeout(() => setDirection(null), 700);
      const controls = animate(from, value, {
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: setShown,
      });
      return () => {
        clearTimeout(clear);
        controls.stop();
      };
    }

    const controls = animate(from, value, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setShown,
    });
    return controls.stop;
  }, [value, reduced, flash]);

  const tint =
    direction === 'up'
      ? 'text-emerald-400'
      : direction === 'down'
      ? 'text-[#8B1E1E]'
      : '';

  return (
    <span className={`tabular-nums transition-colors duration-500 ${tint} ${className}`}>
      {prefix}
      {shown.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Change flash                                                         */
/* Wraps any element and pulses its background when `watch` changes —   */
/* the way a live quote ticks. Used to show what switching between the  */
/* analyst and derived models actually moves.                           */
/* ------------------------------------------------------------------ */

export const FlashOnChange: React.FC<{
  watch: unknown;
  children: React.ReactNode;
  className?: string;
}> = ({ watch, children, className = '' }) => {
  const reduced = useReducedMotion();
  const [pulse, setPulse] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    setPulse(true);
    const timer = setTimeout(() => setPulse(false), 900);
    return () => clearTimeout(timer);
  }, [watch, reduced]);

  return (
    <span
      className={`transition-colors duration-700 ${
        pulse ? 'bg-[#8B1E1E]/20' : 'bg-transparent'
      } ${className}`}
    >
      {children}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Build pipeline                                                       */
/* Shown while a model is being built. It names the stages actually     */
/* being worked through rather than spinning — on a site whose argument */
/* is that the workings are visible, the loading state should say so    */
/* too.                                                                 */
/* ------------------------------------------------------------------ */

// THE REAL STAGES OF THIS WAIT (NAV_SEARCH decision 5: the engine's real
// stages, reported by the developer). The loading screen covers the fetch of
// the filings and nothing else — the model itself is built later, from the
// Model tab — so it has two stages, not five, and its fill moves only when one
// of them has really finished: nothing creeps on a timer (§5.3). APPROVED
// (Nihar, 4 November 2026): the spec's five names describe a build this
// screen does not run.
const STAGES = ['Reading the filings', 'Checking the filed statements'];

/**
 * THE SCREEN A READER WAITS ON, AND THE ONE CARD IT CARRIES
 * (`docs/NAV_SEARCH_SPEC.md` §5; job 9.3). The timeline is
 * `src/data/loadingTimeline.ts`:
 *
 *   - for the first second, only a 2px rule under the header; a build done
 *     inside it never opens the modal, so a cached answer is not a flash;
 *   - at one second the modal opens, with the statement of one card
 *     (`src/data/loadingCards.ts`); its reason follows 2.2 seconds later, or
 *     at once if the filings arrive first, and the screen holds until the
 *     reason has been up 1.2 seconds — scheduled once, never restarted;
 *   - "Taking longer than usual." at 15 seconds;
 *   - Cancel and Esc from the first millisecond.
 *
 * The card is chosen from when the build started, so it is the same card for
 * the whole wait and never changes under a reader.
 */
export const BuildPipeline: React.FC<{
  active: boolean;
  startedAt?: number;
  doneAt?: number;
  onCancel?: () => void;
  /** The build failed (§5.4): the screen stays up and says so. */
  failure?: { company: string; reason: string } | null;
  onRetry?: () => void;
}> = ({ active, startedAt, doneAt, onCancel, failure, onRetry }) => {
  // On screen while the build runs, and after it fails until the reader
  // chooses Try again or Back.
  const live = active || !!failure;
  const [seed, setSeed] = useState(0);
  const [modal, setModal] = useState(false);
  // THE CLOSE IS A FADE (§5.2): 168ms on the exit curve, then gone.
  const [leaving, setLeaving] = useState(false);
  const modalRef = useRef(false);
  modalRef.current = modal;
  const [statementOnly, setStatementOnly] = useState(true);
  const [slow, setSlow] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // ONE SCHEDULE PER BUILD, from when it started.
  useEffect(() => {
    if (!live) {
      const reset = () => {
        setSeed(0);
        setModal(false);
        setStatementOnly(true);
        setSlow(false);
        setLeaving(false);
      };
      if (!modalRef.current) { reset(); return; }
      setLeaving(true);
      const gone = window.setTimeout(reset, LOADING.closeMs);
      return () => window.clearTimeout(gone);
    }
    setLeaving(false);
    const t0 = startedAt ?? Date.now();
    const at = (ms: number) => Math.max(0, t0 + ms - Date.now());
    setSeed(t0);
    const open = window.setTimeout(() => setModal(true), at(LOADING.modalAfterMs));
    const reason = window.setTimeout(() => setStatementOnly(false), at(LOADING.modalAfterMs + LOADING.statementAloneMs));
    const late = window.setTimeout(() => setSlow(true), at(LOADING.slowAfterMs));
    return () => {
      window.clearTimeout(open);
      window.clearTimeout(reason);
      window.clearTimeout(late);
    };
  }, [live, startedAt]);

  // A failure is shown at once, whether or not the first second has passed.
  useEffect(() => {
    if (failure) setModal(true);
  }, [failure]);

  // The filings arrived before the reason was due: show it now.
  useEffect(() => {
    if (active && doneAt) setStatementOnly(false);
  }, [active, doneAt]);

  // Esc cancels, from the first millisecond.
  useEffect(() => {
    if (!live || !onCancel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live, onCancel]);

  if (!live && !leaving) return null;

  const completed = doneAt ? 1 : 0;
  const step = Math.min(completed + 1, STAGES.length);
  const fill = completed / STAGES.length;
  const card = modal && active && seed ? pickLoadingCard(seed) : null;
  const Rule: React.FC<{ track: string; fillClass: string; height: string }> = ({ track, fillClass, height }) => (
    <div className={`${height} w-full ${track} overflow-hidden`} aria-hidden="true">
      <div
        data-build-fill={fill}
        className={`${height} w-full ${fillClass} origin-left`}
        style={{ transform: `scaleX(${fill})`, transition: 'transform var(--m-dur-base) var(--m-ease-standard)' }}
      />
    </div>
  );

  // BEFORE THE FIRST SECOND: the page rule, and nothing else.
  if (!modal)
    return (
      <div
        data-build-rule
        role="progressbar"
        aria-label="Building the model"
        aria-valuemin={0}
        aria-valuemax={STAGES.length}
        aria-valuenow={completed}
        className="fixed inset-x-0 top-16 z-50"
      >
        <Rule track="bg-line" fillClass="bg-read" height="h-[2px]" />
      </div>
    );

  return (
    <div
      data-build-modal
      data-leaving={leaving ? 'true' : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim px-6"
      style={
        leaving
          ? { opacity: 0, transition: 'opacity var(--m-dur-mod-exit) var(--m-ease-exit)', pointerEvents: 'none' }
          : { animation: 'm-fade-in var(--m-dur-base) var(--m-ease-enter)' }
      }
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Building the model"
        className="w-full max-w-[640px] max-h-[90vh] overflow-y-auto border border-line bg-panel px-6 pt-10 pb-6 sm:px-8"
      >
        {/* One polite announcement per stage; the card is not announced. */}
        <div role="status" aria-live="polite">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[13px] font-medium text-muted">Building the model</span>
            <span className="text-[13px] text-muted tabular-nums" data-build-step>
              Step {step} of {STAGES.length}
            </span>
          </div>
          <div className="mt-3">
            <Rule track="bg-line" fillClass="bg-ink" height="h-[2px]" />
          </div>
          <div className="mt-3 text-[13px] text-muted" data-build-stage>
            {failure ? 'Stopped' : STAGES[step - 1]}
          </div>
        </div>

        {/* A FLOOR, NOT A FIXED HEIGHT. At a fixed 264px the card reserved
            room for type three steps larger than it uses, and read as
            unfinished. The no-jump rule is kept by the card itself: its reason
            is laid out from the start, so nothing moves when it appears. */}
        <div data-build-card-area className="mt-5 min-h-[164px] sm:min-h-[148px] overflow-hidden" aria-live="off">
          {failure && (
            /* THE ERROR REPLACES THE CARD (§5.4), in the same fixed area. */
            <div data-build-error role="alert">
              <p
                className="font-display font-semibold leading-[1.08] text-ink"
                style={{ fontSize: 'var(--m-size-title)' }}
              >
                The model could not be built for {failure.company}.
              </p>
              <p className="mt-3 text-[15px] leading-[24px] text-read">{failure.reason}</p>
              <div className="mt-5 flex gap-3">
                {onRetry && (
                  <button
                    type="button"
                    data-build-retry
                    onClick={onRetry}
                    className="h-11 sm:h-9 px-4 border border-line-control text-[13px] text-ink hover:border-ink cursor-pointer"
                  >
                    Try again
                  </button>
                )}
                {onCancel && (
                  <button
                    type="button"
                    data-build-back
                    onClick={onCancel}
                    className="h-11 sm:h-9 px-4 border border-line-control text-[13px] text-ink hover:border-ink cursor-pointer"
                  >
                    Back
                  </button>
                )}
              </div>
            </div>
          )}
          {!failure && card && (
            <div data-loading-card={card.id}>
              {/* The label is about the card, never "this company": a card is
                  general education, not a finding about whoever is being
                  built (standing decision 6). */}
              <div className="text-[13px] text-quiet mb-2">{LOADING_CARD_LABEL}</div>
              <p
                data-statement
                className="font-display font-semibold leading-[1.18] text-ink"
                style={{ fontSize: 'var(--m-size-tile)' }}
              >
                {card.statement}
              </p>
              {/* THE REASON IS LAID OUT FROM THE START AND ONLY SHOWN LATER,
                  so its arrival cannot move anything: the space it needs is
                  already held, whatever the card and whatever the width. */}
              <p
                data-reason
                data-shown={statementOnly ? undefined : 'true'}
                aria-hidden={statementOnly ? true : undefined}
                className={`mt-3 text-[15px] leading-[1.5] text-read ${statementOnly ? 'invisible' : ''}`}
                style={statementOnly ? undefined : { animation: 'm-fade-in var(--m-dur-base) var(--m-ease-enter)' }}
              >
                {card.reason}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-line pt-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div className="text-[13px] text-quiet leading-relaxed">
            {/* THE STAGE IS NAMED ONCE, three lines above this. Repeating
                "Reading the filings" here said the same thing twice and left
                the reassurance -- that this is the same engine every company
                gets -- competing with it. */}
            {failure ? 'Nothing was built, and nothing was saved.' : slow ? 'Taking longer than usual.' : 'The same engine used for every company'}
          </div>
          {onCancel && !failure && (
            <button
              ref={cancelRef}
              type="button"
              data-build-cancel
              onClick={onCancel}
              className="h-11 sm:h-9 w-full sm:w-auto px-4 border border-line-control text-[13px] text-ink hover:border-ink cursor-pointer shrink-0"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const GrowBar: React.FC<{
  height: string;
  delay?: number;
  className?: string;
}> = ({ height, delay = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ height: reduced ? height : 0 }}
      animate={inView ? { height } : {}}
      transition={{
        duration: reduced ? 0 : 0.8,
        delay: reduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    />
  );
};