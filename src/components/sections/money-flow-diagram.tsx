'use client';

import {
  RiAddLine,
  RiArrowDownCircleFill,
  RiArrowDownLine,
  RiArrowLeftRightLine,
  RiCoinLine,
  RiCoinsLine,
  RiFullscreenExitLine,
  RiFullscreenLine,
  RiLineChartLine,
  RiMoneyDollarCircleLine,
  RiRefreshLine,
  RiStackLine,
  RiSubtractLine,
  RiWalletLine,
} from '@remixicon/react';
import type { ComponentType } from 'react';
import { cn } from '@suzi/design-system';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { MoneyFlowStep, ProseToken, SharedAgent } from '@/data/agents';

const iconMap = {
  wallet: RiWalletLine,
  split: RiArrowLeftRightLine,
  wave: RiLineChartLine,
  coin: RiCoinLine,
  layers: RiStackLine,
  'arrow-down': RiArrowDownLine,
} as const;

type NodeCategory = 'entry' | 'transit' | 'profit' | 'exit';

const categoryLabelMap: Record<NodeCategory, string> = {
  entry: 'Capital in',
  transit: 'Step',
  profit: 'Edge',
  exit: 'Capital out',
};

// Per-category color identity — consistently applied to BADGE TAG, METRIC
// COLOR, ACCENT-PILL TINT, and (for profit) the node-card highlight + the
// incoming connector.
//
//   • entry:  warning/orange   → "fresh capital arriving"
//   • profit: success/green    → "the edge — outcome is decided here (gain OR loss)"
//   • exit:   information/blue  → "money out, distinct from brand pink"
//
// transit (generic STEP) carries no color — neutral text/bg only.
type CategoryColor = {
  text: string;        // text-... (default — used in body / metric)
  textSoft: string;    // text-... at lower opacity (satellites / labels)
  textOnTag: string;   // text-... lighter shade for the tag itself, so it
                       //          reads against the dark bg without
                       //          looking muddy at small font sizes
  bg: string;          // bg-... at low opacity (pill / badge body)
  bgTag: string;       // bg-... slightly more saturated for the badge
  border: string;      // border-... default
  borderTag: string;   // border-... brighter, so the badge edge is visible
  ringHex: string;     // raw hex used in arbitrary shadow/outline values
};

const categoryColor: Record<NodeCategory, CategoryColor> = {
  entry: {
    text: 'text-yellow-600',
    textSoft: 'text-yellow-600/60',
    textOnTag: 'text-yellow-300',
    bg: 'bg-yellow-600/15',
    bgTag: 'bg-yellow-600/20',
    border: 'border-yellow-600/30',
    borderTag: 'border-yellow-600/60',
    ringHex: '230,168,25', // #e6a819 = yellow-600 (mustard)
  },
  profit: {
    text: 'text-success-base',
    textSoft: 'text-success-base/60',
    textOnTag: 'text-green-300',
    bg: 'bg-success-base/15',
    bgTag: 'bg-success-base/20',
    border: 'border-success-base/30',
    borderTag: 'border-success-base/60',
    ringHex: '31,193,107', // #1fc16b = green-500
  },
  exit: {
    text: 'text-information-base',
    textSoft: 'text-information-base/60',
    textOnTag: 'text-blue-300',
    bg: 'bg-information-base/15',
    bgTag: 'bg-information-base/20',
    border: 'border-information-base/30',
    borderTag: 'border-information-base/60',
    ringHex: '51,92,255', // #335cff = blue-500
  },
  transit: {
    text: 'text-text-strong-950',
    textSoft: 'text-text-soft-400',
    textOnTag: 'text-text-strong-950',
    bg: 'bg-bg-soft-200',
    bgTag: 'bg-bg-soft-200',
    border: 'border-stroke-soft-200/30',
    borderTag: 'border-stroke-soft-200/30',
    ringHex: '255,255,255',
  },
};

const categoryBadge: Record<NodeCategory, { icon: ComponentType<{ className?: string }> }> = {
  entry: { icon: RiCoinLine },
  profit: { icon: RiMoneyDollarCircleLine },
  exit: { icon: RiCoinsLine },
  transit: { icon: RiArrowDownCircleFill },
};

function categoryFor(index: number, total: number, icon: MoneyFlowStep['icon']): NodeCategory {
  if (index === 0) return 'entry';
  if (index === total - 1) return 'exit';
  if (icon === 'coin') return 'profit';
  return 'transit';
}

