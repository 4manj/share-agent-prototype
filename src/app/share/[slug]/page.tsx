import { RiCloseLine } from '@remixicon/react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ScrollGuard } from '@/components/atoms/scroll-guard';
import { LeversPanel } from '@/components/sections/levers-panel';
import { MoneyFlowDiagram } from '@/components/sections/money-flow-diagram';
import { SharePageCtaBar } from '@/components/sections/share-page-cta-bar';
import { SharePageHero } from '@/components/sections/share-page-hero';
import { AGENT_SLUGS, getAgent } from '@/data/agents';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return AGENT_SLUGS.map((slug) => ({ slug }));
}

export default async function SharePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ unauth?: string }>;
}) {
  const { slug } = await params;
  const { unauth } = await searchParams;

  const agent = getAgent(slug);
  if (!agent) notFound();

  const isUnauth = unauth === '1';

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/85 p-3 backdrop-blur-md md:p-4">
      <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-stroke-soft-200 bg-[#0d0d0e] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)]">
        <Link
          href="/chat"
          aria-label="Close"
          className="absolute right-4 top-4 z-30 inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-stroke-soft-200 bg-[#1a1a1c]/90 text-text-sub-600 outline-none backdrop-blur-md transition-colors hover:border-stroke-sub-300 hover:text-text-strong-950 focus-visible:ring-2 focus-visible:ring-primary-base/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0e]"
        >
          <RiCloseLine className="size-4" />
        </Link>
        <main className="flex-1 overflow-y-auto px-6 pb-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <SharePageHero agent={agent} />
          <section className="pt-8">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1fr_35%] lg:gap-0">
              <div className="flex flex-col lg:pr-6">
                <div className="mb-6 max-w-2xl">
                  <h2 className="text-lg font-semibold tracking-tight text-text-strong-950">
                    Money flow
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-sub-600">
                    The full path: where capital enters, what the bot does, how value comes out.
                  </p>
                </div>
                <div className="flex-1 min-h-[320px] lg:min-h-[480px]">
                  <MoneyFlowDiagram agent={agent} />
                </div>
              </div>
              <div className="lg:border-l lg:border-stroke-soft-200/40 lg:pl-6">
                <div className="mb-5 max-w-md">
                  <h2 className="text-lg font-semibold tracking-tight text-text-strong-950">
                    Agent configuration
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-sub-600">
                    Tweak before you import. Defaults are sensible starting points.
                  </p>
                </div>
                <LeversPanel slug={agent.slug} />
              </div>
            </div>
          </section>
          {/* Adds the minimum scroll room needed for the compact transition
              to reach its trigger and keep the hero fully hidden. Renders 0
              height when the page's natural content is already tall enough.
              rootMarginPx must match SharePageHero's ENTER_AT — the
              sentinel-viewport-Y at which compact first fires. */}
          <ScrollGuard rootMarginPx={110} />
        </main>
        <SharePageCtaBar agent={agent} unauth={isUnauth} />
      </div>
    </div>
  );
}
