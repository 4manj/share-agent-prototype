# Pitfalls

Use this when a fixture looks right in data but renders strangely. Line numbers reflect the current code at the time this skill was split.

## JSON-Serializable Fixtures

`src/data/agents.ts` is read by server components. Do not put functions on agent fixtures. Lever preview functions live in `src/data/lever-previews.ts`.

## Category Inference Is Linear

`MoneyFlowDiagram` flattens steps as `[capitalIn, ...path, pnlRealization, capitalOut]` at `src/components/sections/money-flow-diagram.tsx:188`.

`categoryFor(index, total, icon)` assigns:

- index `0` -> entry
- last index -> exit
- middle `icon === 'coin'` -> profit
- everything else -> transit

See `src/components/sections/money-flow-diagram.tsx:116`. Branching or a misplaced `coin` breaks semantic category assignment.

## The Profit Connector Is Hard-Coded

The connector layer accents `i === 2`, with the comment "connector arriving INTO PROFIT" at `src/components/sections/money-flow-diagram.tsx:625`. This assumes the shipped five-node shape. If the number of `path[]` steps changes, connector accenting can point to the wrong segment.

## Metrics Render Only On Profit Nodes

Node metrics are only rendered for `category === 'profit'` at `src/components/sections/money-flow-diagram.tsx:850`. Put critical entry/exit values in `prose` pills, not only in `metric`.

## Detail Tooltips Are Absolute Below Cards

`step.detail` renders in an absolute block below the node at `src/components/sections/money-flow-diagram.tsx:868`. Keep `detail` to 1-3 sentences. Multi-paragraph copy can overlap siblings or fall outside the visible canvas.

## Service Tone Is Currently Ignored

`ServiceLogo` accepts `tone` but calls `void tone` at `src/components/sections/money-flow-diagram.tsx:928`. `service.name` matters for the header; `service.tone` is mostly future-proofing.

## First Pill Auto-Accents

`ProseRenderer` auto-promotes the first pill for every non-transit node at `src/components/sections/money-flow-diagram.tsx:946`. Set `accent: true` only when a later pill should be the climax. In branching, multiple nodes may compete for "the" emphasized value.

## Modified Detection Is Strict Equality

`LeverRow` uses `value !== lever.defaultValue` at `src/components/atoms/lever-row.tsx:13`. A text default such as `'all'` and user input `'All'` will count as modified. Keep defaults canonical and preview functions tolerant.

## Control Routing Is Purely Data-Driven

`LeverRow` routes `range` -> `LeverStepper`, `enum` -> `LeverSegmented`, text with `suggestions` -> `LeverComboBox`, text without suggestions -> plain input at `src/components/atoms/lever-row.tsx:91`. Do not try to force a different control without changing the lever shape.

## Segmented Control Diverges From Visual Rules

`LeverSegmented` uses selected background, inset shadow, and focus ring at `src/components/atoms/lever-segmented.tsx:19`. Do not cite it as the desired single-axis state pattern.

## Primary Protocol Is Positional

`SharePageHero` uses `const primaryProtocol = agent.protocols[0]` at `src/components/sections/share-page-hero.tsx:63`. Reorder `protocols[]` if the hero badge feels wrong.

## Share Modal Padding Is `px-6 pb-6`

The share route scroll container is `px-6 pb-6` at `src/app/share/[slug]/page.tsx:43`. Older notes that mention `pl-6 pr-[60px] pb-6` are stale.
