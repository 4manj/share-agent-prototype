'use client';

import { RiCheckLine, RiFileCopyLine } from '@remixicon/react';
import { Avatar, cn } from '@suzi/design-system';
import { useState } from 'react';

const toneToColor: Record<'pink' | 'blue' | 'purple' | 'green', 'red' | 'blue' | 'purple' | 'sky'> = {
  pink: 'red',
  blue: 'blue',
  purple: 'purple',
  green: 'sky',
};

export function SharerByline({
  handle,
  wallet,
  fullWallet,
  tone = 'pink',
  className,
}: {
  handle: string;
  wallet: string;
  fullWallet?: string;
  tone?: 'pink' | 'blue' | 'purple' | 'green';
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const valueToCopy = fullWallet ?? wallet;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable — silent fail */
    }
  };

  return (
    <div
      className={cn(
        // Mobile: stack "shared by" as a small uppercase label ABOVE the
        // avatar + handle + wallet row, so the wallet hash never has to
        // wrap into a second line. sm+: original single-line layout.
        'flex flex-col gap-1 text-sm text-text-sub-600 sm:flex-row sm:items-center sm:gap-2',
        className,
      )}
    >
      <span className="text-[10px] uppercase tracking-wider text-text-soft-400 sm:text-sm sm:normal-case sm:tracking-normal sm:text-text-sub-600">
        shared by
      </span>
      <div className="flex min-w-0 items-center gap-2">
        <Avatar.Root size="20" color={toneToColor[tone]} placeholderType="user">
          <span className="font-mono text-[10px] font-medium">{handle.charAt(0).toUpperCase()}</span>
        </Avatar.Root>
        <span className="font-medium text-text-strong-950">{handle}</span>
        <button
        type="button"
        onClick={handleCopy}
        title={copied ? 'Copied' : 'Copy wallet address'}
        aria-label={copied ? 'Wallet address copied' : 'Copy wallet address'}
        className={cn(
          'group inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 -mx-1.5',
          'font-mono tabular-nums text-text-soft-400 transition-[background-color,color] duration-150 ease-out',
          'hover:bg-bg-soft-200 hover:text-text-sub-600',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-strong-950',
        )}
      >
        <span>{wallet}</span>
        {copied ? (
          <RiCheckLine className="size-3 text-success-base" aria-hidden="true" />
        ) : (
          <RiFileCopyLine
            className="size-3 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          />
        )}
        </button>
      </div>
    </div>
  );
}
