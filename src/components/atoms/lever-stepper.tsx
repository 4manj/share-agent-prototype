'use client';

import { RiAddLine, RiSubtractLine } from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useEffect, useState } from 'react';

import type { RangeLever } from '@/data/agents';

type Props = {
  lever: RangeLever;
  value: number;
  onChange: (value: number) => void;
  isModified: boolean;
  className?: string;
};

export function LeverStepper({ lever, value, onChange, isModified, className }: Props) {
  const { min, max, step, unit } = lever;
  const [draft, setDraft] = useState<string>(formatValue(value, step));
  const atMin = value <= min;
  const atMax = value >= max;
  const decimals = decimalsOf(step);

  useEffect(() => {
    setDraft(formatValue(value, step));
  }, [value, step]);

  const commit = (next: number) => {
    if (Number.isNaN(next)) {
      setDraft(formatValue(value, step));
      return;
    }
    const clamped = Math.min(max, Math.max(min, next));
    const snapped = snapToStep(clamped, min, step, decimals);
    onChange(snapped);
    setDraft(formatValue(snapped, step));
  };

  const bump = (direction: 1 | -1, multiplier = 1) => {
    commit(round(value + direction * step * multiplier, decimals));
  };

  // Width fits the longest possible value (e.g. "10.0") so the stepper
  // doesn't reflow as the user steps through values.
  const valueChars = Math.max(formatValue(max, step).length, formatValue(min, step).length);

  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 overflow-hidden rounded-md border bg-bg-soft-200/40 p-0.5 transition-colors duration-150 ease-out',
        // Single visual axis for state. Hover brightens, focus brightens
        // more. Modified uses a soft pink border tint — same family as the
        // focus tint, so they don't fight each other. No bg lift, no ring,
        // no white border — the "reset to default" link (revealed on row
        // hover) carries the rest of the modified affordance.
        isModified
          ? 'border-primary-base/30 hover:border-primary-base/50'
          : 'border-stroke-soft-200/60 hover:border-stroke-sub-300',
        'focus-within:border-primary-base/60',
        className,
      )}
    >
      <StepperButton
        icon={RiSubtractLine}
        ariaLabel={`Decrease ${lever.label}`}
        disabled={atMin}
        onClick={() => bump(-1)}
        onShiftClick={() => bump(-1, 10)}
      />
      <div
        className={cn(
          'flex items-center justify-center px-1',
          unit && unit !== '%' ? 'gap-1' : 'gap-0',
        )}
      >
        <input
          type="text"
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(parseFloat(draft))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              (e.currentTarget as HTMLInputElement).blur();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              bump(1, e.shiftKey ? 10 : 1);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              bump(-1, e.shiftKey ? 10 : 1);
            } else if (e.key === 'Escape') {
              setDraft(formatValue(value, step));
              (e.currentTarget as HTMLInputElement).blur();
            }
          }}
          aria-label={`${lever.label} value`}
          style={{ width: `${valueChars + 0.5}ch` }}
          className={cn(
            'bg-transparent text-center font-mono text-sm tabular-nums outline-none',
            isModified ? 'text-text-strong-950' : 'text-text-sub-600',
          )}
        />
        {unit ? (
          <span className="select-none text-[11px] font-mono text-text-soft-400">{unit}</span>
        ) : null}
      </div>
      <StepperButton
        icon={RiAddLine}
        ariaLabel={`Increase ${lever.label}`}
        disabled={atMax}
        onClick={() => bump(1)}
        onShiftClick={() => bump(1, 10)}
      />
    </div>
  );
}

function StepperButton({
  icon: Icon,
  ariaLabel,
  disabled,
  onClick,
  onShiftClick,
}: {
  icon: typeof RiAddLine;
  ariaLabel: string;
  disabled: boolean;
  onClick: () => void;
  onShiftClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => (e.shiftKey ? onShiftClick() : onClick())}
      // No per-button focus ring: the parent container's `focus-within`
      // border tint is the single focus indicator. Without this, after a
      // mouse click the button keeps a pink halo that the user cannot
      // dismiss without clicking elsewhere — the source of the "stuck"
      // visual the user reported.
      className={cn(
        'inline-flex size-7 items-center justify-center rounded-sm text-text-sub-600 outline-none transition-colors',
        'hover:bg-bg-soft-200 hover:text-text-strong-950 active:bg-bg-soft-200/80',
        'disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-text-sub-600',
      )}
    >
      <Icon className="size-3.5" />
    </button>
  );
}

function decimalsOf(step: number) {
  if (Number.isInteger(step)) return 0;
  return (step.toString().split('.')[1] ?? '').length;
}

function formatValue(value: number, step: number) {
  const d = decimalsOf(step);
  return d === 0 ? String(value) : value.toFixed(d);
}

function round(value: number, decimals: number) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

function snapToStep(value: number, min: number, step: number, decimals: number) {
  const ticks = Math.round((value - min) / step);
  return round(min + ticks * step, decimals);
}
