# CLAUDE.md — share_agent prototype

This is a **throwaway Next.js 15 prototype** for the share-agent UX flow on Suzi, intended for handoff to the engineering team. Dev server runs on **http://localhost:3100** (`pnpm dev`). Requires Node ≥ 18.18 (use `nvm use 22`).

The repo is **fully self-contained** — `@suzi/design-system` and `@suzi/config` are vendored under `vendor/` and wired via `file:` refs, so cloning this repo and running `pnpm install` works without needing the parent `suzi-fe` monorepo on disk.

## Quick commands

```bash
nvm use 22       # required: Next.js 15 needs Node 18.18+ (use Node 22)
pnpm install
pnpm dev         # next dev --turbopack -p 3100
pnpm type-check  # tsc --noEmit (skips vendor/, only checks src/)
pnpm build
```

## Repo layout

```
share_agent/
├── src/                      # the prototype itself
│   ├── app/                  # Next.js App Router routes
│   ├── components/           # atoms + sections
│   ├── data/                 # agent fixtures + lever-preview lookups
│   └── lib/                  # share-intent URL builders
├── vendor/                   # vendored copies of @suzi packages — DO NOT modify
│   ├── design-system/        # @suzi/design-system snapshot (Card, Button, Avatar, cn, tokens)
│   └── config/               # @suzi/config snapshot (Tailwind base, ESLint preset)
├── package.json              # @suzi/* deps point to ./vendor/* via file:
└── tsconfig.json             # excludes vendor/ from type-check (each package has its own tsconfig)
```

`vendor/` is committed to git so a fresh clone resolves all `file:` refs without external setup. Don't edit files inside `vendor/` for prototype tweaks — those are upstream-owned snapshots; if you need a different design-system version, replace the snapshots with a fresh copy from `suzi-fe/packages/`.

## Routes

- `/share/[slug]` — the agent share modal (the only meaningful route). Slugs come from `src/data/agents.ts`.
- Two seed agents in fixtures: `polymarket-btc-bot`, `stealth-sell-dlmm`.

## Page structure

`src/app/share/[slug]/page.tsx` renders a fixed-position modal:

```
<modal wrapper rounded-2xl>
  <Link Close>           # absolute right-4 top-4, rounded-md
  <main pl-6 pr-[60px] pb-6 overflow-y-auto>
    <SharePageHero />
    <section pt-8>
      <grid items-stretch lg:grid-cols-[1fr_35%] lg:gap-0>
        <left col lg:pr-6>     # Money flow column
          <h2>Money flow</h2>
          <div flex-1 min-h-[320px] lg:min-h-[480px]>
            <MoneyFlowDiagram />
        <right col lg:border-l lg:border-stroke-soft-200/40 lg:pl-6>
          <h2>Agent configuration</h2>
          <LeversPanel slug={slug} />
    <ScrollGuard rootMarginPx={110} />
  </main>
  <SharePageCtaBar />    # sticky bottom
</modal>
```

The right padding on `<main>` is intentionally larger than left (60px vs 24px) so absolute-positioned content (close button) doesn't collide with content.

## Key conventions established

### Lever system (config panel)

`src/data/agents.ts` defines a **discriminated union** for levers:

```ts
type Lever = RangeLever | EnumLever | TextLever;
// RangeLever: { kind: 'range', min, max, step, unit?, defaultValue: number, ... }
// EnumLever:  { kind: 'enum', options, defaultValue: string, recommendedValue?, ... }
// TextLever:  { kind: 'text', defaultValue: string, placeholder?, ... }
// All levers also have: name (code identifier), label (human), description, prominence?
```

**Prominence** drives layout:
- `'primary' | 'standard'` — rendered in the top group
- `'advanced'` — collapsed inside an `<details>` "Advanced settings" disclosure

