'use client';

import { useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────────────────
 * SCROLL GUARD  (reusable — extract as a skill later)
 *
 * Some pages have a sticky bar that swaps between an "expanded" and
 * "compact" form when the user scrolls past the hero. The swap is driven
 * by an IntersectionObserver firing on a sentinel element placed at the
 * boundary between the hero and the page content below.
 *
 * Two problems this solves:
 *   1. When the page's natural content is short, the user cannot scroll
 *      far enough to reach the trigger.
 *   2. Even if the trigger fires, there may not be enough room past it
 *      for the user to settle inside the compact zone — they land right
 *      on the edge, where any tiny scroll-up flips back to expanded.
 *
 * <ScrollGuard /> measures the scroll container on mount and on resize,
 * and gives itself just enough height (and no more) so:
 *   - scrollTop can reach the compact-trigger threshold
 *   - the user has `buffer` extra scroll past the threshold to land in
 *     a stable compact zone where the hero content stays fully hidden
 *
 * If the page's natural content is already long enough, the guard renders
 * as zero height. Only the *minimum* needed is added.
 *
 * To reuse:
 *   1. Mark your trigger element: <div data-compact-sentinel … />
 *   2. Pass `rootMarginPx` = the ENTER threshold of your trigger (the
 *      scrollTop at which the swap *first* fires). For the asymmetric-
 *      hysteresis pattern this is the EXPANDED bar's height. Hysteresis
 *      on the way back up is handled inside the trigger itself, not here.
 *   3. Place <ScrollGuard /> as the last child of your scroll container.
 * ───────────────────────────────────────────────────────── */

export function ScrollGuard({
  rootMarginPx,
  buffer = 48,
}: {
  rootMarginPx: number;
  buffer?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spacer = ref.current;
    if (!spacer) return;
    const main = spacer.closest('main') as HTMLElement | null;
    if (!main) return;
    const sentinel = main.querySelector<HTMLElement>('[data-compact-sentinel]');
    if (!sentinel) return;

    const update = () => {
      // Reset before measuring so natural content height is accurate.
      spacer.style.height = '0px';
      // Compute sentinel position relative to <main>'s scroll content.
      // Cannot use sentinel.offsetTop here — that's relative to the nearest
      // *positioned* ancestor, which may be a modal wrapper rather than
      // <main>. getBoundingClientRect-based math is offsetParent-agnostic.
      const sentinelTopInMain =
        sentinel.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
      // Trigger fires at scrollTop = sentinelTopInMain - rootMarginPx.
      // Buffer = extra room past the trigger so the user lands inside
      // the compact zone rather than right on the threshold.
      const required = sentinelTopInMain - rootMarginPx + buffer;
      const natural = main.scrollHeight - main.clientHeight;
      spacer.style.height = `${Math.max(0, required - natural)}px`;
    };

    update();
    // ResizeObserver catches font load, image load, lever-row expansion,
    // and any other content-driven layout changes that window.resize
    // alone would miss.
    const ro = new ResizeObserver(update);
    ro.observe(main);
    ro.observe(sentinel);
    window.addEventListener('resize', update);
    // Re-measure after web fonts settle — they can shift heights enough to
    // make the trigger temporarily unreachable on first paint.
    document.fonts?.ready.then(update).catch(() => {});

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [rootMarginPx, buffer]);

  return <div ref={ref} aria-hidden="true" />;
}
