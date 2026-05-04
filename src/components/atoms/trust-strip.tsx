import { cn } from '@suzi/design-system';

import { ProtocolIconStrip } from '@/components/atoms/protocol-icon-strip';
import type { Protocol } from '@/data/agents';

export function TrustStrip({
  clones,
  lastSuccessfulRun,
  protocols,
  className,
}: {
  clones: number;
  lastSuccessfulRun: string;
  protocols: Protocol[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-stretch gap-y-3', className)}>
      <div className="pr-3 sm:pr-5 md:pr-6">
        <div className="text-[10px] uppercase tracking-wider text-text-soft-400 sm:text-xs">Clones</div>
        <div className="mt-1 text-sm font-semibold tabular-nums text-text-strong-950 sm:text-lg">
          {clones.toLocaleString()}
        </div>
      </div>
      <div className="border-l border-stroke-soft-200/40 pl-3 pr-3 sm:pl-5 sm:pr-5 md:pl-6 md:pr-6">
        <div className="text-[10px] uppercase tracking-wider text-text-soft-400 sm:text-xs">Last run</div>
        <div className="mt-1 text-sm font-semibold tabular-nums text-text-strong-950 sm:text-lg">{lastSuccessfulRun}</div>
      </div>
      <div className="border-l border-stroke-soft-200/40 pl-3 sm:pl-5 md:pl-6">
        <div className="text-[10px] uppercase tracking-wider text-text-soft-400 sm:text-xs">Protocols</div>
        <div className="mt-1 flex items-center gap-1.5 sm:mt-1.5 sm:gap-2">
          <ProtocolIconStrip protocols={protocols} size="sm" />
          {/* On mobile, the icons alone communicate the protocol set; the
           * text label is hidden so all three trust columns fit on one row. */}
          <span className="hidden text-sm text-text-strong-950 sm:inline">
            {protocols.map((p) => p.name).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}
