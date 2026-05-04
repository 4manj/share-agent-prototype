# File Map

Use this as the source-of-truth lookup when you need to know where a conversion concern lives.

## Data

| Concern | File |
| --- | --- |
| `SharedAgent`, `MoneyFlowStep`, `Protocol`, `ProseToken`, `Lever` types | `src/data/agents.ts` |
| Shipped fixtures | `src/data/agents.ts` |
| Lever preview copy keyed by `lever.name` | `src/data/lever-previews.ts` |

## Atoms

| Concern | File |
| --- | --- |
| Lever wrapper, modified-state detection, reset link, preview lookup | `src/components/atoms/lever-row.tsx` |
| Numeric range controls | `src/components/atoms/lever-stepper.tsx` |
| Enum segmented controls | `src/components/atoms/lever-segmented.tsx` |
| Text suggestions / autocomplete | `src/components/atoms/lever-combobox.tsx` |

## Sections

| Concern | File |
| --- | --- |
| Money-flow canvas, category heuristic, connectors, drag/pan/zoom, node rendering | `src/components/sections/money-flow-diagram.tsx` |
| Lever grouping by `prominence` | `src/components/sections/levers-panel.tsx` |
| Chat artifact card | `src/components/sections/share-artifact-card.tsx` |
| Hero, primary protocol badge, sticky hero state | `src/components/sections/share-page-hero.tsx` |

## App Routes

| Surface | File |
| --- | --- |
| `/` listing/discovery page | `src/app/page.tsx` |
| `/chat` chat surface with share artifact | `src/app/chat/page.tsx` |
| `/share/[slug]` modal share route | `src/app/share/[slug]/page.tsx` |

## What To Edit For A New Agent

Usually edit only:

1. `src/data/agents.ts` for the fixture.
2. `src/data/lever-previews.ts` for optional preview lines.

Touch components only when the new agent requires a behavior the current schema cannot express, such as graph branches or a new lever control family.