`LeversPanel` (`src/components/sections/levers-panel.tsx`) is a **client component** that takes `slug: string`, calls `getAgent(slug)`, and renders the levers as separate stacked cards (`flex flex-col gap-3`). Each `<LeverRow>` carries its own border/bg.

> **RSC gotcha**: pass `slug` to `LeversPanel`, not the full `agent`. Functions on lever objects (preview generators, validators) cannot cross the server→client boundary. `LEVER_PREVIEWS` lives in a separate file (`src/data/lever-previews.ts`) and is looked up by lever name at render time, so `agents.ts` stays JSON-serializable for the hero/money-flow components that DO take `agent` as a prop.

### Control-by-kind dispatch

`<LeverRow>` picks the right control based on `lever.kind`:
- `'range'` → `<LeverStepper>` (`[−] [value box] [+]` in one bordered shell)
- `'enum'`  → `<LeverSegmented>` (pill segmented control)
- `'text'`  → inline `<LeverTextInput>` defined locally in `lever-row.tsx`

Sliders were removed in favor of steppers — short bounded ranges feel better as click-tactile controls than as drag affordances. The stepper:
- Width is **fixed to the longest possible value** via inline `style={{ width: ${valueChars + 0.5}ch }}` so the value never reflows as the user steps through.
- `gap-0` between value and unit when unit is `%`, `gap-1` for letter units (e.g. `USD`).
- Supports keyboard: ArrowUp/Down ± step, Shift+Arrow ± 10×step, Escape reverts, Enter blurs.
- `onBlur` clamps to `[min, max]` and snaps to the step grid.

### Modified-state language

When a lever differs from its default:
1. The control gets a **subtle accent border** (and slightly stronger bg). No big pink ring.
2. A **clickable "reset to default X"** link appears in the row footer next to the live preview line.
   - Color: `text-primary-base/70` → `text-primary-base` on hover.
   - Layout reserves the space with `opacity-0` → `group-hover:opacity-100` / `group-focus-within:opacity-100`. Toggling visibility never shifts content.
3. The `default X` formatter handles `%` (no space) vs letter units (with space).

There is **no separate refresh-icon button** anywhere — the link IS the affordance. Old patterns (1px row-edge accent bar, top-right reset link, inline circular reset icon) were all replaced by this single language.

### Stroke / divider tokens

All separator-style strokes are unified at **`border-stroke-soft-200/40`** (or `bg-stroke-soft-200/40` for thin pixel separators). This includes:
- The hero's bottom border
- The CTA bar's top border
- The vertical column divider between Money flow / Agent configuration
- The trust strip's vertical pill dividers
- The lever card borders + the advanced disclosure summary card
- All `divide-y` declarations
- The little vertical pixel separators inside the diagram control cluster and CTA byline

Card-outline borders that aren't separators (the canvas viewport frame, diagram-node card outlines, floating control pill, fullscreen overlay) are left alone — they define structure rather than separating things.

### Focus rings clipped

Every rounded shell that contains interactive children (the stepper shell, the segmented shell, the text input shell, the levers-panel outer card pre-card-split, the advanced disclosure) has `overflow-hidden` so child focus rings (Tailwind `ring-*` is implemented as box-shadow) cannot escape past the rounded corner.

## File map (relevant atoms / sections)

| File | Role |
|---|---|
| `src/app/share/[slug]/page.tsx` | The share modal page; sets up grid, padding, close button |
| `src/data/agents.ts` | Lever type union + agent fixtures (must stay JSON-serializable) |
| `src/data/lever-previews.ts` | `Record<leverName, (value) => string>` — preview-line generators |
| `src/components/sections/levers-panel.tsx` | Client wrapper; groups visible vs advanced; renders separate cards |
| `src/components/atoms/lever-row.tsx` | Per-lever card; routes to control by kind; renders preview + reset link |
| `src/components/atoms/lever-stepper.tsx` | `[−] value [+]` for `kind: 'range'` |
| `src/components/atoms/lever-segmented.tsx` | Segmented pill for `kind: 'enum'` |
| `src/components/sections/money-flow-diagram.tsx` | Pan/zoom canvas (FigJam-style); fits on mount; supports fullscreen portal |
| `src/components/sections/share-page-hero.tsx` | Title block with sticky compact-mode bar + trust strip |
| `src/components/sections/share-page-cta-bar.tsx` | Sticky bottom bar with "Import agent" CTA |
| `src/components/atoms/scroll-guard.tsx` | Pads main's scrollable content so the sticky compact-mode trigger is reachable |

