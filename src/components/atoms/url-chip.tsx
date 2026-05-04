'use client';

import { RiCheckLine, RiFileCopyLine } from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useState } from 'react';

export function UrlChip({
  url,
  display,
  className,
}: {
  url: string;
  display?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard not available — silent fail in prototype */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        'group inline-flex min-h-10 items-center gap-2 rounded-full border border-stroke-soft-200 bg-bg-weak-50 px-3 py-2',
        'text-xs font-mono text-text-sub-600 transition-[background-color,border-color,color,transform] duration-150 ease-out',
        'hover:border-stroke-sub-300 hover:bg-bg-soft-200 active:scale-[0.985]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-weak-50',
        className,
      )}
      aria-label={copied ? 'Copied' : 'Copy share link'}
    >
      <span className="truncate max-w-[28ch]">{display ?? url}</span>
      {copied ? (
        <RiCheckLine className="size-3.5 text-success-base" />
      ) : (
        <RiFileCopyLine className="size-3.5 text-text-soft-400 group-hover:text-text-sub-600" />
      )}
    </button>
  );
}
