'use client';

import { RiCheckLine } from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useState } from 'react';

import { LeverComboBox } from '@/components/atoms/lever-combobox';
import { LeverSegmented } from '@/components/atoms/lever-segmented';
import { LeverStepper } from '@/components/atoms/lever-stepper';
import type { Lever, TextLever } from '@/data/agents';
import { LEVER_PREVIEWS } from '@/data/lever-previews';

export function LeverRow({ lever, className }: { lever: Lever; className?: string }) {
  const [value, setValue] = useState<number | string>(lever.defaultValue);
  const isModified = value !== lever.defaultValue;
  const isRecommendedDefault =
    lever.kind === 'enum' &&
    !isModified &&
    lever.recommendedValue !== undefined &&
    value === lever.recommendedValue;
  const reset = () => setValue(lever.defaultValue);

  const previewLine = getPreviewLine(lever, value);
  const defaultDisplay = formatDefault(lever);

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-2 rounded-lg border border-stroke-soft-200/40 bg-bg-soft-200/15 px-3 py-3 transition-colors duration-150 ease-out',
        'hover:bg-bg-soft-200/30',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-text-strong-950">{lever.label}</span>
        {isRecommendedDefault ? (
          <span
            title="Recommended default"
            className="inline-flex size-3.5 items-center justify-center rounded-full bg-text-soft-400/15 text-text-sub-600"
          >
            <RiCheckLine className="size-2.5" />
          </span>
        ) : null}
        <code className="ml-auto font-mono text-[11px] leading-tight text-text-soft-400">
          {lever.name}
        </code>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-[13px] leading-snug text-text-sub-600">
          {lever.description}
        </p>
        <div className="shrink-0">
          <Control lever={lever} value={value} onChange={setValue} isModified={isModified} />
        </div>
      </div>

      {(previewLine || (isModified && defaultDisplay)) && (
        <div className="flex items-baseline justify-between gap-3 text-[12px] leading-relaxed">
          {previewLine ? <p className="text-text-soft-400">{previewLine}</p> : <span />}
          {isModified && defaultDisplay ? (
            <button
              type="button"
              onClick={reset}
              aria-label={`Reset ${lever.label} to default ${defaultDisplay}`}
              // Only visible when the row is hovered or any control inside
              // it is focused (so keyboard users still see it). Layout
              // reserves the space, so showing/hiding doesn't shift content.
              className="rounded-sm font-mono text-[11px] text-primary-base/70 opacity-0 outline-none transition-opacity duration-150 ease-out hover:text-primary-base focus-visible:opacity-100 focus-visible:text-primary-base group-hover:opacity-100 group-focus-within:opacity-100"
            >
              reset to default {defaultDisplay}
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Control({
  lever,
  value,
  onChange,
  isModified,
}: {
  lever: Lever;
  value: number | string;
  onChange: (v: number | string) => void;
  isModified: boolean;
}) {
  if (lever.kind === 'range') {
    return (
      <LeverStepper
        lever={lever}
        value={value as number}
        onChange={onChange}
        isModified={isModified}
      />
    );
  }
  if (lever.kind === 'enum') {
    return <LeverSegmented lever={lever} value={value as string} onChange={onChange} />;
  }
  // TextLever: combobox if it has suggestions, plain input otherwise.
  if (lever.suggestions && lever.suggestions.length > 0) {
    return (
      <LeverComboBox
        lever={lever}
        value={value as string}
        onChange={onChange}
        isModified={isModified}
      />
    );
  }
  return <LeverTextInput lever={lever} value={value as string} onChange={onChange} isModified={isModified} />;
}

function LeverTextInput({
  lever,
  value,
  onChange,
  isModified,
}: {
  lever: TextLever;
  value: string;
  onChange: (v: string) => void;
  isModified: boolean;
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center overflow-hidden rounded-md border bg-bg-soft-200/40 transition-colors duration-150 ease-out',
        // Same single-axis state language as LeverStepper: tint the border,
        // never lift the bg or stack a ring on top.
        isModified
          ? 'border-primary-base/30 hover:border-primary-base/50'
          : 'border-stroke-soft-200/60 hover:border-stroke-sub-300',
        'focus-within:border-primary-base/60',
      )}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={lever.placeholder}
        aria-label={`${lever.label} value`}
        size={Math.max(value.length || lever.placeholder?.length || 6, 6)}
        className="bg-transparent px-2.5 py-1 font-mono text-sm text-text-strong-950 outline-none placeholder:text-text-soft-400"
      />
    </div>
  );
}

function getPreviewLine(lever: Lever, value: number | string): string | null {
  const preview = LEVER_PREVIEWS[lever.name];
  if (!preview) return null;
  return preview(value);
}

function formatDefault(lever: Lever): string {
  if (lever.kind === 'range') {
    const v = String(lever.defaultValue);
    if (!lever.unit) return v;
    return lever.unit === '%' ? `${v}%` : `${v} ${lever.unit}`;
  }
  // enum + text both store strings
  return String(lever.defaultValue);
}
