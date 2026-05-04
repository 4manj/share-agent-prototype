import { cn } from '@suzi/design-system';

import { ImportCta } from '@/components/atoms/import-cta';
import { SharerByline } from '@/components/atoms/sharer-byline';
import type { SharedAgent } from '@/data/agents';

export function SharePageCtaBar({
  agent,
  unauth = false,
  className,
}: {
  agent: SharedAgent;
  unauth?: boolean;
  className?: string;
}) {
  const helperCopy = unauth
    ? 'Log in, then set values before anything goes live.'
    : 'Creates a draft. You set values before it goes live.';

  return (
    <div
      className={cn(
        'sticky bottom-0 z-10 border-t border-stroke-soft-200/40 bg-bg-weak-50/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg-weak-50/75 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.5)]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
          <SharerByline handle={agent.sharer.handle} wallet={agent.sharer.wallet} tone={agent.sharer.avatarTone} />
          <span aria-hidden className="hidden md:inline-block h-3 w-px bg-stroke-soft-200/40" />
          <div className="text-[11px] text-text-sub-600">{helperCopy}</div>
        </div>
        <ImportCta slug={agent.slug} unauth={unauth} size="medium" />
      </div>
    </div>
  );
}
