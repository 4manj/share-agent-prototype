'use client';

import { cn } from '@suzi/design-system';

import type { EnumLever } from '@/data/agents';

type Props = {
  lever: EnumLever;
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function LeverSegmented({ lever, value, onChange, className }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label={`${lever.label} value`}
      className={cn(
        'inline-flex items-center gap-0.5 overflow-hidden rounded-md border border-stroke-soft-200/60 bg-bg-soft-200/50 p-0.5',
        className,
      )}
    >
      {lever.options.map((opt) => {
        const selected = opt.value === value;
        const recommended = lever.recommendedValue === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative inline-flex h-7 min-w-9 items-center justify-center rounded-sm px-2.5 font-mono text-xs tabular-nums transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30',
              selected
                ? 'bg-bg-soft-200 text-text-strong-950 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]'
                : 'text-text-sub-600 hover:text-text-strong-950',
            )}
          >
            {opt.label}
            {recommended && !selected ? (
              <span
                aria-hidden
                className="absolute right-1 top-1 size-1 rounded-full bg-text-soft-400"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
