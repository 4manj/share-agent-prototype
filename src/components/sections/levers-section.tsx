import { cn } from '@suzi/design-system';

import { LeverRow } from '@/components/atoms/lever-row';
import type { SharedAgent } from '@/data/agents';

export function LeversSection({ agent, className }: { agent: SharedAgent; className?: string }) {
  return (
    <section className={cn('mx-auto max-w-5xl px-6 pt-6 pb-14 md:px-10', className)}>
      <div className="mb-6 max-w-2xl">
        <h2 className="text-2xl font-medium tracking-tight text-text-strong-950 md:text-3xl">Agent configuration</h2>
        <p className="mt-2 text-sm text-text-sub-600 leading-relaxed">
          Tweak before you import. Defaults are sensible starting points; your edits are previewed here only.
        </p>
      </div>
      <div className="divide-y divide-stroke-soft-200/40 rounded-lg border border-stroke-soft-200/40 bg-bg-soft-200/15">
        {agent.levers.map((lever) => (
          <LeverRow key={lever.name} lever={lever} />
        ))}
      </div>
    </section>
  );
}
