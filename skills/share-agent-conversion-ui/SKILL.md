---
name: ShareAgentConversionUI
description: Convert any Suzi agent into the share-agent prototype format: JSON-safe fixture data, money-flow nodes, lever controls, share artifact card, and /share/[slug] page.
when_to_use: Use when adding, converting, reviewing, or debugging a share-agent fixture, money-flow diagram, lever set, protocol ordering, or share-page UI mapping.
keywords:
  - share-agent
  - SharedAgent
  - money flow
  - capital in
  - edge
  - capital out
  - levers
  - protocols
  - share page
---

# ShareAgentConversionUI

This skill teaches contributors how to convert a real agent into the shipped `share_agent` Next.js share-page format. It is intentionally split into small files: load only the router, `data-shape.md`, and the one methodology/scenario/example file needed for the task.

## When To Use

Trigger this skill for work involving:

- Adding a new agent fixture to `src/data/agents.ts`
- Choosing money-flow tags: Capital in / Edge / Capital out
- Decomposing a strategy into `path[]` steps
- Picking lever controls or writing `LEVER_PREVIEWS`
- Ordering `protocols[]`
- Handling single-protocol, two-protocol, or branched flows
- Reviewing visual conventions, pitfalls, or source file ownership

## Routing Table

| Task | Load first | Then load |
|---|---|---|
| Add a routine new agent | [data-shape.md](data-shape.md) | [methodology/identify-tags.md](methodology/identify-tags.md), [methodology/decompose-flow.md](methodology/decompose-flow.md), [methodology/map-to-ui.md](methodology/map-to-ui.md), [methodology/levers.md](methodology/levers.md), [methodology/copy.md](methodology/copy.md) |
| Single venue / simple strategy | [data-shape.md](data-shape.md) | [scenarios/single-protocol.md](scenarios/single-protocol.md) |
| Two venue linear chain | [data-shape.md](data-shape.md) | [scenarios/two-protocol.md](scenarios/two-protocol.md) |
| Protocol ordering or hero badge | [data-shape.md](data-shape.md) | [scenarios/prioritize-protocols.md](scenarios/prioritize-protocols.md) |
| Decision branch / parallel / multi-output | [data-shape.md](data-shape.md) | [scenarios/branched-flow.md](scenarios/branched-flow.md) |
| Pick lever controls | [data-shape.md](data-shape.md) | [methodology/levers.md](methodology/levers.md) |
| Write labels, descriptions, prose | [data-shape.md](data-shape.md) | [methodology/copy.md](methodology/copy.md) |
| Need shipped fixture inspiration | [data-shape.md](data-shape.md) | [examples/polymarket-btc-bot.md](examples/polymarket-btc-bot.md) or [examples/stealth-sell-dlmm.md](examples/stealth-sell-dlmm.md) |
| Multi-protocol liquidation/swap example | [data-shape.md](data-shape.md) | [examples/marginfi-liquidator.md](examples/marginfi-liquidator.md) |
| Find code ownership | [reference/file-map.md](reference/file-map.md) | Optional: [reference/pitfalls.md](reference/pitfalls.md) |
| Visual polish / state language | [reference/visual-conventions.md](reference/visual-conventions.md) | Optional: [reference/pitfalls.md](reference/pitfalls.md) |

## 5-Step Quick Start

1. Load [data-shape.md](data-shape.md) and confirm the fixture can be JSON-serializable.
2. Identify `Capital in`, `Edge`, and `Capital out` with [methodology/identify-tags.md](methodology/identify-tags.md).
3. Decompose `path[]` with [methodology/decompose-flow.md](methodology/decompose-flow.md), or pick a scenario from `scenarios/`.
4. Map each step into UI fields with [methodology/map-to-ui.md](methodology/map-to-ui.md).
5. Pick levers with [methodology/levers.md](methodology/levers.md), write copy with [methodology/copy.md](methodology/copy.md), then sanity-check pitfalls in [reference/pitfalls.md](reference/pitfalls.md) only if needed.

## Scenario Shortcuts

- One venue plus wallet: [scenarios/single-protocol.md](scenarios/single-protocol.md)
- Venue A then venue B: [scenarios/two-protocol.md](scenarios/two-protocol.md)
- Which protocol should lead: [scenarios/prioritize-protocols.md](scenarios/prioritize-protocols.md)
- Branching or graph migration: [scenarios/branched-flow.md](scenarios/branched-flow.md)

## Examples

- Shipped Polymarket fixture: [examples/polymarket-btc-bot.md](examples/polymarket-btc-bot.md)
- Shipped Meteora DLMM fixture: [examples/stealth-sell-dlmm.md](examples/stealth-sell-dlmm.md)
- Dogfood multi-protocol fixture: [examples/marginfi-liquidator.md](examples/marginfi-liquidator.md)

## References

- Code file ownership: [reference/file-map.md](reference/file-map.md)
- Visual tokens and state language: [reference/visual-conventions.md](reference/visual-conventions.md)
- Verified pitfalls: [reference/pitfalls.md](reference/pitfalls.md)

Do not duplicate sub-file content here. If a task needs specifics, load the relevant small file.
