'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { useEffect, useRef, useState } from 'react';

import { cn } from '../../lib/utils';

/**
 * Suzi logo loading animation.
 *
 * The four petals of the Suzi logo slowly spin while each petal
 * pulses in a sequential chase pattern, creating a clockwise sweep.
 *
 * The "debugging" animation uses diagonal pair alternation —
 * Pair A (top-left + bottom-right) and Pair B (top-right + bottom-left)
 * crossfade with a smoothstep easing.
 */

const PETALS = [
  // Top-left
  'M90.0518 0C107.612 11.6284 119.192 31.5612 119.192 54.1992C119.192 90.0752 90.1084 119.158 54.2324 119.158C31.5817 119.158 11.6383 107.565 0.0126953 89.9893C11.8624 46.2615 46.3133 11.8283 90.0518 0Z',
  // Top-right
  'M157.038 0C200.776 11.8277 235.226 46.2603 247.076 89.9873C235.451 107.564 215.509 119.158 192.858 119.158C156.982 119.158 127.899 90.0753 127.898 54.1992C127.898 31.5613 139.479 11.6284 157.038 0Z',
  // Bottom-right
  'M192.858 127.853C215.518 127.853 235.468 139.456 247.091 157.044C235.261 200.77 200.835 235.211 157.116 247.063C139.513 235.442 127.898 215.484 127.898 192.812C127.898 156.936 156.982 127.853 192.858 127.853Z',
  // Bottom-left
  'M54.2324 127.853C90.1085 127.853 119.192 156.936 119.192 192.812C119.192 215.484 107.577 235.443 89.9736 247.063C46.255 235.211 11.8295 200.769 0 157.043C11.6237 139.455 31.5729 127.853 54.2324 127.853Z',
];

const PETAL_DELAY = 0.2;

/** Diagonal pairs: Pair A = top-left(0) + bottom-right(2), Pair B = top-right(1) + bottom-left(3) */
const IS_PAIR_A = [true, false, true, false];

/** Duration of one full debugging cycle in ms */
const DEBUG_CYCLE_MS = 1100;

function smoothstep(x: number) {
  return x * x * (3 - 2 * x);
}

/**
 * Hook that drives the debugging animation via requestAnimationFrame.
 * Returns per-petal opacity and scale values.
 */
function useDebuggingAnimation(enabled: boolean) {
  const rafRef = useRef<number>(0);
  const startRef = useRef(0);
  const [petalStates, setPetalStates] = useState(() => PETALS.map(() => ({ opacity: 1, scale: 1 })));

  useEffect(() => {
    if (!enabled) return;

    startRef.current = performance.now();

    function tick(now: number) {
      const t = ((now - startRef.current) / DEBUG_CYCLE_MS) % 1;
      // Triangle wave: 0 → 1 → 0, then smoothstep for S-curve easing
      const blend = smoothstep(t < 0.5 ? t * 2 : 2 - t * 2);

      setPetalStates(
        PETALS.map((_, i) => {
          const b = IS_PAIR_A[i] ? blend : 1 - blend;
          return {
            opacity: 0.06 + b * 0.94,
            scale: 0.94 + b * 0.06,
          };
        }),
      );

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [enabled]);

  return petalStates;
}

const SUZI_LOGO_LOADING_LAYOUT_VARIANTS = cva('flex items-center justify-center', {
  defaultVariants: {
    layout: 'default',
  },
  variants: {
    layout: {
      compact: 'py-4',
      default: 'py-16',
      spacious: 'py-24',
    },
  },
});

const SUZI_LOGO_LOADING_SPINNER_VARIANTS = cva('', {
  defaultVariants: {
    animation: 'spin',
    size: 'md',
    spinnerStyle: 'default',
  },
  variants: {
    animation: {
      debugging: '',
      none: '',
      spin: 'animate-[suzi-spin_3s_linear_infinite]',
    },
    size: {
      lg: 'size-14',
      md: 'size-10',
      sm: 'size-8',
    },
    spinnerStyle: {
      default: '',
      soft: 'opacity-80',
      strong: 'opacity-100',
    },
  },
});

const SUZI_LOGO_LOADING_SVG_VARIANTS = cva('size-full', {
  defaultVariants: {
    svgStyle: 'default',
    tone: 'default',
  },
  variants: {
    svgStyle: {
      default: '',
      soft: 'opacity-90',
      strong: 'opacity-100',
    },
    tone: {
      current: 'text-current',
      default: 'text-white',
      muted: 'text-text-soft-400',
      primary: 'text-primary-base',
      strong: 'text-text-strong-950',
    },
  },
});

const SUZI_LOGO_LOADING_PETAL_VARIANTS = cva('', {
  defaultVariants: {
    animation: 'spin',
    petalStyle: 'default',
  },
  variants: {
    animation: {
      debugging: '',
      none: '',
      spin: 'animate-[suzi-chase_1.6s_ease-in-out_infinite]',
    },
    petalStyle: {
      default: 'opacity-[0.12]',
      strong: 'opacity-[0.2]',
      subtle: 'opacity-[0.08]',
    },
  },
});

type SuziLogoLoadingVariantProps = VariantProps<typeof SUZI_LOGO_LOADING_LAYOUT_VARIANTS> &
  VariantProps<typeof SUZI_LOGO_LOADING_SPINNER_VARIANTS> &
  VariantProps<typeof SUZI_LOGO_LOADING_SVG_VARIANTS> &
  VariantProps<typeof SUZI_LOGO_LOADING_PETAL_VARIANTS>;

interface SuziLogoLoadingProps extends Omit<React.ComponentProps<'div'>, 'children'>, SuziLogoLoadingVariantProps {}

export function SuziLogoLoading({
  animation,
  className,
  layout,
  petalStyle,
  size,
  spinnerStyle,
  svgStyle,
  tone,
  ...props
}: SuziLogoLoadingProps) {
  const resolvedAnimation = animation ?? 'spin';
  const isSpinning = resolvedAnimation === 'spin';
  const isDebugging = resolvedAnimation === 'debugging';
  const debugStates = useDebuggingAnimation(isDebugging);

  return (
    <div
      className={cn(SUZI_LOGO_LOADING_LAYOUT_VARIANTS({ layout }), className)}
      role="status"
      aria-label="Loading"
      {...props}
    >
      <div className={cn(SUZI_LOGO_LOADING_SPINNER_VARIANTS({ animation: resolvedAnimation, size, spinnerStyle }))}>
        <svg
          viewBox="0 0 248 248"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn(SUZI_LOGO_LOADING_SVG_VARIANTS({ svgStyle, tone }))}
        >
          {PETALS.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="currentColor"
              className={cn(
                !isDebugging && SUZI_LOGO_LOADING_PETAL_VARIANTS({ animation: resolvedAnimation, petalStyle }),
              )}
              style={
                isDebugging
                  ? {
                      opacity: debugStates[i].opacity,
                      transform: `scale(${debugStates[i].scale})`,
                      transformOrigin: 'center',
                    }
                  : isSpinning
                    ? { animationDelay: `${i * PETAL_DELAY}s` }
                    : undefined
              }
            />
          ))}
        </svg>
      </div>

      {isSpinning && (
        <style>{`
          @keyframes suzi-spin {
            to { transform: rotate(360deg); }
          }
          @keyframes suzi-chase {
            0%, 80%, 100% { opacity: 0.12; }
            35% { opacity: 0.35; }
          }
        `}</style>
      )}
    </div>
  );
}

export type { SuziLogoLoadingProps };
