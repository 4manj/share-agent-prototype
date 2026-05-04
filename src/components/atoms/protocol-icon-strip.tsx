import {
  RiBookReadLine,
  RiCoinLine,
  RiFlashlightFill,
  RiMoneyDollarCircleFill,
  RiPieChartFill,
  RiSparkling2Fill,
} from '@remixicon/react';
import { cn } from '@suzi/design-system';
import type { ComponentType } from 'react';

import type { Protocol } from '@/data/agents';

const toneClasses: Record<Protocol['tone'], string> = {
  pink: 'border-primary-base/20 bg-primary-base/10 text-primary-base',
  blue: 'border-stroke-sub-300 bg-bg-soft-200 text-text-strong-950',
  purple: 'border-stroke-soft-200 bg-bg-weak-50 text-text-strong-950',
  green: 'border-stroke-sub-300 bg-bg-soft-200 text-text-strong-950',
  sky: 'border-stroke-sub-300 bg-bg-soft-200 text-text-strong-950',
  yellow: 'border-stroke-soft-200 bg-bg-weak-50 text-text-strong-950',
  red: 'border-primary-base/20 bg-primary-base/10 text-primary-base',
};

const symbolIconMap: Record<string, ComponentType<{ className?: string }>> = {
  P: RiPieChartFill,
  C: RiBookReadLine,
  $: RiMoneyDollarCircleFill,
  M: RiSparkling2Fill,
  S: RiFlashlightFill,
  J: RiCoinLine,
};

export function ProtocolIconStrip({
  protocols,
  size = 'sm',
  showLabels = false,
  className,
}: {
  protocols: Protocol[];
  size?: 'sm' | 'md';
  showLabels?: boolean;
  className?: string;
}) {
  const dotSize = size === 'md' ? 'size-9' : 'size-8';
  const iconSize = size === 'md' ? 'size-4' : 'size-4';

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      <div className="flex items-center -space-x-1">
        {protocols.map((protocol) => {
          const Icon = symbolIconMap[protocol.symbol];
          return (
            <div
              key={protocol.name}
              title={protocol.name}
              className={cn(
                'flex items-center justify-center rounded-full border shadow-xs',
                dotSize,
                toneClasses[protocol.tone],
              )}
            >
              {Icon ? (
                <Icon className={iconSize} />
              ) : (
                <span className={cn('font-mono font-semibold', size === 'md' ? 'text-sm' : 'text-[11px]')}>
                  {protocol.symbol}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {showLabels ? (
        <div className="text-xs text-text-sub-600">{protocols.map((p) => p.name).join(' · ')}</div>
      ) : null}
    </div>
  );
}
