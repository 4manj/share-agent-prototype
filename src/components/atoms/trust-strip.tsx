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
      <div className="pr-5 md:pr-6">
        <div className="text-xs uppercase tracking-wider text-text-soft-400">Clones</div>
        <div className="mt-1 text-lg font-semibold tabular-nums text-text-strong-950">
          {clones.toLocaleString()}
        </div>
      </div>
      <div className="border-l border-stroke-soft-200/40 pl-5 pr-5 md:pl-6 md:pr-6">
        <div className="text-xs uppercase tracking-wider text-text-soft-400">Last run</div>
        <div className="mt-1 text-lg font-semibold tabular-nums text-text-strong-950">{lastSuccessfulRun}</div>
      </div>
      <div className="border-l border-stroke-soft-200/40 pl-5 md:pl-6">
        <div className="text-xs uppercase tracking-wider text-text-soft-400">Protocols</div>
        <div className="mt-1.5 flex items-center gap-2">
          <ProtocolIconStrip protocols={protocols} size="sm" />
          <span className="text-sm text-text-strong-950">
            {protocols.map((p) => p.name).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}
