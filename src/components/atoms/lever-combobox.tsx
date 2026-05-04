'use client';

import { RiArrowDownSLine } from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { TextLever } from '@/data/agents';

type Props = {
  lever: TextLever;
  value: string;
  onChange: (value: string) => void;
  isModified: boolean;
};

/* ─────────────────────────────────────────────────────────
 * LEVER COMBOBOX
 *
 * For TextLevers that have `suggestions`. Behaves like a normal text
 * input — the user can type any value freeform — but also exposes a
 * dropdown of matching suggestions for quick-select. As the user types,
 * the suggestion list filters by case-insensitive substring match.
 *
 * Visual language matches LeverStepper / LeverTextInput: same border-tint
 * single-axis state machine (rest / hover / focus-within / modified).
 *
 * The popover is rendered into <body> via portal so it can't be clipped
 * by the lever-card's overflow-hidden. It positions itself directly below
 * the input box using `position: fixed` + getBoundingClientRect.
 * ───────────────────────────────────────────────────────── */

export function LeverComboBox({ lever, value, onChange, isModified }: Props) {
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the draft in sync with parent-driven resets (e.g. "reset to default").
  useEffect(() => setDraft(value), [value]);

  // Filter suggestions by current draft. Empty / unchanged draft → show all.
  const all = lever.suggestions ?? [];
  const showAll = draft === '' || draft === value;
  const filtered = showAll
    ? all
    : all.filter((s) => s.toLowerCase().includes(draft.toLowerCase()));

  // Re-position on open and on scroll/resize while open. position: fixed +
  // getBoundingClientRect of the trigger gives correct viewport coords
  // regardless of which scroll container the row lives in.
  useLayoutEffect(() => {
    if (!open) return;
    const recompute = () => {
      const node = containerRef.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.left, width: r.width });
    };
    recompute();
    window.addEventListener('resize', recompute);
    window.addEventListener('scroll', recompute, true); // capture: catches inner scroll containers
    return () => {
      window.removeEventListener('resize', recompute);
      window.removeEventListener('scroll', recompute, true);
    };
  }, [open]);

  // Click-outside to close.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Reset highlight when filtered list changes.
  useEffect(() => {
    setHighlight(0);
  }, [draft, open]);

  const commit = (next: string) => {
    onChange(next);
    setDraft(next);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlight((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return;
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && filtered[highlight] != null) {
        commit(filtered[highlight]);
      } else {
        commit(draft);
      }
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(value);
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        className={cn(
          'inline-flex items-center overflow-hidden rounded-md border bg-bg-soft-200/40 transition-colors duration-150 ease-out',
          isModified
            ? 'border-primary-base/30 hover:border-primary-base/50'
            : 'border-stroke-soft-200/60 hover:border-stroke-sub-300',
          'focus-within:border-primary-base/60',
        )}
      >
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // Defer slightly so a click on a popover option can fire its
            // onClick / onMouseDown handler before blur closes it.
            setTimeout(() => commit(draft), 100);
          }}
          onKeyDown={onKeyDown}
          placeholder={lever.placeholder}
          aria-label={`${lever.label} value`}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-haspopup="listbox"
          size={Math.max(draft.length || lever.placeholder?.length || 6, 6)}
          className="bg-transparent px-2.5 py-1 font-mono text-sm text-text-strong-950 outline-none placeholder:text-text-soft-400"
        />
        <button
          type="button"
          aria-label={`${lever.label} suggestions`}
          tabIndex={-1}
          // Prevent the input from blurring when this button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setOpen((o) => !o);
            inputRef.current?.focus();
          }}
          className="inline-flex size-7 items-center justify-center text-text-sub-600 transition-colors hover:text-text-strong-950"
        >
          <RiArrowDownSLine className={cn('size-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>

      {open && filtered.length > 0
        ? createPortal(
            <div
              ref={popoverRef}
              role="listbox"
              style={{
                position: 'fixed',
                top: pos.top,
                left: pos.left,
                minWidth: pos.width,
              }}
              className="z-[60] overflow-hidden rounded-md border border-stroke-soft-200/40 bg-bg-weak-50 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]"
            >
              <ul className="max-h-48 overflow-y-auto py-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {filtered.map((opt, i) => (
                  <li key={opt}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={opt === value}
                      // Prevent input blur so commit fires on click.
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => commit(opt)}
                      className={cn(
                        'w-full px-3 py-1.5 text-left font-mono text-sm transition-colors',
                        i === highlight
                          ? 'bg-bg-soft-200 text-text-strong-950'
                          : 'text-text-sub-600',
                        opt === value && i !== highlight
                          ? 'text-primary-base'
                          : '',
                      )}
                    >
                      {opt}
                    </button>
                  </li>
                ))}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
