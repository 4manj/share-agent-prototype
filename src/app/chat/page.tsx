import Link from 'next/link';

import { ShareArtifactCard } from '@/components/sections/share-artifact-card';
import { AGENTS } from '@/data/agents';

export default function ChatArtifactPage() {
  const agents = Object.values(AGENTS);

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 py-12 md:px-10">
      <header className="mb-8">
        <Link
          href="/"
          className="text-xs font-mono uppercase tracking-wider text-text-soft-400 hover:text-text-sub-600"
        >
          ← back to picker
        </Link>
        <h1 className="mt-3 font-[var(--font-instrument-serif)] text-3xl font-normal leading-tight tracking-tight text-text-strong-950 md:text-4xl">
          Sharer chat
        </h1>
        <p className="mt-3 text-xs font-mono text-text-soft-400">
          The card Suzi renders in the sharer&rsquo;s chat after they request a share — copy / X / Telegram
          actions instead of Import.
        </p>
      </header>

      <div className="space-y-8">
        {agents.map((agent) => (
          <div key={agent.slug} className="space-y-3">
            <div className="text-sm leading-relaxed text-text-sub-600">
              Your <span className="font-medium text-text-strong-950">{agent.name}</span> is now shareable.
              Send the link below — recipients land on a page that explains what the agent does and how money
              flows through it.
            </div>
            <ShareArtifactCard agent={agent} />
          </div>
        ))}
      </div>
    </div>
  );
}
