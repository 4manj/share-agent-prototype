import { Card, cn } from '@suzi/design-system';

import { ProtocolIconStrip } from '@/components/atoms/protocol-icon-strip';
import { ShareActionGroup } from '@/components/atoms/share-action-group';
import type { SharedAgent } from '@/data/agents';

// Inline layout: identity is the only structural region; protocols sit
// directly under the tagline; the action row is a sibling, no divider.
export function ShareArtifactCard({ agent, className }: { agent: SharedAgent; className?: string }) {
  return (
    <Card
      variant="default"
      className={cn(
        'w-full max-w-[640px] overflow-hidden rounded-2xl border-stroke-soft-200/40 bg-bg-weak-25 p-5',
        className,
      )}
    >
      {/* Identity row — avatar + (title with version inline) + tagline. */}
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md border border-primary-base/30 bg-primary-base/15">
          <span className="font-[var(--font-instrument-serif)] text-2xl font-normal leading-none text-text-strong-950">
            {agent.name.charAt(0)}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate font-[var(--font-instrument-serif)] text-lg font-normal leading-tight tracking-tight text-text-strong-950">
              {agent.name}
            </h3>
            <span className="shrink-0 font-mono text-xs tabular-nums text-text-soft-400">
              v{agent.version}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-text-sub-600">{agent.tagline}</p>
        </div>
      </div>

      {/* Protocols sit directly below the identity block, indented past the
       * avatar so they read as a continuation of the agent column. */}
      <div className="mt-3 pl-15">
        <ProtocolIconStrip protocols={agent.protocols} size="sm" showLabels />
      </div>

      {/* Actions — link-as-copy on the left, X / Telegram ghosts on the
       * right. ShareActionGroup owns the full-row split. */}
      <div className="mt-4">
        <ShareActionGroup agentName={agent.name} slug={agent.slug} />
      </div>
    </Card>
  );
}