/* ──────────────────────────────────────────────────────────────
 * MONEY FLOW CANVAS
 *
 * Pan + zoom infinite-canvas patterned after FigJam / tldraw / n8n:
 *
 *   • Fit-to-viewport on mount and on resize. The "↻ fit" button and
 *     Cmd/Ctrl+0 also call fit() — the canvas always defaults to "all
 *     content visible," never a fixed scale.
 *   • Wheel: with Cmd/Ctrl (or trackpad-pinch which fires ctrlKey) → zoom
 *     anchored at the cursor; without modifier → pan tx/ty.
 *   • +/- buttons & Cmd/Ctrl ± → zoom anchored at viewport center.
 *   • Drag empty area → pan; cursor: grab / grabbing.
 *   • The "drag · scroll to explore" hint shows once per session and
 *     dismisses on first interaction.
 * ────────────────────────────────────────────────────────────── */

const MIN_SCALE = 0.3;
const MAX_SCALE = 1.5;
const FIT_PADDING = 24; // px of breathing room around content when fit
const PAN_EDGE_PADDING = 24; // px the content can stop short of the viewport edges
const HINT_KEY = 'suzi_money_flow_hint_seen';

const clampScale = (next: number) => Math.max(MIN_SCALE, Math.min(MAX_SCALE, next));

/**
 * Given the viewport size, the content's intrinsic size, the current scale,
 * and a desired (tx, ty), return a clamped (tx, ty) that keeps the content
 * from escaping the viewport.
 *
 *   • If the scaled content is LARGER than the viewport, the constraint is
 *     "the viewport always sits inside the content" — i.e. you can pan but
 *     can't expose blank canvas past the content's edges. tx/ty in
 *     ±(scaledContent − viewport) / 2.
 *   • If the scaled content is SMALLER than the viewport, the constraint is
 *     "the content always sits inside the viewport." tx/ty in
 *     ±(viewport − scaledContent) / 2.
 *
 * Both cases collapse to ±|scaledContent − viewport| / 2 + PAN_EDGE_PADDING
 * for breathing room.
 */
const clampPan = (
  desiredTx: number,
  desiredTy: number,
  scale: number,
  viewport: HTMLElement | null,
  content: HTMLElement | null,
) => {
  if (!viewport || !content) return { tx: desiredTx, ty: desiredTy };
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  const cw = content.scrollWidth * scale;
  const ch = content.scrollHeight * scale;
  if (vw === 0 || vh === 0) return { tx: desiredTx, ty: desiredTy };
  // When content fits, lock tx/ty to 0 (no drift). When it overflows, allow
  // tx/ty up to ±overflow/2 plus a small breathing margin past the edge.
  const overflowX = Math.max(0, cw - vw);
  const overflowY = Math.max(0, ch - vh);
  const dx = overflowX === 0 ? 0 : overflowX / 2 + PAN_EDGE_PADDING;
  const dy = overflowY === 0 ? 0 : overflowY / 2 + PAN_EDGE_PADDING;
  return {
    tx: Math.max(-dx, Math.min(dx, desiredTx)),
    ty: Math.max(-dy, Math.min(dy, desiredTy)),
  };
};

