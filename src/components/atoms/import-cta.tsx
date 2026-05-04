'use client';

import { RiArrowRightLine, RiLockLine } from '@remixicon/react';
import { Button, cn } from '@suzi/design-system';
import Link from 'next/link';

export function ImportCta({
  slug,
  unauth = false,
  size = 'medium',
  className,
}: {
  slug: string;
  unauth?: boolean;
  size?: 'medium' | 'small';
  className?: string;
}) {
  // Without a real backend, "Import" lands the user in the sharer-chat
  // surface as a placeholder destination. Replace with the production
  // import handoff when wired.
  const href = unauth ? `/chat?login=1&imported=${slug}` : `/chat?imported=${slug}`;
  const label = unauth ? 'Log in to import' : 'Import agent';

  return (
    <Button
      asChild
      mode="filled"
      variant="primary"
      size={size}
      className={cn('shadow-sm transition-transform duration-150 ease-out active:scale-[0.985]', className)}
    >
      <Link href={href}>
        {unauth ? <RiLockLine className="size-4" /> : null}
        <span>{label}</span>
        <RiArrowRightLine className="size-4" />
      </Link>
    </Button>
  );
}
