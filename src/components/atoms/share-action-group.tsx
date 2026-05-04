'use client';

import { RiCheckLine, RiLink, RiTelegram2Line, RiTwitterXLine } from '@remixicon/react';
import { cn } from '@suzi/design-system';
import { useState } from 'react';

import { buildShareUrl, buildTelegramIntent, buildXIntent } from '@/lib/share-intents';

// Action row with the URL exposed inline as the primary copy affordance —
// click anywhere on the chip to copy. X / Telegram sit on the right as
// quiet icon ghosts on a subtle gray fill.
export function ShareActionGroup({
  agentName,
  slug,
  className,
}: {
  agentName: string;
  slug: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const xUrl = buildXIntent(agentName, slug);
  const tgUrl = buildTelegramIntent(agentName, slug);
  const linkPath = `/share/${slug}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(slug));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard not available — silent fail in prototype */
    }
  };

  return (
    <div className={cn('flex w-full items-center justify-between gap-2', className)}>
      {/* Left: link-with-copy chip. URL is visible inline; the whole chip
       * is clickable, with a trailing icon as the affordance hint. */}
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Link copied' : 'Copy share link'}
        className={cn(
          'group inline-flex h-10 min-w-0 items-center gap-2 rounded-md border border-stroke-soft-200/40 bg-bg-soft-200/30 px-3.5 text-xs font-mono text-text-sub-600 transition-colors duration-150 ease-out',
          'hover:bg-bg-soft-200 hover:text-text-strong-950 hover:border-stroke-soft-200/60',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30',
        )}
      >
        <span className="truncate">{linkPath}</span>
        {copied ? (
          <RiCheckLine className="size-3.5 shrink-0 text-success-base" />
        ) : (
          <RiLink className="size-3.5 shrink-0 text-text-soft-400 group-hover:text-text-sub-600" />
        )}
      </button>

      {/* Right: X / Telegram icon ghosts with a subtle gray fill so they
       * read as a paired button cluster — slightly less saturated than
       * the copy chip's bg, so the copy chip still wins the eye. */}
      <div className="flex items-center gap-1.5">
        <a
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share to X"
          title="Share to X"
          className={cn(
            'inline-flex size-10 items-center justify-center rounded-md border border-stroke-soft-200/40 bg-bg-soft-200/30 text-text-sub-600 transition-colors duration-150 ease-out',
            'hover:bg-bg-soft-200 hover:text-text-strong-950 hover:border-stroke-soft-200/60',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30',
          )}
        >
          <RiTwitterXLine className="size-[18px]" />
        </a>
        <a
          href={tgUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share to Telegram"
          title="Share to Telegram"
          className={cn(
            'inline-flex size-10 items-center justify-center rounded-md border border-stroke-soft-200/40 bg-bg-soft-200/30 text-text-sub-600 transition-colors duration-150 ease-out',
            'hover:bg-bg-soft-200 hover:text-text-strong-950 hover:border-stroke-soft-200/60',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30',
          )}
        >
          <RiTelegram2Line className="size-[18px]" />
        </a>
      </div>
    </div>
  );
}