export function MoneyFlowDiagram({ agent }: { agent: SharedAgent }) {
  const steps = [
    agent.moneyFlow.capitalIn,
    ...agent.moneyFlow.path,
    agent.moneyFlow.pnlRealization,
    agent.moneyFlow.capitalOut,
  ];
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const viewportMode = isExpanded ? 'expanded' : 'inline';
  const [showHint, setShowHint] = useState(false);
  // Hide the content until the first successful fit() lands. The canvas needs
  // to render so scrollWidth/Height are measurable, but showing that first
  // scale=1 render can flash a zoomed diagram before React commits the fit.
  // Track the viewport mode too: opening the portal swaps to a new viewport,
  // so the old inline fit must not make the fullscreen content visible.
  const [fittedViewportMode, setFittedViewportMode] = useState<typeof viewportMode | null>(null);
  // Gate transform transitions for user zoom/pan only. Programmatic fits
  // (mount, portal swap, ResizeObserver, font readiness, fit button) must snap
  // without animating so delayed measurements cannot produce a zoom-out flash.
  const [animationsReady, setAnimationsReady] = useState(false);
  // Per-node drag offsets (relative to the natural flex-row position).
  // Connectors are redrawn from each node's measured bbox + this offset
  // so the user can rearrange the diagram and lines stay attached.
  const [nodeOffsets, setNodeOffsets] = useState<{ dx: number; dy: number }[]>(() =>
    steps.map(() => ({ dx: 0, dy: 0 })),
  );
  const nodeWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [connectorPaths, setConnectorPaths] = useState<
    { x1: number; y1: number; x2: number; y2: number }[]
  >([]);
  // Portal target only exists on the client. Track when we're mounted so SSR
  // can fall back to inline rendering and the portal opens after hydration.
  const [mounted, setMounted] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const hintDismissed = useRef(false);
  const animationsReadyRaf = useRef<number | null>(null);
  // Mirrors React state so callbacks bound to long-lived listeners
  // (the wheel handler in useEffect) always read the latest values
  // without relying on closure freshness.
  const stateRef = useRef({ tx: 0, ty: 0, scale: 1 });
  stateRef.current.tx = tx;
  stateRef.current.ty = ty;
  stateRef.current.scale = scale;
  // Once the user has explicitly zoomed/panned, stop auto-fitting on resize.
  // Resets when the user clicks "fit" or when the canvas changes mode.
  const userInteractedRef = useRef(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    return () => {
      if (animationsReadyRaf.current !== null) cancelAnimationFrame(animationsReadyRaf.current);
    };
  }, []);

  // Esc closes the fullscreen overlay.
  useEffect(() => {
    if (!isExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isExpanded]);

  // Compute scale + tx/ty so the entire flow fits the viewport with FIT_PADDING.
  // Also resets every node's drag offset back to zero so nodes return to their
  // natural flex-row positions — "fit" is the user's true reset affordance.
  const enableAnimationsNextFrame = () => {
    if (animationsReadyRaf.current !== null) cancelAnimationFrame(animationsReadyRaf.current);
    animationsReadyRaf.current = requestAnimationFrame(() => {
      animationsReadyRaf.current = null;
      setAnimationsReady(true);
    });
  };

  const fit = () => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    // Reset per-node drag offsets first so the content's scrollWidth/Height
    // measure the node row in its natural layout, not the dragged-around one.
    setNodeOffsets(steps.map(() => ({ dx: 0, dy: 0 })));
    // Measure content at scale=1 by reading its layout box; we keep it visually
    // centered via flex, so we only need its intrinsic width/height.
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const cw = content.scrollWidth;
    const ch = content.scrollHeight;
    if (cw === 0 || ch === 0 || vw === 0 || vh === 0) return;
    setAnimationsReady(false);
    const next = clampScale(
      Math.min((vw - FIT_PADDING * 2) / cw, (vh - FIT_PADDING * 2) / ch),
    );
    stateRef.current = { tx: 0, ty: 0, scale: next };
    setScale(next);
    setTx(0);
    setTy(0);
    setFittedViewportMode(viewportMode);
    userInteractedRef.current = false;
    enableAnimationsNextFrame();
  };

  // Fit on mount and on viewport resize, BUT only auto-fit on resize while
  // the user hasn't manually zoomed/panned. Once they have, the resize
  // observer leaves their state alone (was clobbering the user's zoom).
  useLayoutEffect(() => {
    // Mode change always re-fits (the viewport changed identity).
    userInteractedRef.current = false;
    setAnimationsReady(false); // disable transitions for the upcoming snap
    fit();
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const ro = new ResizeObserver(() => {
      if (!userInteractedRef.current) fit();
    });
    ro.observe(viewport);
    return () => {
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded]);

  // Re-fit once fonts settle so node widths are accurate.
  useEffect(() => {
    document.fonts?.ready.then(fit).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recompute connector endpoints whenever node positions change (drag) or
  // the node layout shifts. Each anchor is computed as the intersection of
  // the ray from the node's center toward the OTHER node's center with the
  // node's rectangular perimeter — so the anchor point slides smoothly
  // around the rectangle's edge as the user drags a node, instead of
  // snapping between four discrete sides. This is the standard "port that
  // follows the geometry" idiom used by FigJam and tldraw.
  useLayoutEffect(() => {
    // Ray–rectangle intersection. Given a box centered at (cx, cy) with
    // half-extents (hw, hh) and a direction (dx, dy), returns the point
    // where the ray exits the box. Formula: scale the direction by the
    // smallest t such that |t·dx| = hw or |t·dy| = hh — whichever edge
    // the ray reaches first.
    const exitPoint = (cx: number, cy: number, hw: number, hh: number, dx: number, dy: number) => {
      if (dx === 0 && dy === 0) return { x: cx, y: cy };
      const tx = dx === 0 ? Infinity : hw / Math.abs(dx);
      const ty = dy === 0 ? Infinity : hh / Math.abs(dy);
      const t = Math.min(tx, ty);
      return { x: cx + dx * t, y: cy + dy * t };
    };

    const compute = () => {
      const wrappers = nodeWrapperRefs.current;
      const paths: { x1: number; y1: number; x2: number; y2: number }[] = [];
      for (let i = 0; i < wrappers.length - 1; i++) {
        const a = wrappers[i];
        const b = wrappers[i + 1];
        if (!a || !b) continue;
        const aCx = a.offsetLeft + (nodeOffsets[i]?.dx ?? 0) + a.offsetWidth / 2;
        const aCy = a.offsetTop + (nodeOffsets[i]?.dy ?? 0) + a.offsetHeight / 2;
        const bCx = b.offsetLeft + (nodeOffsets[i + 1]?.dx ?? 0) + b.offsetWidth / 2;
        const bCy = b.offsetTop + (nodeOffsets[i + 1]?.dy ?? 0) + b.offsetHeight / 2;
        const dx = bCx - aCx;
        const dy = bCy - aCy;
        const aHit = exitPoint(aCx, aCy, a.offsetWidth / 2, a.offsetHeight / 2, dx, dy);
        const bHit = exitPoint(bCx, bCy, b.offsetWidth / 2, b.offsetHeight / 2, -dx, -dy);
        paths.push({ x1: aHit.x, y1: aHit.y, x2: bHit.x, y2: bHit.y });
      }
      setConnectorPaths(paths);
    };
    compute();
    // ResizeObserver picks up content changes that don't fire a re-render
    // (font load, hover-detail expansion, etc.).
    const observers: ResizeObserver[] = [];
    nodeWrapperRefs.current.forEach((el) => {
      if (!el) return;
      const ro = new ResizeObserver(compute);
      ro.observe(el);
      observers.push(ro);
    });
    return () => observers.forEach((ro) => ro.disconnect());
  }, [nodeOffsets, steps.length]);

  // Drag a node by its body. Skip if the user is interacting with an
  // interactive child (button, link). Pointer capture means pointermove +
  // pointerup are received even if the cursor leaves the node.
  const onNodePointerDown = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, [role="button"]')) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const startClient = { x: e.clientX, y: e.clientY };
    const startOffset = nodeOffsets[index] ?? { dx: 0, dy: 0 };
    const captureScale = stateRef.current.scale || 1;

    const onMove = (ev: PointerEvent) => {
      // Divide by scale so cursor stays under the node at any zoom level.
      const dx = (ev.clientX - startClient.x) / captureScale;
      const dy = (ev.clientY - startClient.y) / captureScale;
      setNodeOffsets((prev) => {
        const next = prev.slice();
        next[index] = { dx: startOffset.dx + dx, dy: startOffset.dy + dy };
        return next;
      });
    };

    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    dismissHint();
    userInteractedRef.current = true;
  };

  // Show the help hint once per session.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem(HINT_KEY)) return;
    setShowHint(true);
  }, []);

  const dismissHint = () => {
    if (hintDismissed.current) return;
    hintDismissed.current = true;
    setShowHint(false);
    if (typeof window !== 'undefined') sessionStorage.setItem(HINT_KEY, '1');
  };

  // Cursor-anchored zoom: keeps the content point under (anchorClientX,
  // anchorClientY) stationary while changing scale to nextScaleRaw, then
  // clamps so the new pan still keeps content within the viewport.
  const zoomTo = (nextScaleRaw: number, anchorClientX?: number, anchorClientY?: number) => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport) return;
    const cur = stateRef.current;
    const next = clampScale(nextScaleRaw);
    if (next === cur.scale) return;
    const rect = viewport.getBoundingClientRect();
    const ax = (anchorClientX ?? rect.left + rect.width / 2) - rect.left - rect.width / 2;
    const ay = (anchorClientY ?? rect.top + rect.height / 2) - rect.top - rect.height / 2;
    const k = next / cur.scale;
    const desiredTx = ax * (1 - k) + cur.tx * k;
    const desiredTy = ay * (1 - k) + cur.ty * k;
    const clamped = clampPan(desiredTx, desiredTy, next, viewport, content);
    stateRef.current = { tx: clamped.tx, ty: clamped.ty, scale: next };
    userInteractedRef.current = true;
    setTx(clamped.tx);
    setTy(clamped.ty);
    setScale(next);
  };

  // Apply a pan delta with clamping. All mutators that produce new tx/ty
  // funnel through here so the viewport-bounds invariant always holds.
  const panBy = (dx: number, dy: number) => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const cur = stateRef.current;
    const clamped = clampPan(cur.tx + dx, cur.ty + dy, cur.scale, viewport, content);
    stateRef.current.tx = clamped.tx;
    stateRef.current.ty = clamped.ty;
    userInteractedRef.current = true;
    setTx(clamped.tx);
    setTy(clamped.ty);
  };

  const panTo = (nextTx: number, nextTy: number) => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const cur = stateRef.current;
    const clamped = clampPan(nextTx, nextTy, cur.scale, viewport, content);
    stateRef.current.tx = clamped.tx;
    stateRef.current.ty = clamped.ty;
    userInteractedRef.current = true;
    setTx(clamped.tx);
    setTy(clamped.ty);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-pan="true"]')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, tx, ty };
    dismissHint();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.preventDefault();
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    const desiredTx = dragStart.current.tx + dx;
    const desiredTy = dragStart.current.ty + dy;
    const cur = stateRef.current;
    const clamped = clampPan(desiredTx, desiredTy, cur.scale, viewport, content);
    // Re-anchor the drag origin whenever clamp truncates. Without this, the
    // user has to drag back to the original anchor before motion resumes —
    // the canvas feels stuck to the edge after every reverse direction.
    if (clamped.tx !== desiredTx) {
      dragStart.current.x = e.clientX;
      dragStart.current.tx = clamped.tx;
    }
    if (clamped.ty !== desiredTy) {
      dragStart.current.y = e.clientY;
      dragStart.current.ty = clamped.ty;
    }
    stateRef.current.tx = clamped.tx;
    stateRef.current.ty = clamped.ty;
    userInteractedRef.current = true;
    setTx(clamped.tx);
    setTy(clamped.ty);
  };

  const endDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-pan="true"]')) return;
    const mod = e.metaKey || e.ctrlKey;

    // Cmd/Ctrl + 0 = fit. Cmd/Ctrl + +/- = zoom centered.
    if (mod && e.key === '0') {
      e.preventDefault();
      fit();
      dismissHint();
      return;
    }
    if (mod && (e.key === '+' || e.key === '=')) {
      e.preventDefault();
      zoomTo(stateRef.current.scale * 1.2);
      dismissHint();
      return;
    }
    if (mod && e.key === '-') {
      e.preventDefault();
      zoomTo(stateRef.current.scale / 1.2);
      dismissHint();
      return;
    }

    // Bare arrow keys = pan (no Cmd/Ctrl required).
    if (!mod) {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); panBy( 24,  0); dismissHint(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); panBy(-24,  0); dismissHint(); return; }
      if (e.key === 'ArrowUp')    { e.preventDefault(); panBy( 0,  24); dismissHint(); return; }
      if (e.key === 'ArrowDown')  { e.preventDefault(); panBy( 0, -24); dismissHint(); return; }
    }
  };

  // Wheel-pan/zoom is ONLY enabled in the fullscreen overlay. In the inline
  // (small) view the canvas does NOT intercept wheel events — the page
  // scrolls naturally past it, which is the expected behavior when the
  // canvas is just one block among many on a long page.
  // Re-binding on [isExpanded] also handles the portal swap: viewportRef
  // points to a different DOM node before vs after the portal mount, and
  // re-running the effect attaches the listener to the live node.
  useEffect(() => {
    if (!isExpanded) return;
    const node = viewportRef.current;
    if (!node) return;
    const handleWheel = (e: WheelEvent) => {
      // Skip if the cursor is over the controls — let them scroll naturally.
      if ((e.target as HTMLElement).closest('[data-no-pan="true"]')) return;
      e.preventDefault();
      dismissHint();
      if (e.ctrlKey || e.metaKey) {
        // Pinch-zoom on trackpad fires ctrlKey=true with small deltaY values.
        const factor = Math.exp(-e.deltaY * 0.01);
        zoomTo(stateRef.current.scale * factor, e.clientX, e.clientY);
      } else {
        panBy(-e.deltaX, -e.deltaY);
      }
    };
    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded]);

  const canvas = (
    <div
      ref={viewportRef}
      role="application"
      aria-label="Money flow canvas. Drag to pan, Cmd/Ctrl + scroll or pinch to zoom, Cmd/Ctrl + 0 to fit."
      tabIndex={0}
      className={cn(
        'relative overflow-hidden border border-stroke-soft-200/60 bg-bg-soft-200/40 bg-[radial-gradient(circle,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:24px_24px] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-weak-50',
        isExpanded ? 'h-full rounded-2xl' : 'h-full min-h-[320px] lg:min-h-[480px] rounded-3xl',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={contentRef}
          style={{
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
            transformOrigin: '50% 50%',
            visibility: fittedViewportMode === viewportMode ? 'visible' : 'hidden',
            transition: !animationsReady || isDragging ? 'none' : 'transform 150ms ease-out',
          }}
        >
          {/* Diagram = SVG straight-line connectors layered behind a flex row
            * of nodes. Each node can be dragged independently; connectors
            * follow because they re-measure each node's box on every change. */}
          <div className="relative flex items-center gap-16">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 size-full overflow-visible"
            >
              {connectorPaths.map((p, i) => {
                // Accent the connector arriving INTO PROFIT (index 2 → 3).
                // Color matches profit's new identity (green) so the line
                // pulls the eye toward the climax with the same chroma.
                const isAccent = i === 2;
                // Bumped opacity (50→80) and stroke width (2→2.5) so the
                // dashes survive being shown at fit-scale where the canvas
                // is rendered at ~0.55× — at that scale, a 50%-opacity
                // 2px dash effectively reads as ~28% opacity 1px and
                // disappears against the dotted bg.
                const lineCls = isAccent ? 'stroke-success-base' : 'stroke-text-soft-400/80';
                const dashCls = isAccent ? 'flow-dash-active' : 'flow-dash-ambient';
                const dotCls = isAccent ? 'fill-success-base' : 'fill-text-soft-400';
                return (
                  <g key={i}>
                    {/* No arrow head — the marching-dash animation IS the
                        directional cue. The two port dots delineate where the
                        line attaches to each node's perimeter. */}
                    <line
                      x1={p.x1}
                      y1={p.y1}
                      x2={p.x2}
                      y2={p.y2}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      className={cn(lineCls, dashCls)}
                    />
                    {/* Connection-port dots at each end. They sit on the
                        node's perimeter and slide smoothly around it as the
                        user drags a node. Radius bumped to 5 so they're
                        still visible at fit-scale. */}
                    <circle cx={p.x1} cy={p.y1} r={5} className={dotCls} />
                    <circle cx={p.x2} cy={p.y2} r={5} className={dotCls} />
                  </g>
                );
              })}
            </svg>
            {steps.map((step, index) => {
              const category = categoryFor(index, steps.length, step.icon);
              const offset = nodeOffsets[index] ?? { dx: 0, dy: 0 };
              return (
                <div
                  key={`${step.label}-${index}`}
                  ref={(el) => {
                    nodeWrapperRefs.current[index] = el;
                  }}
                  onPointerDown={(e) => onNodePointerDown(e, index)}
                  style={{ transform: `translate(${offset.dx}px, ${offset.dy}px)` }}
                  className="relative z-10 cursor-grab touch-none active:cursor-grabbing"
                >
                  <DiagramNode step={step} category={category} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Control cluster — horizontal pill, bottom-right (both modes).
       * Always at full opacity; internal button hovers carry the
       * interaction feedback. */}
      <div
        data-no-pan="true"
        className="absolute bottom-3 right-3 flex items-center gap-0.5 rounded-xl border border-stroke-soft-200/40 bg-bg-weak-50/90 p-1 shadow-[0_4px_16px_-8px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        <button
          type="button"
          data-no-pan="true"
          onClick={() => { zoomTo(stateRef.current.scale * 1.2); dismissHint(); }}
          aria-label="Zoom in"
          className="inline-flex size-7 items-center justify-center rounded-md text-text-sub-600 transition-colors hover:bg-bg-soft-200 hover:text-text-strong-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/40"
        >
          <RiAddLine className="size-4" />
        </button>
        <div
          aria-live="polite"
          className="select-none px-1 text-center text-[10px] font-mono tabular-nums text-text-soft-400"
        >
          {Math.round(scale * 100)}%
        </div>
        <button
          type="button"
          data-no-pan="true"
          onClick={() => { zoomTo(stateRef.current.scale / 1.2); dismissHint(); }}
          aria-label="Zoom out"
          className="inline-flex size-7 items-center justify-center rounded-md text-text-sub-600 transition-colors hover:bg-bg-soft-200 hover:text-text-strong-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/40"
        >
          <RiSubtractLine className="size-4" />
        </button>
        <div className="mx-0.5 h-5 w-px bg-stroke-soft-200/40" />
        <button
          type="button"
          data-no-pan="true"
          onClick={() => { fit(); dismissHint(); }}
          aria-label="Fit to view"
          className="inline-flex size-7 items-center justify-center rounded-md text-text-sub-600 transition-colors hover:bg-bg-soft-200 hover:text-text-strong-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/40"
        >
          <RiRefreshLine className="size-4" />
        </button>
        <button
          type="button"
          data-no-pan="true"
          onClick={() => setIsExpanded((v) => !v)}
          aria-label={isExpanded ? 'Exit fullscreen' : 'Enter fullscreen'}
          aria-pressed={isExpanded}
          className="inline-flex size-7 items-center justify-center rounded-md text-text-sub-600 transition-colors hover:bg-bg-soft-200 hover:text-text-strong-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/40"
        >
          {isExpanded ? <RiFullscreenExitLine className="size-4" /> : <RiFullscreenLine className="size-4" />}
        </button>
      </div>

      {/* Editor-mode hint removed — the user is auditing the diagram, not
       * editing it. Pan/zoom is a tool, not a feature. The control cluster
       * is enough for the discovery 5% case. */}
    </div>
  );

  // Inline mode (or SSR fallback): render canvas directly in flow.
  if (!isExpanded || !mounted) return canvas;

  // Fullscreen overlay: render canvas inside a portal at document.body so it
  // floats above the rest of the page. Inline section keeps a placeholder
  // so the layout doesn't collapse while the overlay is open.
  return (
    <>
      <div
        aria-hidden="true"
        className="flex h-full min-h-[320px] lg:min-h-[480px] items-center justify-center rounded-3xl border border-dashed border-stroke-soft-200/50 bg-bg-soft-200/15 px-4 text-center text-xs text-text-soft-400"
      >
        Canvas open in fullscreen view · press Esc to close
      </div>
      {createPortal(
        <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/85 p-3 backdrop-blur-md md:p-4">
          <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-stroke-soft-200 bg-[#0d0d0e] p-3 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)] md:p-4">
            {/* No top-right X button: the collapse button in the canvas's
                own control cluster (bottom-right) and Esc both close the
                overlay, so a duplicate close affordance is unnecessary. */}
            <div className="flex-1">{canvas}</div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function DiagramNode({
  step,
  category,
}: {
  step: MoneyFlowStep;
  category: NodeCategory;
  hasLeftPort?: boolean;
  hasRightPort?: boolean;
}) {
  // Only entry / profit / exit get a colored badge above the card.
  // Generic STEP nodes get nothing — absence is the signal.
  const showLabel = category !== 'transit';
  const colors = categoryColor[category];
  const BadgeIcon = categoryBadge[category].icon;

  // Each tagged category (entry / profit / exit) gets a soft halo in its own
  // hue plus a brightened hover state. Transit stays neutral. Halo classes
  // can't go through inline style because we want the hover variant — so
  // they're enumerated as Tailwind `shadow-[...]` arbitrary values, one per
  // category. Static + hover use 0.25 / 0.32 alpha respectively.
  const haloClasses =
    category === 'profit'
      ? 'border-success-base/40 shadow-[0_0_28px_-4px_rgba(31,193,107,0.25)] hover:border-success-base/60 hover:shadow-[0_0_32px_-4px_rgba(31,193,107,0.32)]'
      : category === 'entry'
        ? 'border-yellow-600/40 shadow-[0_0_28px_-4px_rgba(230,168,25,0.25)] hover:border-yellow-600/60 hover:shadow-[0_0_32px_-4px_rgba(230,168,25,0.32)]'
        : category === 'exit'
          ? 'border-information-base/40 shadow-[0_0_28px_-4px_rgba(51,92,255,0.25)] hover:border-information-base/60 hover:shadow-[0_0_32px_-4px_rgba(51,92,255,0.32)]'
          : 'border-stroke-soft-200/15 hover:border-stroke-soft-200/30 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]';

  return (
    <div
      data-no-pan="true"
      tabIndex={0}
      role="group"
      aria-label={`${categoryLabelMap[category]}: ${step.service.name}`}
      className={cn(
        // Wide card with two-radius nesting. Outer rounded-2xl, inner body
        // (below) is a separate rounded-xl panel — matches the SuziV1 DS
        // node style. Width = ~290–320px so prose with multiple values can
        // breathe across two lines instead of one cramped string.
        'group relative shrink-0 cursor-default rounded-2xl border bg-bg-weak-25 p-2 outline-none',
        category === 'profit' ? 'w-[320px]' : 'w-[290px]',
        haloClasses,
        'transition-[border-color,box-shadow] duration-200 ease-out',
        'focus-visible:ring-2 focus-visible:ring-primary-base/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-weak-50',
      )}
    >
      {showLabel ? (
        // Bigger "stamp" — text-sm, px-4, rounded-xl. Reads as a definite
        // category label. The bg is more saturated (/20), the border at /60
        // makes the edge visible against the dark canvas, the text picks
        // a brighter shade so it doesn't look muddy at small size, and a
        // category-tinted shadow gives the stamp its own halo.
        <span
          aria-hidden
          className={cn(
            'absolute -top-3.5 right-3 z-10 inline-flex items-center gap-1.5 rounded-xl border pl-3.5 pr-4 py-1.5 text-sm font-semibold leading-none backdrop-blur-sm',
            colors.bgTag,
            colors.textOnTag,
            colors.borderTag,
          )}
          style={{
            boxShadow: `0 4px 12px -4px rgba(${colors.ringHex},0.35), 0 0 0 1px rgba(${colors.ringHex},0.15) inset`,
          }}
        >
          <BadgeIcon className="size-5" />
          <span>{categoryLabelMap[category]}</span>
        </span>
      ) : null}

      {/* Service header — kept (per design intent) with a soft divider so
       * the eye separates "WHAT service" from "what's HAPPENING there." */}
      <div className="flex items-center gap-2.5 px-2 py-2.5">
        <ServiceLogo tone={step.service.tone} initial={step.service.name.charAt(0)} />
        <span className="truncate text-[15px] font-medium text-text-strong-950">
          {step.service.name}
        </span>
      </div>

      {/* Metric — kept ONLY for the profit climax (the headline number is
       * the whole point of that node). For entry / exit / step we let the
       * pills inside the prose carry the values; doubling them up here
       * just wasted attention. */}
      {category === 'profit' && step.metric ? (
        <div className="px-2 pt-2.5">
          <Metric value={step.metric} category={category} />
        </div>
      ) : null}

      {/* Prose body — nested rounded panel with frosted-glass treatment so
       * the body reads as a layered surface, matching the Figma DS node.
       * Pills inside flex-wrap with explicit gaps so multi-value sentences
       * lay out across two lines cleanly instead of one cramped string. */}
      <div className="mt-1.5 rounded-xl bg-bg-weak-50/40 px-3 py-3 text-[13px] leading-relaxed text-text-sub-600 backdrop-blur-sm">
        <ProseRenderer tokens={step.prose} category={category} />
      </div>

      {/* Hover-reveal detail — floats BELOW the card. High z-index puts
       * it above sibling nodes / connectors; pointer-events-none means
       * it doesn't trap the cursor. */}
      {step.detail ? (
        <div className="pointer-events-none absolute top-full left-0 right-0 z-40 mt-3 px-1">
          <div className="rounded-lg border border-stroke-soft-200/50 bg-bg-weak-50/95 px-3 py-2 text-[12px] leading-relaxed text-text-sub-600 opacity-0 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-within:opacity-100">
            {step.detail}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Splits a metric string like "~$0.46 edge" into a small "satellite"
// (the leading approximation glyph), a headline value, and a quiet
// trailing word — so the number is loud and the framing is quiet.
// Splits a metric string like "~$0.46 edge" into a small "satellite"
// (the leading approximation glyph), a headline value, and a quiet
// trailing word — so the number is loud and the framing is quiet.
//
// Colored by category: orange (entry), green (profit), pink (exit),
// strong-neutral (transit). Profit gets one size step bigger to mark
// the climax of the flow.
function Metric({ value, category }: { value: string; category: NodeCategory }) {
  const trimmed = value.trim();
  let satellite = '';
  let rest = trimmed;
  if (rest.startsWith('~') || rest.startsWith('≈')) {
    satellite = rest[0];
    rest = rest.slice(1).trimStart();
  }
  const firstSpace = rest.indexOf(' ');
  const headline = firstSpace === -1 ? rest : rest.slice(0, firstSpace);
  const suffix = firstSpace === -1 ? '' : rest.slice(firstSpace + 1);

  const colors = categoryColor[category];
  const isProfit = category === 'profit';

  return (
    <div className="flex items-baseline gap-1 font-mono tabular-nums leading-none">
      {satellite ? (
        <span className={cn('text-[11px]', colors.textSoft)}>{satellite}</span>
      ) : null}
      <span
        className={cn(
          'font-semibold',
          colors.text,
          isProfit ? 'text-2xl' : 'text-lg',
        )}
      >
        {headline}
      </span>
      {suffix ? (
        <span className="text-[11px] font-normal text-text-soft-400">{suffix}</span>
      ) : null}
    </div>
  );
}

function ServiceLogo({
  tone,
  initial,
}: {
  tone: MoneyFlowStep['service']['tone'];
  initial: string;
}) {
  // Avatar is always neutral; the colored category badge above the card and
  // the body styling carry the semantic color. Tinted avatars competed with
  // the badge for the eye, so they are uniformly grey.
  void tone;
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-bg-weak-50 font-mono text-[11px] font-semibold text-text-strong-950">
      {initial}
    </span>
  );
}

function ProseRenderer({ tokens, category }: { tokens: ProseToken[]; category: NodeCategory }) {
  const colors = categoryColor[category];
  // Auto-promote the FIRST pill in profit / entry / exit nodes (the climax,
  // capital-in, and capital-out steps) so the user's eye lands on the
  // headline number even when the data didn't explicitly mark it.
  const autoIndex =
    category !== 'transit'
      ? tokens.findIndex((t) => typeof t !== 'string')
      : -1;

  return (
    <span>
      {tokens.map((token, index) => {
        if (typeof token === 'string') return <span key={index}>{token}</span>;

        const isAccent = token.accent || index === autoIndex;

        // Pill chrome: quiet rounded chip. Accent pills pick up the node's
        // category color (orange / green / pink). Slightly larger font and
        // semibold weight so numbers read as the focal point of each node.
        return (
          <span
            key={index}
            className={cn(
              'mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[13px] font-semibold tabular-nums leading-none',
              isAccent && category !== 'transit'
                ? cn(colors.bg, colors.text)
                : 'bg-bg-soft-200 text-text-strong-950',
            )}
          >
            {token.value}
          </span>
        );
      })}
    </span>
  );
}
