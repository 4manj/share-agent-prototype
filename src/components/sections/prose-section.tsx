import { cn } from '@suzi/design-system';

import type { SharedAgent } from '@/data/agents';

export function ProseSection({ agent, className }: { agent: SharedAgent; className?: string }) {
  return (
    <section className={cn('max-w-5xl mx-auto px-6 md:px-10 py-14 border-t border-stroke-soft-200/40', className)}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-stroke-soft-200 bg-bg-weak-50 p-5 md:p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-text-soft-400">How to set up</h3>
          <ol className="mt-4 space-y-3">
            {agent.setup.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-text-strong-950 leading-relaxed">
                <span className="shrink-0 mt-0.5 inline-flex items-center justify-center size-5 rounded-full bg-bg-soft-200 text-[11px] font-mono text-text-sub-600">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl border border-stroke-soft-200 bg-bg-weak-50 p-5 md:p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-text-soft-400">Example</h3>
          <blockquote className="mt-4 border-l-2 border-primary-base/40 pl-3 text-sm italic leading-relaxed text-text-strong-950">
            {agent.example}
          </blockquote>
          <p className="mt-4 text-xs text-text-soft-400 leading-relaxed">{agent.footnote}</p>
        </div>

        <div className="rounded-3xl border border-stroke-soft-200 bg-bg-weak-50 p-5 md:p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-text-soft-400">Commands</h3>
          <ul className="mt-4 space-y-3">
            {agent.commands.map((cmd) => (
              <li key={cmd.name} className="flex items-baseline gap-3">
                <code className="shrink-0 rounded-md bg-primary-base/10 px-2 py-1 font-mono text-xs text-primary-base">
                  {cmd.name}
                </code>
                <span className="text-sm text-text-sub-600 leading-relaxed">{cmd.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
