import { Card } from '@suzi/design-system';
import Link from 'next/link';

import { AgentIdentity } from '@/components/atoms/agent-identity';
import { AGENTS } from '@/data/agents';

// Cheap recency check — fixtures use human-readable strings like
// "2 hours ago" / "5 days ago" / "ran 12m ago". Anything within a day gets
// a freshness dot on the listing row.
function isFresh(updatedAt: string): boolean {
  return /\b(now|second|minute|m ago|hour|h ago)\b/i.test(updatedAt);
}

export default function HomePage() {
  const agents = Object.values(AGENTS);

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 py-16 md:px-10">
      <header className="mb-8">
        <div className="text-xs font-mono uppercase tracking-wider text-text-soft-400">
          share-agent prototype
        </div>
        <h1 className="mt-2 font-[var(--font-instrument-serif)] text-3xl font-normal leading-tight tracking-tight text-text-strong-950 md:text-4xl">
          Pick a flow to test
        </h1>
        <p className="mt-3 text-xs font-mono text-text-soft-400">
          {agents.length} fixtures · /share/[slug] · sharer chat at{' '}
          <Link href="/chat" className="text-primary-base underline-offset-4 hover:underline">
            /chat
          </Link>
        </p>
      </header>

      <div className="flex flex-col gap-2">
        {agents.map((agent) => (
          <Card
            key={agent.slug}
            variant="default"
            className="border-stroke-soft-200/40 bg-bg-weak-50/60 p-4 transition-colors duration-150 ease-out hover:bg-bg-soft-200/60"
          >
            <Link href={`/share/${agent.slug}`} className="group block">
              <AgentIdentity
                name={agent.name}
                tagline={agent.tagline}
                size="md"
                avatarSize="lg"
                serif
              />
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 pl-11 text-[12px] font-mono text-text-soft-400">
                <code className="text-text-sub-600 group-hover:text-primary-base">
                  /share/{agent.slug}
                </code>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  v{agent.version}
                  {isFresh(agent.updatedAt) ? (
                    <span
                      title="Updated within the past day"
                      aria-label="Updated within the past day"
                      className="size-1.5 rounded-full bg-success-base"
                    />
                  ) : null}
                  <span className="text-text-soft-400/70">· {agent.updatedAt}</span>
                </span>
              </div>
            </Link>
            <div className="mt-2 flex items-center gap-2 pl-11 text-[11px] font-mono text-text-soft-400">
              <span className="text-text-soft-400/70">variants</span>
              <Link
                href={`/share/${agent.slug}`}
                className="rounded-sm hover:text-text-sub-600"
              >
                default
              </Link>
              <span aria-hidden className="text-text-soft-400/40">·</span>
              <Link
                href={`/share/${agent.slug}?unauth=1`}
                className="rounded-sm hover:text-text-sub-600"
              >
                unauth
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
