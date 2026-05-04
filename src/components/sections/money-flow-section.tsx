import { cn } from '@suzi/design-system';

import { MoneyFlowDiagram } from '@/components/sections/money-flow-diagram';
import type { SharedAgent } from '@/data/agents';

export function MoneyFlowSection({ agent, className }: { agent: SharedAgent; className?: string }) {
  return (
    <section className={cn('py-10', className)}>
      <div className="mx-auto mb-6 max-w-5xl px-6 md:px-10">
        <div className="max-w-2xl">
          <div className="text-xs font-mono uppercase tracking-wider text-text-soft-400">How it works</div>
          <h2 className="mt-2 text-2xl font-medium tracking-tight text-text-strong-950 md:text-3xl">Money flow</h2>
          <p className="mt-2 text-sm text-text-sub-600 leading-relaxed">
            The full path: where capital enters, what the bot does, how value comes out.
          </p>
        </div>
      </div>
      <div className="px-4 md:px-8">
        <MoneyFlowDiagram agent={agent} />
      </div>
    </section>
  );
}
