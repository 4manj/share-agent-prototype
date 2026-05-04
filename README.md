# Share Agent — Prototype

Throwaway design prototype for the **share-agent** V1 UX. Lives outside `suzi-fe/` deliberately — this is for design exploration, not production code.

## What this is

Clickable Next.js app that renders the share-agent flow with mock data, using the real `@suzi/design-system` components from `suzi-fe`. Goal: validate the UX before building it for real.

## Run

```bash
nvm use 22       # Next 15 needs Node ≥ 18.18; sibling repo uses 22
pnpm install
pnpm dev         # http://localhost:3100
```

## Surfaces

| Route | What |
|---|---|
| `/` | Landing — pick one of two mock agents |
| `/share/[slug]` | Public share page (the main thing being tested) |
| `/share/[slug]?unauth=1` | Same page in the pre-login state |
| `/chat-mock` | Sharer-side chat artifact preview |
| `/chat-mock/import/[slug]` | Static post-Import handoff stub |

## Faithful to suzi-fe

- `@suzi/design-system` linked via `file:../suzi-fe/packages/design-system`
- `@suzi/config/tailwind/base.css` linked via `file:../suzi-fe/packages/config`
- Same fonts (Geist Sans / Mono, Instrument Serif)
- Same theme tokens (Pink brand, Dark mode primary, neutral=gray)

## What's mock

Two hand-written agents in `src/data/agents.ts` — Polymarket BTC Bot, Stealth Sell DLMM. Lever lists + setup/example/commands prose are placeholders inspired by the Telegram-shareable screenshot.
