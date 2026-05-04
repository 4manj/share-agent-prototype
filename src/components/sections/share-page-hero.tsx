'use client';

import {
  RiBookReadLine,
  RiCoinLine,
  RiFlashlightFill,
  RiMoneyDollarCircleFill,
  RiPieChartFill,
  RiSparkling2Fill,
} from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useLayoutEffect, useRef, useState, type ComponentType } from 'react';

import { TrustStrip } from '@/components/atoms/trust-strip';
import { VersionStamp } from '@/components/atoms/version-stamp';
import type { SharedAgent } from '@/data/agents';

const symbolIconMap: Record<string, ComponentType<{ className?: string }>> = {
  P: RiPieChartFill,
  C: RiBookReadLine,
  $: RiMoneyDollarCircleFill,
  M: RiSparkling2Fill,
  S: RiFlashlightFill,
  J: RiCoinLine,
};

/* ─────────────────────────────────────────────────────────
 * STICKY HERO STORYBOARD
 *
 * A sentinel sits right after the hero block (description + trust strip).
 * The bar swaps between expanded (~141px) and compact (~60px) based on the
 * sentinel's viewport position with asymmetric hysteresis.
 *
 * Critical: a *flow compensator* div sits between the sticky bar and the
 * <header>, taking on whatever height the bar gives up when going compact
 * (STICKY_EXPANDED_HEIGHT − STICKY_COMPACT_HEIGHT = 81). This keeps
 * <main>'s scrollHeight constant across the swap. Without it the browser
 * clamps scrollTop backward by ~81px when the bar shrinks (because
 * `overflow-anchor:none` only disables CSS anchoring — the scrollHeight
 * floor still applies), which the user sees as a hard content jerk.
 *
 *   ENTER compact when sentinel ≤ ENTER_AT (the user has scrolled far
 *     enough that the trust strip is fully hidden behind the compact bar).
 *   EXIT compact when sentinel > EXIT_AT (back to where the trust strip
 *     would otherwise start to peek).
 *
 * No CSS transitions on bar elements: the swap is a hard snap, eliminating
 * all mid-transition states that could clip / overflow content during fast
 * scroll past the trigger.
 * ─────────────────────────────────────────────────────────
 */

const STICKY_EXPANDED_HEIGHT = 141;
const STICKY_COMPACT_HEIGHT = 60;
const COMPENSATOR_HEIGHT = STICKY_EXPANDED_HEIGHT - STICKY_COMPACT_HEIGHT; // 81
// With a constant-flow layout, hysteresis is bound by the section content's
// position relative to the expanded bar's bottom. ENTER_AT is set so the
// swap fires *just before* the section h2 would slide behind the expanded
// bar; the gap between ENTER_AT and EXIT_AT is the hysteresis safety margin.
export const HERO_ENTER_AT = 110;
export const HERO_EXIT_AT = 120;

