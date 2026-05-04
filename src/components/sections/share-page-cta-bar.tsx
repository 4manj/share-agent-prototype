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
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
          <SharerByline handle={agent.sharer.handle} wallet={agent.sharer.wallet} tone={agent.sharer.avatarTone} />
          {/* Helper copy is hidden on mobile — the byline + CTA already
           * communicate the action, and dropping it stops the bar from
           * cramping when the wallet hash + button compete for width. */}
          <span aria-hidden className="hidden md:inline-block h-3 w-px bg-stroke-soft-200/40" />
          <div className="hidden text-[11px] text-text-sub-600 md:block">{helperCopy}</div>
        </div>
        <ImportCta slug={agent.slug} unauth={unauth} size="medium" className="shrink-0" />
      </div>
    </div>
  );
}