`src/components/sections/levers-section.tsx` exists but is **orphaned** — `page.tsx` uses `LeversPanel` directly. Keep them visually consistent if you change one.

## Money-flow canvas constraints

| Mode | Class | Effective height |
|---|---|---|
| Inline | `h-full min-h-[320px] lg:min-h-[480px] rounded-3xl` | fills wrapper, 320px floor on mobile, 480px floor on `lg+` |
| Expanded (fullscreen portal) | `h-full rounded-2xl` | fills viewport minus `p-3 md:p-4` |

- `MIN_SCALE = 0.3`, `MAX_SCALE = 1.5`
- `FIT_PADDING = 24` (px around content when fit)
- `PAN_EDGE_PADDING = 24` (px past content edge user can pan)
- Each step node: `w-44` mobile, `md:w-52` desktop (no fixed height)
- Connector arrow: `w-12` mobile, `md:w-16` desktop, `h-10`
- Total content width at scale 1, 5 nodes + 4 connectors: ~1072px mobile, ~1296px desktop. `fit()` scales down on mount.
- The grid uses `items-stretch` so the diagram column matches the levers column's height — the canvas grows to fill it.

## Throwaway, but treat with care

This is a UX prototype, not production code, so:
- It's fine to add new fixture agents to `src/data/agents.ts` for design exploration.
- Functions in fixture data **break SSR** — use the keyed lookup pattern (`lever-previews.ts`) for any computed strings.
- Avoid adding new external deps unless truly necessary; the design system + remixicon + sonner cover most needs.
- When changes here are validated, mirror them into the production frontend (`suzi-fe/`) — that codebase is the real target.

## Handoff guide for engineering

When this prototype gets translated into the production app (`suzi-fe`):

1. **Component imports** — `from '@suzi/design-system'` already resolves to the same package the production app uses (just the vendored copy). Imports do not need to change.
2. **Routing** — `src/app/share/[slug]/page.tsx` is the modal layout. In production, move it under `apps/web/src/app/[locale]/(public)/share/[slug]/` (or `(authenticated)/` if shared agents require auth) so it picks up the locale provider and AuthGuard wrapping.
3. **Fixtures → real data** — `src/data/agents.ts` is the JSON-serializable fixture set. Replace `getAgent(slug)` with the production agent fetcher (likely a `useApiQuery` against the `/agents/:slug` endpoint, or a server-side fetch in the page component).
4. **Lever previews** — `src/data/lever-previews.ts` is keyed by lever `name`. Move the lookup table into `packages/agents` alongside the lever schema; keep the keyed-lookup pattern so the schema stays JSON-serializable across the RSC boundary.
5. **Share intents** — `src/lib/share-intents.ts` builds X/Telegram URLs. Production should swap `buildShareUrl` to use the canonical share-token URL (see `figma/shareagent.md`) instead of `/share/${slug}`.
6. **Money-flow canvas** — `src/components/sections/money-flow-diagram.tsx` is self-contained (no external state, only reads from the `agent` prop). It should drop in unchanged once `agent.moneyFlow` is shaped the same way in production.
7. **Sticky compact-mode bar** — interaction details (asymmetric hysteresis at 110/120px, flow compensator div, `overflow-anchor: none`) aren't obvious from code; preserve `share-page-hero.tsx` end-to-end rather than rewriting from spec.