export function SharePageHero({ agent, className }: { agent: SharedAgent; className?: string }) {
  const primaryProtocol = agent.protocols[0];
  const PrimaryIcon = primaryProtocol ? symbolIconMap[primaryProtocol.symbol] : null;
  const [compact, setCompact] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // useLayoutEffect (not useEffect) so the initial state is corrected before
  // the first paint when the user lands at scrollTop ≠ 0 (BFCache, scroll
  // restoration, anchor link). Otherwise expanded would briefly render at
  // a deep scroll position. closest('main') (not document.querySelector)
  // binds to the actual scroll container even if another <main> exists.
  useLayoutEffect(() => {
    const sentinel = sentinelRef.current;
    const main = sentinel?.closest('main') as HTMLElement | null;
    if (!sentinel || !main) return;

    const prevAnchor = main.style.overflowAnchor;
    main.style.overflowAnchor = 'none';

    let raf = 0;
    const update = () => {
      raf = 0;
      const sentinelTop = sentinel.getBoundingClientRect().top - main.getBoundingClientRect().top;
      setCompact((prev) => (prev ? sentinelTop < HERO_EXIT_AT : sentinelTop < HERO_ENTER_AT));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      main.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
      main.style.overflowAnchor = prevAnchor;
    };
  }, []);

  return (
    <>
      <div
        className={cn(
          'sticky top-0 z-20 -mx-6 bg-[#0d0d0e] px-6',
          compact ? 'pt-3 pb-3' : 'pt-6 pb-4',
        )}
      >
        {/* V3 stamp: rendered always so opacity can fade. max-h class swap
            collapses height instantly (no transition on height), so the bar
            itself still snaps and the constant-flow guarantee holds. */}
        <div
          aria-hidden={compact}
          className={cn(
            'overflow-hidden text-xs text-text-soft-400 transition-opacity duration-150 ease-out motion-reduce:transition-none',
            compact ? 'max-h-0 opacity-0' : 'mb-3 max-h-6 opacity-100',
          )}
        >
          <VersionStamp version={agent.version} updatedAt={agent.updatedAt} />
        </div>

        {/* items-center vertically aligns the avatar with the name text. */}
        <div className="flex items-center gap-4">
          <div className={cn('relative shrink-0', compact ? 'size-9' : 'size-16')}>
            <div className="inline-flex h-full w-full items-center justify-center rounded-md border border-primary-base/30 bg-primary-base/15">
              <span
                className={cn(
                  'font-[var(--font-instrument-serif)] font-normal leading-none text-text-strong-950',
                  compact ? 'text-[18px]' : 'text-[28px]',
                )}
              >
                {agent.name.charAt(0)}
              </span>
            </div>
            {primaryProtocol ? (
              <div
                title={primaryProtocol.name}
                className={cn(
                  'absolute inline-flex items-center justify-center rounded-full border border-stroke-sub-300 bg-bg-soft-200 text-text-strong-950 shadow-xs ring-2 ring-[#0d0d0e]',
                  compact ? '-bottom-1 -right-1 size-4' : '-bottom-1.5 -right-1.5 size-7',
                )}
              >
                {PrimaryIcon ? (
                  <PrimaryIcon className={compact ? 'size-2.5' : 'size-3.5'} />
                ) : (
                  <span className="font-mono text-[10px] font-semibold">{primaryProtocol.symbol}</span>
                )}
              </div>
            ) : null}
          </div>
          <div className="min-w-0 max-w-3xl flex-1">
            <h1
              className={cn(
                'font-[var(--font-instrument-serif)] font-normal leading-tight tracking-tight text-text-strong-950',
                compact ? 'text-[1.125rem]' : 'text-[1.75rem]',
              )}
            >
              {agent.name}
            </h1>
            <p
              aria-hidden={compact}
              className={cn(
                'overflow-hidden text-sm leading-relaxed text-text-sub-600 transition-opacity duration-150 ease-out motion-reduce:transition-none',
                compact ? 'max-h-0 opacity-0' : 'mt-2 max-h-12 opacity-100',
              )}
            >
              {agent.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Flow compensator: takes on whatever height the bar gives up when
          compact, so <main>'s scrollHeight is constant across the swap. */}
      <div aria-hidden="true" style={{ height: compact ? COMPENSATOR_HEIGHT : 0 }} />

      <header className={cn('relative border-b border-stroke-soft-200/40 pb-8', className)}>
        <ExpandableDescription text={agent.description} />
        <TrustStrip
          clones={agent.clones}
          lastSuccessfulRun={agent.lastSuccessfulRun}
          protocols={agent.protocols}
          className="mt-6"
        />
      </header>
      {/* Sentinel is placed AFTER the hero block so compact only fires once
          the description + trust strip are fully past the sticky bar. The
          data-attribute is what <ScrollGuard /> looks up to size itself. */}
      <div ref={sentinelRef} aria-hidden="true" data-compact-sentinel className="h-0 w-full" />
    </>
  );
}

/* ─────────────────────────────────────────────────────────
 * EXPANDABLE DESCRIPTION
 *
 * Truncates to the first 50 words on initial render. "more" reveals the
 * full text; "less" collapses back. Both inline at the end of the prose
 * so the user's reading position stays anchored.
 * ───────────────────────────────────────────────────────── */
const DESCRIPTION_WORD_LIMIT = 50;

function ExpandableDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const words = text.split(/\s+/);
  const isLong = words.length > DESCRIPTION_WORD_LIMIT;
  const shown = !isLong || expanded ? text : words.slice(0, DESCRIPTION_WORD_LIMIT).join(' ');

  const toggleClass =
    'rounded-sm font-medium text-text-sub-600 underline-offset-2 transition-colors hover:text-text-strong-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/40';

  return (
    <p className="mt-5 pr-9 text-sm leading-relaxed text-text-soft-400">
      {shown}
      {isLong ? (
        !expanded ? (
          <>
            {'… '}
            <button type="button" onClick={() => setExpanded(true)} className={toggleClass}>
              more
            </button>
          </>
        ) : (
          <>
            {' '}
            <button type="button" onClick={() => setExpanded(false)} className={toggleClass}>
              less
            </button>
          </>
        )
      ) : null}
    </p>
  );
}
