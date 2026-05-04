'use client';

import { LeverRow } from '@/components/atoms/lever-row';
import { getAgent } from '@/data/agents';

export function LeversPanel({ slug }: { slug: string }) {
  const agent = getAgent(slug);
  if (!agent) return null;

  const visible = agent.levers.filter((l) => l.prominence !== 'advanced');
  const advanced = agent.levers.filter((l) => l.prominence === 'advanced');

  return (
    <>
      <div className="flex flex-col gap-3">
        {visible.map((lever) => (
          <LeverRow key={lever.name} lever={lever} />
        ))}
      </div>
      {advanced.length > 0 ? (
        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-stroke-soft-200/40 bg-bg-soft-200/15 px-3 py-2.5 text-[12px] uppercase tracking-wider text-text-soft-400 transition-colors hover:text-text-sub-600 [&::-webkit-details-marker]:hidden">
            <span>Advanced settings</span>
            <span className="font-mono text-[11px] normal-case tracking-normal text-text-soft-400 group-open:hidden">
              {advanced.length} hidden
            </span>
            <span className="hidden font-mono text-[11px] normal-case tracking-normal text-text-soft-400 group-open:inline">
              hide
            </span>
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            {advanced.map((lever) => (
              <LeverRow key={lever.name} lever={lever} />
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}
