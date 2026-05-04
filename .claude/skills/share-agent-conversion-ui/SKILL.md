---
name: ShareAgentConversionUI
description: Convert any Suzi agent into the shipped share-agent Next.js prototype format: fixture data, money-flow canvas, lever controls, share artifact card, and share-page modal.
when_to_use: Use when adding, converting, or reviewing an agent fixture for the share_agent Next.js prototype, especially changes touching src/data/agents.ts, lever controls, money-flow diagrams, /chat share artifacts, or /share/[slug] pages.
keywords:
  - share-agent
  - agent conversion
  - money flow
  - levers
  - share page
  - artifact card
  - Suzi
  - Next.js
---

# ShareAgentConversionUI

This skill is the source of truth for converting any new agent into the shipped share-page format in the `share_agent` prototype. The conversion is data-first: add a JSON-serializable `SharedAgent` fixture, optionally add lever preview functions keyed by lever name, then let the existing surfaces render `/`, `/chat`, and `/share/[slug]`.

Code is truth. If a product note conflicts with implementation, follow the implementation and document the mismatch before changing code.

## Table Of Contents

- [Architecture And File Map](#architecture-and-file-map)
- [Data Shape](#data-shape)
- [Methodology: Identify The Three Tags](#methodology-identify-the-three-tags)
- [Methodology: Break Down The Money Flow](#methodology-break-down-the-money-flow)
- [Methodology: Map Money Flow To UI](#methodology-map-money-flow-to-ui)
- [Methodology: Identify Key Changeable Values](#methodology-identify-key-changeable-values)
- [Methodology: Pick The Control Type](#methodology-pick-the-control-type)
- [Methodology: Write The Copy](#methodology-write-the-copy)
- [Worked End-To-End Example](#worked-end-to-end-example)
- [Money Flow Decomposition](#money-flow-decomposition)
- [Branched And Non-Linear Flow Support](#branched-and-non-linear-flow-support)
- [Lever Decision Matrix](#lever-decision-matrix)
- [Modified-State Language](#modified-state-language)
- [Protocol And Asset Display](#protocol-and-asset-display)
- [Visual Conventions](#visual-conventions)
- [The Three Surfaces](#the-three-surfaces)
- [Authoring Checklist](#authoring-checklist)
- [Common Pitfalls](#common-pitfalls)
- [Source-Of-Truth Table](#source-of-truth-table)

## Architecture And File Map

All files below are under `share_agent/src/`.

Data:

- `data/agents.ts` defines every shareable agent type and the `AGENTS` fixture registry. Types start at lines 5-86; fixtures start at line 88; `AGENT_SLUGS` and `getAgent` are at lines 387-390.
- `data/lever-previews.ts` keeps live preview functions out of the fixture data. `LEVER_PREVIEWS` is a `Record<string, (value) => string>` keyed by lever `name` at line 7.

Atoms:

- `components/atoms/agent-identity.tsx` renders listing identity rows with the brand-tinted square avatar. `avatarSize="lg"` is used on `/` listing rows.
- `components/atoms/import-cta.tsx` renders the final import/login CTA. In this prototype it links to `/chat?imported={slug}` or `/chat?login=1&imported={slug}`.
- `components/atoms/lever-row.tsx` owns one configurable lever row, modified-state detection, preview text, default reset link, and control routing.
- `components/atoms/lever-stepper.tsx` is the only range-number control. Do not render `<input type="range">`.
- `components/atoms/lever-segmented.tsx` renders enum choices as a radiogroup.
- `components/atoms/lever-combobox.tsx` renders text levers with `suggestions` as a freeform input plus portal dropdown.
- `components/atoms/protocol-icon-strip.tsx` renders protocol dots by `Protocol.symbol`, with Remix icon mappings for known symbols and text fallback.
- `components/atoms/scroll-guard.tsx` adds just enough bottom scroll room for the sticky hero compact transition to become reachable.
- `components/atoms/share-action-group.tsx` renders copy-link, X, and Telegram actions for the chat artifact card.
- `components/atoms/sharer-byline.tsx` renders the bottom CTA bar sharer identity and copyable wallet.
- `components/atoms/trust-strip.tsx` renders Clones, Last run, and Protocols in the hero trust strip.
- `components/atoms/url-chip.tsx` is a generic copyable URL chip. It is not currently used by the three shipped surfaces.
- `components/atoms/version-stamp.tsx` renders `v{version}`, a middle-dot separator, and `{updatedAt}` in the sticky hero.

Sections:

- `components/sections/money-flow-diagram.tsx` renders the canvas: categories, palette, SVG connector layer, fit/pan/zoom, per-node drag offsets, and node cards.
- `components/sections/levers-panel.tsx` loads an agent by `slug`, renders non-advanced levers, and collapses `prominence: 'advanced'` levers under `<details>`.
- `components/sections/share-artifact-card.tsx` renders the `/chat` share card after a sharer requests a share link.
- `components/sections/share-page-hero.tsx` renders the sticky expandable/compact hero, avatar, primary protocol badge, description, and trust strip.
- `components/sections/share-page-cta-bar.tsx` renders the sticky bottom CTA with sharer byline and `ImportCta`.
- `components/sections/levers-section.tsx`, `money-flow-section.tsx`, and `prose-section.tsx` are older standalone section wrappers. The current `/share/[slug]` route uses `LeversPanel`, `MoneyFlowDiagram`, `SharePageHero`, and `SharePageCtaBar` directly.

App routes and lib:

- `app/page.tsx` is the fixture picker. It maps `Object.values(AGENTS)` to listing cards and links to `/share/{slug}` plus `/share/{slug}?unauth=1`.
- `app/chat/page.tsx` shows the sharer-chat artifact surface, mapping all agents to `ShareArtifactCard`.
- `app/share/[slug]/page.tsx` is the share-page modal. It uses `generateStaticParams()` from `AGENT_SLUGS`, `getAgent(slug)`, `SharePageHero`, `MoneyFlowDiagram`, `LeversPanel`, `ScrollGuard`, and `SharePageCtaBar`.
- `app/layout.tsx` and `app/globals.css` provide app shell and global styling. Usually no agent conversion edits are needed.
- `lib/share-intents.ts` builds `/share/{slug}`, X intent, and Telegram intent URLs for `ShareActionGroup`.
- `types/shims.d.ts` is type plumbing. No agent conversion edits are expected.

## Data Shape

All agent fixtures live in `src/data/agents.ts` and must satisfy `SharedAgent`.

Shape excerpt from `src/data/agents.ts` lines 43-61, comments omitted:

```ts
export type ProseToken = string | { kind: 'pill'; value: string; accent?: boolean };

export type MoneyFlowStep = {
  label: string;
  detail: string;
  metric: string;
  icon: 'wallet' | 'split' | 'wave' | 'coin' | 'layers' | 'arrow-down';
  service: {
    name: string;
    tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow';
  };
  prose: ProseToken[];
};

export type Protocol = {
  name: string;
  symbol: string;
  tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow' | 'red';
};
```

The lever union is discriminated by `kind`:

Shape excerpt from `src/data/agents.ts` lines 7-41, comments omitted:

```ts
export type LeverProminence = 'primary' | 'standard' | 'advanced';

type LeverBase = {
  name: string;
  label: string;
  description: string;
  prominence?: LeverProminence;
};

export type RangeLever = LeverBase & {
  kind: 'range';
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
};

export type EnumLever = LeverBase & {
  kind: 'enum';
  defaultValue: string;
  options: { value: string; label: string }[];
  recommendedValue?: string;
};

export type TextLever = LeverBase & {
  kind: 'text';
  defaultValue: string;
  placeholder?: string;
  suggestions?: string[];
};

export type Lever = RangeLever | EnumLever | TextLever;
```

`SharedAgent` fields:

Shape excerpt from `src/data/agents.ts` lines 63-86, comments omitted:

```ts
export type SharedAgent = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sharer: { handle: string; wallet: string; avatarTone: 'pink' | 'blue' | 'purple' | 'green' };
  version: number;
  updatedAt: string;
  clones: number;
  lastSuccessfulRun: string;
  sharerAgentCount: number;
  protocols: Protocol[];
  moneyFlow: {
    capitalIn: MoneyFlowStep;
    path: MoneyFlowStep[];
    pnlRealization: MoneyFlowStep;
    capitalOut: MoneyFlowStep;
  };
  levers: Lever[];
  setup: string[];
  example: string;
  commands: { name: string; description: string }[];
  footnote: string;
};
```

Critical RSC gotcha: keep `AGENTS` JSON-serializable. Do not put functions, `Date`, `Map`, class instances, JSX, React components, or callbacks on agent fixtures. Live preview functions belong in `src/data/lever-previews.ts` and are looked up at render time by `lever.name` from `LeverRow` (`getPreviewLine()` in `components/atoms/lever-row.tsx`).

Example:

```ts
// agents.ts lever snippet
{
  kind: 'range',
  name: 'profitThresholdPercent',
  label: 'Take-profit threshold',
  defaultValue: 5,
  min: 2,
  max: 10,
  step: 0.5,
  unit: '%',
}

// lever-previews.ts
profitThresholdPercent: (v) => `Bot exits the winning leg once it gains ${v}%`,
```

## Methodology: Identify The Three Tags

The money-flow canvas has many steps, but three tags carry the story: `Capital in`, `Edge`, and `Capital out`. Find these before writing any UI copy.

Process:

1. Write the agent as one plain-English sentence: "User money starts at X, the agent does Y, value is decided at Z, realized money rests at W."
2. Ask the capital-in question: "Where does the user's money first leave their wallet or idle balance and become committed to the strategy?"
3. Ask the edge question: "At what step is gain or loss decided, captured, or made irreversible?"
4. Ask the capital-out question: "Where does realized money come back to rest after the strategy has done its work?"
5. Everything between capital-in and edge is a `path[]` step. Everything between edge and capital-out should usually be folded into `capitalOut`, unless it is a genuine extra service doing user-visible work.

Capital in:

- Question: "Where does the user's money first leave their wallet?"
- Signal: custody changes, funds are deployed, collateral is posted, orders/LP positions are opened, or an allowance/budget becomes active.
- BTC bot: capital starts as USDC in Suzi Wallet, then becomes a CLOB position pair. Fixture result: `capitalIn.service.name = 'Suzi Wallet'`, `metric = '$2 per side'`, prose says `Spend $2 USDC per side`.
- Stealth Sell: capital starts as an SPL token in Suzi Wallet, then becomes one-sided DLMM liquidity. Fixture result: `capitalIn.service.name = 'Suzi Wallet'`, `metric = '100 JTO'`, prose says `Deposit 100 JTO`.

Edge:

- Question: "At what step is gain or loss decided irreversibly?"
- Signal: winning leg is sold, LP bin converts, liquidation/stop condition fires, funding is paid, arbitrage closes, or a price threshold turns a paper state into realized value.
- BTC bot: "Wait for drift" is not the edge. It is time passing while the bot monitors the spread. The edge is "sell winning leg at market"; that is when the gain is captured and the losing leg's cost is accepted.
- Stealth Sell: there is no single dramatic exit moment. The edge is aggregate: each DLMM bin auto-converts token into USDC as price passes through the range. Fixture result: `pnlRealization` summarizes the aggregate drain from `0%` to `95%`.
- If the edge is distributed over time, create one aggregate edge node named for the realization mechanism, not every micro-event.

Capital out:

- Question: "Where does realized money come back to rest?"
- Signal: funds return to wallet, stablecoin balance, vault, settlement account, or another durable holding state the user recognizes as "mine again."
- BTC bot: selling the winning leg creates USDC, but the tag is not complete until realized USDC returns to Suzi Wallet. Fixture result: `capitalOut.service.name = 'Suzi Wallet'`, `metric = '$2.46 USDC'`.
- Stealth Sell: USDC conversion inside DLMM bins is not capital out; it is still inside the position. Capital out is when remaining liquidity and USDC are pulled back to wallet.

Labeling flowchart:

```text
Does this step commit user funds from wallet/idle balance?
  yes -> Capital in
  no -> continue

Does this step decide/capture gain or loss?
  yes -> Edge
  no -> continue

Does this step return realized funds to a resting user-owned balance?
  yes -> Capital out
  no -> Step
```

The fourth category, `Step`, is everything that helps explain the mechanism but is not one of the three tags.

## Methodology: Break Down The Money Flow

Use `path[]` for the mechanism between `capitalIn` and `pnlRealization`. Good flows usually have 1-3 path steps. Zero path steps means the user cannot see how the agent works. Four or more usually means you are explaining implementation internals.

Granularity rules:

- One service per step: a step is "one thing one service does." If two services do user-visible work in parallel, model two steps or wait for graph support.
- Atomic from the user's point of view: do not split "buy YES and buy NO" into two steps because the strategy only makes sense as a pair.
- Wait/monitor states are valid steps when time is part of the strategy. "Wait for drift" is a good step because the bot is not idle; it is monitoring until the threshold crosses.
- Avoid micro-steps like "fetch price," "build transaction," "sign order," or "poll status" unless that is the actual product value.
- Fold guardrails into `detail` unless the guardrail is the core action. "Auto-pauses when liquidity drops" belongs in agent `description` or step `detail`, not its own node.

Worked fixture: Polymarket BTC Bot

Input behavior:

```text
The bot scans BTC markets. If YES + NO is below par, it buys both sides.
It waits for one side to drift above the profit threshold, sells the winner,
and lets realized USDC return to wallet.
```

Decomposition:

- `capitalIn`: USDC budget leaves Suzi Wallet.
- `path[0]`: Polymarket buys both sides as one atomic entry.
- `path[1]`: Monitor waits for drift above threshold.
- `pnlRealization`: Polymarket sells the winning leg and captures edge.
- `capitalOut`: USDC returns to Suzi Wallet.

Worked fixture: Stealth Sell via Meteora DLMM

Input behavior:

```text
The bot deposits a user's token as one-sided DLMM liquidity above spot.
As price moves through bins, bins convert token into USDC.
At the drain threshold, the bot pulls remaining liquidity and USDC to wallet.
```

Decomposition:

- `capitalIn`: SPL token leaves Suzi Wallet.
- `path[0]`: Meteora DLMM opens sell-side LP across the selected range.
- `path[1]`: Monitor explains bin-by-bin drift and auto-swaps.
- `pnlRealization`: Aggregate drain from token to USDC is tracked as the edge.
- `capitalOut`: Remaining liquidity and USDC return to Suzi Wallet.

## Methodology: Map Money Flow To UI

Every `MoneyFlowStep` field exists because a node needs it.

| Field | UI role | How to choose it |
|---|---|---|
| `label` | Data label and future graph label | 2-4 words naming the action, not the service. |
| `service.name` | Node header text | Use the venue/protocol/wallet doing the work. Match `protocols[]` when possible. |
| `service.tone` | Data tone | Currently mostly cosmetic because `ServiceLogo` renders neutral; keep it semantically right for future styling. |
| `icon` | `iconMap` lookup | Pick from `wallet`, `split`, `wave`, `coin`, `layers`, `arrow-down`. `coin` is special: it triggers `profit` in `categoryFor()`. |
| `metric` | Compact scan number | One headline value. Capital-in = commitment, edge = captured value, capital-out = realized output. |
| `prose` | Main node sentence | One sentence, ideally <=14 words, with 1-2 pill tokens for scan values. |
| `detail` | Hover explanation | 1-3 short sentences. Explain mechanism; do not repeat prose. |

Pill rules:

- Pills are mainly for values: `$2`, `+5%`, `~$0.46`, `100 JTO`, `95%`.
- Concepts can be pills only when they are market tokens or terms the user compares directly. Current BTC fixture pills `YES`, `NO`, and `$1 par`; that works visually but is borderline.
- The first pill in entry/profit/exit auto-promotes to accent. Put the headline value first or mark the intended climax with `accent: true`.
- Use `accent: true` when the important pill is not first, as in Stealth Sell's `0%` to `95%` sentence.

Field mapping example, BTC edge:

- English input: "When one leg crosses the profit threshold, sell it and book the spread."
- `label`: `Profit realization`
- `service.name`: `Polymarket`
- `icon`: `coin`
- `metric`: `~$0.46 edge`
- `prose`: `Sell winning leg at market. Captures ~ $0.46 edge per pair.`
- `detail`: Explains threshold, market order, losing leg expiry, and fixed cost.

Field mapping example, Stealth Sell LP entry:

- English input: "Open a one-sided DLMM position across a price range above spot."
- `label`: `Deposit as sell-side LP`
- `service.name`: `Meteora DLMM`
- `icon`: `layers`
- `metric`: `range +2% to +15%`
- `prose`: `Open one-sided LP across +2% to +15% range above spot price.`
- `detail`: Explains one-sided position and chosen price range.

## Methodology: Identify Key Changeable Values

A value becomes a lever if a sensible user might set it differently from the default before import.

Use four tests:

1. Tunable principle: Is this a user preference rather than hardcoded business logic?
2. Cardinality: How many sensible values exist?
3. Bounds: Are there hard min/max or safe defaults?
4. Stakes: Does changing it materially change risk, reward, capital, scope, or plumbing?

Do not expose every internal constant. Hidden bot logic can stay in copy if users should not tune it.

Polymarket BTC Bot lever analysis:

- `buyAmountPerSide`: included because it is the money knob. It changes capital at risk and expected return. `range`, primary.
- `profitThresholdPercent`: included because it changes risk/reward and exit frequency. `range`, standard.
- `marketIds`: included because users may want auto scope or specific BTC/ETH market sets. `text` with suggestions, standard.
- `signatureType`: included because wallet/CLOB plumbing sometimes requires it, but most users should not touch it. `enum`, advanced.
- Not included: `slippageTolerance`, book polling interval, liquidity threshold. These are guardrail/business-logic values in this fixture; exposing them would make the import feel brittle.

Stealth Sell lever analysis:

- `token`: included because the asset to sell is the object of action. `text` with wallet-like suggestions, primary.
- `amount`: included because position size is a user decision. `text` with suggestions because it can be `all`, a percent, or an exact amount, primary.
- `rangeStartPercent`: included because it changes when selling starts. `range`, standard.
- `rangeEndPercent`: included because it changes how slowly/widely the sell drains. `range`, standard.
- `autoCloseAtDrain`: included because it is a safety/cleanup threshold, but most users can leave it alone. `range`, advanced.
- Not included: pool address, bin step, quote token, transaction priority. These are protocol/plumbing values unless the product explicitly targets expert LP operators.

## Methodology: Pick The Control Type

Decision tree:

```text
1. Is the value numeric with bounded min/max?
   yes -> kind: 'range' (LeverStepper)
   no -> continue

2. Is it one of a small fixed set, ideally <=4 options?
   yes -> kind: 'enum' (LeverSegmented)
   no -> continue

3. Is it text where common values exist but custom input is allowed?
   yes -> kind: 'text' with suggestions (LeverComboBox)
   no -> continue

4. Free text -> kind: 'text' (plain input)
```

Trace the existing fixtures:

| Lever | Trace | Result |
|---|---|---|
| `buyAmountPerSide` | Numeric, bounded `$0.50-$10`, step `$0.50` | `range`, `LeverStepper` |
| `profitThresholdPercent` | Numeric, bounded `2-10%`, step `0.5` | `range`, `LeverStepper` |
| `marketIds` | Common presets exist, but custom ids are allowed | `text` with `suggestions`, `LeverComboBox` |
| `signatureType` | Fixed set `0/1/2` | `enum`, `LeverSegmented` |
| `token` | Common wallet tokens, custom token possible | `text` with `suggestions`, `LeverComboBox` |
| `amount` | Can be `all`, percent, or exact token amount | `text` with `suggestions`, `LeverComboBox` |
| `rangeStartPercent` | Numeric bounded percent | `range`, `LeverStepper` |
| `rangeEndPercent` | Numeric bounded percent | `range`, `LeverStepper` |
| `autoCloseAtDrain` | Numeric bounded percent, expert safety threshold | `range`, `LeverStepper` |

Prominence selection:

- `primary`: the money knob or object knob most users tweak first. BTC has one primary (`buyAmountPerSide`); Stealth Sell has two (`token`, `amount`) because choosing both asset and size is the action.
- `standard`: useful strategy parameters the user should review but not necessarily change.
- `advanced`: plumbing or expert safety thresholds the average user should not need to touch.

## Methodology: Write The Copy

Each field has a different voice:

| Field | Voice rule | Good | Bad |
|---|---|---|---|
| Agent `tagline` | 12-15 words, one-line hook for recipient | `Passively sell any SPL token through liquidity - no visible sell orders on the chart.` | `This bot uses Meteora and does stuff.` |
| Agent `description` | 60-100 words: strategy, mechanism, outcome, safety rails | BTC fixture explains scan, entry, threshold exit, sizing, liquidity pause | Pure marketing or raw implementation notes |
| Lever `label` | Human sentence case | `Capital per leg` | `buyAmountPerSide` |
| Lever `description` | One plain-English sentence, ideally <=16 words | `How far the winning leg must move before the bot sells.` | `Configures profitThresholdPercent.` |
| Step `metric` | 2-4 word headline number | `$2 per side` | `Spend $2 USDC per side per market entry` |
| Step `prose` | One compact sentence, <=14 words, 1-2 value pills | `Hold flat until spread crosses +5% threshold.` | A paragraph with every exception |
| Step `detail` | 1-3 sentences for hover | Explain what happens and why | Repeat the prose verbatim |

Agent description structure:

1. What the bot does: strategy in one sentence.
2. How it works: the mechanism and venue.
3. What the user gets: outcome, value, or convenience.
4. Safety rails: sizing, pause condition, cleanup, or limits.

Copy mapping, BTC path step:

- Input: "The bot waits until one side moves enough to sell profitably."
- `label`: `Wait for drift`
- `metric`: `+5% threshold`
- `prose`: `Hold flat until spread crosses +5% threshold.`
- `detail`: `The position sits flat. The bot watches the spread between the two legs and waits for one to cross the profit threshold.`
- Lever copy tied to it: `Take-profit threshold` / `How far the winning leg must move before the bot sells.`

Copy mapping, Stealth Sell edge:

- Input: "As bins get crossed, token gradually becomes USDC; track drain until 95%."
- `label`: `Profit realization`
- `metric`: `0% to 95% drained`
- `prose`: `Position drains from 0% to 95% as price climbs through range.`
- `detail`: `USDC accumulates inside the position bin-by-bin. The bot tracks drain progress as a percentage of your starting size.`
- Lever copy tied to it: `Auto-close threshold` / `Drain percentage at which the bot auto-pulls the remainder.`

## Worked End-To-End Example

Hypothetical agent: "Drift perp scalper that opens a long when funding is positive and closes at +1% PnL."

1. Three tags:

- Capital in: USDC leaves Suzi Wallet and becomes Drift margin.
- Edge: +1% PnL close converts the open perp trade into realized profit/loss.
- Capital out: realized USDC returns to Suzi Wallet after close.

2. Money flow:

- `capitalIn`: fund Drift margin.
- `path[0]`: monitor funding and price setup.
- `path[1]`: open long perp when funding is positive.
- `pnlRealization`: close at +1% PnL or stop condition.
- `capitalOut`: withdraw settled USDC to wallet.

3. Levers:

- `marginUsd`: money knob, bounded numeric, primary range.
- `takeProfitPercent`: risk/reward, bounded numeric, standard range.
- `market`: common markets plus custom, text with suggestions, standard.
- `maxHoldMinutes`: safety timeout, bounded numeric, advanced range.

4. Full fixture:

```ts
'drift-perp-scalper': {
  slug: 'drift-perp-scalper',
  name: 'Drift Perp Scalper',
  tagline: 'Opens positive-funding Drift longs and closes when the scalp reaches target.',
  description:
    'This agent watches Drift perp markets for positive funding and short-term momentum. When a configured market qualifies, it posts USDC margin from your Suzi wallet and opens a small long perp position. The bot exits once unrealized PnL reaches your take-profit target, or pauses if the setup expires before the move arrives. Realized USDC returns to your wallet after close, so idle funds are not left in the strategy.',
  sharer: { handle: 'maya', wallet: '9dR4...pQ2', avatarTone: 'blue' },
  version: 1,
  updatedAt: 'just now',
  clones: 0,
  lastSuccessfulRun: 'not run yet',
  sharerAgentCount: 1,
  protocols: [
    { name: 'Drift', symbol: 'D', tone: 'purple' },
    { name: 'Solana', symbol: 'S', tone: 'sky' },
    { name: 'USDC', symbol: '$', tone: 'green' },
  ],
  moneyFlow: {
    capitalIn: {
      label: 'Capital in',
      detail: 'USDC moves from your Suzi wallet into Drift margin. The bot only uses the configured margin amount.',
      metric: '$100 margin',
      icon: 'wallet',
      service: { name: 'Suzi Wallet', tone: 'green' },
      prose: ['Post ', { kind: 'pill', value: '$100' }, ' USDC as Drift margin.'],
    },
    path: [
      {
        label: 'Watch setup',
        detail: 'The bot monitors funding and short-term price action. It only enters while funding is positive and the setup is fresh.',
        metric: 'positive funding',
        icon: 'wave',
        service: { name: 'Monitor', tone: 'blue' },
        prose: ['Wait for ', { kind: 'pill', value: 'positive funding' }, ' and momentum.'],
      },
      {
        label: 'Open long',
        detail: 'When the setup qualifies, the bot opens a small long perp on Drift using the configured market and margin.',
        metric: '1x long',
        icon: 'split',
        service: { name: 'Drift', tone: 'purple' },
        prose: ['Open ', { kind: 'pill', value: '1x long' }, ' on selected market.'],
      },
    ],
    pnlRealization: {
      label: 'Profit realization',
      detail: 'The edge is realized when the open perp closes at the take-profit target. Before close, the gain is only unrealized PnL.',
      metric: '+1% PnL',
      icon: 'coin',
      service: { name: 'Drift', tone: 'purple' },
      prose: ['Close when PnL reaches ', { kind: 'pill', value: '+1%', accent: true }, '.'],
    },
    capitalOut: {
      label: 'Capital out',
      detail: 'After close, settled USDC returns to your Suzi wallet. The bot does not keep margin deployed between trades.',
      metric: '$101 USDC',
      icon: 'wallet',
      service: { name: 'Suzi Wallet', tone: 'green' },
      prose: ['Return settled ', { kind: 'pill', value: '$101 USDC', accent: true }, ' to wallet.'],
    },
  },
  levers: [
    {
      kind: 'range',
      name: 'marginUsd',
      label: 'Margin',
      description: 'USDC margin posted for each scalp.',
      defaultValue: 100,
      min: 25,
      max: 1000,
      step: 25,
      unit: 'USD',
      prominence: 'primary',
    },
    {
      kind: 'range',
      name: 'takeProfitPercent',
      label: 'Take-profit',
      description: 'PnL target where the bot closes the long.',
      defaultValue: 1,
      min: 0.25,
      max: 3,
      step: 0.25,
      unit: '%',
      prominence: 'standard',
    },
    {
      kind: 'text',
      name: 'market',
      label: 'Market',
      description: 'Which Drift perp market the bot watches.',
      defaultValue: 'SOL-PERP',
      placeholder: 'SOL-PERP',
      suggestions: ['SOL-PERP', 'BTC-PERP', 'ETH-PERP', 'JUP-PERP'],
      prominence: 'standard',
    },
    {
      kind: 'range',
      name: 'maxHoldMinutes',
      label: 'Max hold',
      description: 'How long the bot can keep a scalp open before closing.',
      defaultValue: 30,
      min: 5,
      max: 120,
      step: 5,
      unit: 'min',
      prominence: 'advanced',
    },
  ],
  setup: [
    'Connect or fund your Solana wallet with USDC.',
    'Choose the Drift market to monitor.',
    'Set margin and take-profit target.',
    'Activate and watch the first scalp before increasing size.',
  ],
  example: 'Scalp SOL-PERP with $100 margin and close when PnL reaches +1%.',
  commands: [
    { name: 'activate', description: 'start monitoring and entering valid scalps' },
    { name: 'status', description: 'show open position, PnL, and hold time' },
    { name: 'pause', description: 'stop new entries while managing the current scalp' },
    { name: 'close', description: 'close the open perp and return USDC to wallet' },
  ],
  footnote: 'Perp scalps can lose money quickly if price moves against the entry; start small.',
},
```

## Money Flow Decomposition

Every current money flow is linear and has four mandatory roles:

- Capital in: `agent.moneyFlow.capitalIn`
- Step: each item in `agent.moneyFlow.path`
- Edge: `agent.moneyFlow.pnlRealization`
- Capital out: `agent.moneyFlow.capitalOut`

`MoneyFlowDiagram` flattens those fields in this order:

```ts
const steps = [
  agent.moneyFlow.capitalIn,
  ...agent.moneyFlow.path,
  agent.moneyFlow.pnlRealization,
  agent.moneyFlow.capitalOut,
];
```

The current category heuristic is in `components/sections/money-flow-diagram.tsx` at lines 116-121:

```ts
function categoryFor(index: number, total: number, icon: MoneyFlowStep['icon']): NodeCategory {
  if (index === 0) return 'entry';
  if (index === total - 1) return 'exit';
  if (icon === 'coin') return 'profit';
  return 'transit';
}
```

Meaning:

- first node is always `entry` / "Capital in"
- last node is always `exit` / "Capital out"
- any middle node with `icon: 'coin'` becomes `profit` / "Edge"
- all other middle nodes are `transit` / "Step"

For the shipped linear model, make `pnlRealization.icon` equal `'coin'`. If you create a second profit-like middle step today, it will also render as `profit`; that is a model limitation, not a copywriting feature.

## Branched And Non-Linear Flow Support

The current model is linear:

```text
capitalIn -> path[] -> pnlRealization -> capitalOut
```

Migration path:

```ts
type MoneyFlowGraph = {
  nodes: Array<MoneyFlowStep & {
    id: string;
    category: 'entry' | 'transit' | 'profit' | 'exit';
    layout?: { x?: number; y?: number };
  }>;
  edges: Array<{
    from: string;
    to: string;
    accent?: boolean;
    label?: string;
  }>;
};
```

The canvas is already close to graph-ready:

- Connectors are SVG `<line>` elements rendered behind nodes (`connectorPaths.map` and `<line>` at `money-flow-diagram.tsx` lines 625-650).
- Connector endpoints are measured from node bounding boxes, then attached to each node perimeter with ray-rectangle intersection at lines 332-362.
- Per-node drag offsets are stored in `nodeOffsets` at lines 215-217 and applied to each node wrapper at line 672.
- Drag handlers update a single node offset while dividing by current zoom scale (`onNodePointerDown`, lines 381-416).
- `fit()` computes `min((viewportWidth - FIT_PADDING * 2) / contentWidth, (viewportHeight - FIT_PADDING * 2) / contentHeight)`, clamps it to `MIN_SCALE`/`MAX_SCALE`, resets pan to 0, and resets all node offsets before measuring (lines 270-295).

Precise `money-flow-diagram.tsx` deltas for graph support:

- Types/imports: add a graph type next to the current `SharedAgent` import or in `agents.ts`. A compatibility path can keep accepting `SharedAgent` and derive a linear graph from it.
- Step construction in `MoneyFlowDiagram` lines 188-194: replace `const steps = [...]` with `const nodes = graph.nodes` and `const edges = graph.edges`. For backward compatibility, write `toLinearGraph(agent.moneyFlow)` that assigns ids like `capital-in`, `path-0`, `pnl-realization`, `capital-out`.
- Category resolution at line 663: remove `categoryFor(index, steps.length, step.icon)` from rendering and pass `node.category` into `DiagramNode`. Keep `categoryFor()` only inside the legacy `toLinearGraph()` adapter, or delete it after all fixtures migrate.
- Refs at line 218 and assignment at lines 668-670: change `useRef<(HTMLDivElement | null)[]>([])` to `useRef<Record<string, HTMLDivElement | null>>({})`; assign `nodeWrapperRefs.current[node.id] = el`.
- Offsets at lines 215-217: change the array to a record keyed by id, for example `useState<Record<string, { dx: number; dy: number }>>(() => Object.fromEntries(nodes.map(n => [n.id, n.layout ?? { dx: 0, dy: 0 }])))`. If `layout` uses `{ x, y }`, normalize it to `{ dx, dy }` or switch all offset math to `{ x, y }`.
- `fit()` at line 276: reset offsets by node id, not `steps.map`. If authored graph layouts are meaningful, reset to each node's authored `layout`; otherwise reset to `{ dx: 0, dy: 0 }`.
- Connector computation at lines 346-363: replace the `for (let i = 0; i < wrappers.length - 1; i++)` loop with `edges.map`. For each edge, look up `fromEl = refs[edge.from]` and `toEl = refs[edge.to]`, then run the same center/exitPoint math with `offsets[edge.from]` and `offsets[edge.to]`.
- Connector state at lines 219-221: include edge metadata in each path, for example `{ x1, y1, x2, y2, accent: edge.accent, label: edge.label }`.
- SVG rendering at lines 625-650: replace `const isAccent = i === 2` with `const isAccent = p.accent`. If `label` exists, render a small SVG `<text>` at the midpoint or an absolutely positioned HTML label. Keep labels short.
- Node drag handler at lines 381-416: change the parameter from `index` to `id`; update `setNodeOffsets` by object key instead of array index.
- Node map at lines 662-678: map `nodes`, key by `node.id`, read `offset = nodeOffsets[node.id]`, assign refs by id, pass `onNodePointerDown(e, node.id)`, and render `<DiagramNode step={node} category={node.category} />`.
- Resize observer dependency at line 376: replace `[nodeOffsets, steps.length]` with `[nodeOffsets, nodes.length, edges]` or a stable graph version key. Avoid putting a freshly created `edges` array in deps unless it is memoized.
- Layout container at line 620: the current `relative flex items-center gap-16` still gives a natural row. For real graph layouts, switch to a positioned canvas (`relative`) and absolutely position node wrappers from `node.layout` plus drag offset. Keep the current flex row as the legacy adapter layout.

Patterns the graph model should support:

- Multi-source capital: two or more `entry` nodes feeding one `transit` node.
- Decision branching: one monitor/decision node feeding mutually exclusive paths, with edge labels like `YES wins` and `NO wins`.
- Parallel paths: two venues, chains, or strategies running side by side and converging into one `profit` node.
- Multi-output exits: split realized value into wallet, LP position, vault, fee reserve, or reinvestment nodes.

Do not force a branched agent into fake linear copy. If the agent has genuine branching, either keep the branch in prose for now or migrate the model to `MoneyFlowGraph`.

## Lever Decision Matrix

Use the data shape to pick the control:

| Data shape | `kind` | Component |
|---|---|---|
| Bounded continuous numeric | `range` | `LeverStepper` |
| Small enumerated set, ideally <=4 | `enum` | `LeverSegmented` |
| Text + autocomplete | `text` with `suggestions` | `LeverComboBox` |
| Free text | `text` | plain input inside `LeverRow` |

Rules:

- Use `range` for capital amounts, percentages, timeouts, thresholds, bin ranges, slippage, retries, and any numeric value with a meaningful min/max/step.
- Use `enum` for small mutually exclusive choices. Keep labels short because `LeverSegmented` uses compact mono pills.
- Use `text` with `suggestions` when the user may type freeform but common values should be quick-selectable. The combobox filters suggestions by case-insensitive substring and still permits arbitrary typed values.
- Use plain `text` only for genuinely free strings.
- Do not use free text for bounded numeric values.
- Do not render `<input type="range">`; use `LeverStepper`.

Prominence:

- `prominence: 'primary'` for the 1-2 controls that define the agent's economic behavior or object of action.
- `prominence: 'standard'` for normal setup values users should review before import.
- `prominence: 'advanced'` for protocol knobs, wallet/signature details, safety thresholds, and values most users should leave alone.
- Missing `prominence` behaves as visible/standard because `LeversPanel` only hides `prominence === 'advanced'`.

`LeversPanel` groups by prominence:

```ts
const visible = agent.levers.filter((l) => l.prominence !== 'advanced');
const advanced = agent.levers.filter((l) => l.prominence === 'advanced');
```

Advanced rows render under `<details>` with the summary text `Advanced settings`, `{advanced.length} hidden`, and `hide`.

## Modified-State Language

`LeverRow` compares local state against `lever.defaultValue`. When modified:

- The control border tints pink via `border-primary-base/30 hover:border-primary-base/50`.
- The control focus state uses `focus-within:border-primary-base/60`.
- The reset affordance is a clickable text link: `reset to default X`.
- The reset link uses `text-primary-base/70`, no refresh icon, no separate reset button.
- The reset row reserves layout space and toggles visibility with opacity on `.group-hover`, `.group-focus-within`, and `focus-visible`.

Actual class from `components/atoms/lever-row.tsx`:

```tsx
className="rounded-sm font-mono text-[11px] text-primary-base/70 opacity-0 outline-none transition-opacity duration-150 ease-out hover:text-primary-base focus-visible:opacity-100 focus-visible:text-primary-base group-hover:opacity-100 group-focus-within:opacity-100"
```

Current implementation note: `LeverStepper`, `LeverComboBox`, and the plain text input follow the single-axis border-tint language. `LeverSegmented` currently diverges: selected options use a background shift (`bg-bg-soft-200`) and `focus-visible:ring-2 focus-visible:ring-primary-base/30`. If editing segmented controls, bring them in line intentionally rather than assuming they already match.

## Protocol And Asset Display

`Protocol` covers anything users understand as an external dependency or asset in the agent path:

- chains, for example Solana or Polygon
- venues, for example Polymarket or Meteora DLMM
- tokens/assets, for example USDC, JTO, WIF
- infrastructure services, for example wallet custody, CLOB, monitors, indexers, keepers

Order protocols by encounter order in the money flow. The code does not enforce this; `agent.protocols` is a manual array. For new agents, keep the array in encounter order and keep that order stable across hero and artifact surfaces.

Three display locations:

- Hero trust strip: `TrustStrip` uses `ProtocolIconStrip` and joins protocol names with a middle-dot separator.
- Money-flow node service headers: each `MoneyFlowStep.service.name` renders inside `DiagramNode` with a neutral round initial via `ServiceLogo`.
- Chat artifact card: `ShareArtifactCard` places `ProtocolIconStrip protocols={agent.protocols} size="sm" showLabels` directly under the tagline.

Known symbol icons are mapped in `protocol-icon-strip.tsx` and `share-page-hero.tsx`:

- `P` Polymarket-style pie icon
- `C` book icon
- `$` money icon
- `M` sparkling icon
- `S` flashlight icon
- `J` coin icon

Unknown protocol symbols fall back to mono text. Agent avatars must not depend on CDN logos; they are brand-tinted square initials. Protocols may use CDN-style/icon fallbacks later, but the shipped code uses Remix icons and text fallback only.

## Visual Conventions

Stroke separators:

- Use `border-stroke-soft-200/40` for soft separators across cards, hero, trust strip, CTA bar, and advanced settings.
- Existing exceptions: the money-flow canvas outer border is `border-stroke-soft-200/60`; fullscreen modal container uses `border-stroke-soft-200`.

Agent avatar:

- Chrome: `rounded-md border border-primary-base/30 bg-primary-base/15`.
- Initial: `font-[var(--font-instrument-serif)] font-normal leading-none text-text-strong-950`.
- Sizes:
  - hero: `2xl` equivalent, `size-16`, text `text-[28px]`
  - artifact: `xl`, `size-12`, text `text-2xl`
  - listing: `lg`, `size-8`, text `text-base`

Inline value pill chrome class fragment:

```text
rounded-md bg-bg-soft-200 px-1.5 py-0.5 font-mono text-[12px] font-medium tabular-nums
```

Actual money-flow prose pill class fragment:

```text
mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[13px] font-semibold tabular-nums leading-none
```

Accent pills use the category color (`colors.bg`, `colors.text`) for non-transit nodes. `ProseRenderer` auto-accents the first pill for entry, profit, and exit nodes, and also honors `{ accent: true }`.

Money-flow category palette in `categoryColor`:

- `entry`: mustard/yellow, `text-yellow-600`, `bg-yellow-600/15`, `border-yellow-600/30`, ring `230,168,25`
- `profit`: green, `text-success-base`, `bg-success-base/15`, `border-success-base/30`, ring `31,193,107`
- `exit`: blue, `text-information-base`, `bg-information-base/15`, `border-information-base/30`, ring `51,92,255`
- `transit`: neutral, `text-text-strong-950`, `bg-bg-soft-200`, `border-stroke-soft-200/30`

Control state:

- Stepper, combobox, and plain text input use one visual axis: border tint for rest/hover/focus/modified. No background lift and no stacked rings.
- Known inconsistency: `LeverSegmented` currently diverges from the intended single-axis state language. The container has `bg-bg-soft-200/50`; selected options use `bg-bg-soft-200 text-text-strong-950 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]`; focus uses `focus-visible:ring-2 focus-visible:ring-primary-base/30` (`lever-segmented.tsx` lines 19-40). This should eventually be unified to border-tint-only state, matching `LeverStepper`, `LeverComboBox`, and plain text input.

## The Three Surfaces

`/` fixture picker:

File: `src/app/page.tsx`.

- Container: `mx-auto min-h-screen max-w-3xl px-6 py-16 md:px-10`.
- Header labels prototype name, count, `/share/[slug]`, and `/chat` link.
- Each agent renders a `Card` with `border-stroke-soft-200/40 bg-bg-weak-50/60 p-4 hover:bg-bg-soft-200/60`.
- Identity uses `AgentIdentity size="md" avatarSize="lg" serif`.
- Metadata row is indented with `pl-11`, shows `/share/{slug}`, `v{version}`, freshness dot from `isFresh(updatedAt)`, and `updatedAt`.
- Variant row links to default and unauth URLs.

`/chat` sharer artifact:

File: `src/app/chat/page.tsx`.

- Container: `mx-auto min-h-screen max-w-3xl px-6 py-12 md:px-10`.
- Maps `Object.values(AGENTS)` to a short confirmation sentence plus `ShareArtifactCard`.
- The artifact card uses `Card` classes `w-full max-w-[640px] overflow-hidden rounded-2xl border-stroke-soft-200/40 bg-bg-weak-25 p-5`.
- Artifact avatar is `size-12`, `border-primary-base/30 bg-primary-base/15`, serif initial.
- Version sits inline with title as `v{agent.version}`.
- Protocol strip is indented under the identity column with `mt-3 pl-15`.
- Actions are owned by `ShareActionGroup`: visible copy chip on the left, X and Telegram icon ghost buttons on the right.

`/share/[slug]` recipient modal:

File: `src/app/share/[slug]/page.tsx`.

- Route is `dynamic = 'force-dynamic'`.
- `generateStaticParams()` maps `AGENT_SLUGS`.
- `params` and `searchParams` are awaited promises, matching the current Next.js app-router pattern in this repo.
- Unknown slug calls `notFound()`.
- `?unauth=1` switches CTA copy to login/import mode.
- Outer modal: `fixed inset-0 z-50 flex items-stretch justify-center bg-black/85 p-3 backdrop-blur-md md:p-4`.
- Inner shell: `relative flex w-full flex-col overflow-hidden rounded-2xl border border-stroke-soft-200 bg-[#0d0d0e] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)]`.
- Close link: absolute `right-4 top-4`, `size-8`, links to `/chat`.
- Main scroll container actual code: `flex-1 overflow-y-auto px-6 pb-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]`.
- Product request note: if you see docs claiming `pl-6 pr-[60px] pb-6`, that is not the current code.
- Content grid: `grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1fr_35%] lg:gap-0`.
- Money-flow column: `flex flex-col lg:pr-6`, diagram wrapper `flex-1 min-h-[320px] lg:min-h-[480px]`.
- Levers column: `lg:border-l lg:border-stroke-soft-200/40 lg:pl-6`.
- `ScrollGuard rootMarginPx={110}` must match `SharePageHero` compact enter threshold.
- Sticky bottom CTA is `SharePageCtaBar`.

Hero details from `share-page-hero.tsx`:

- Sticky bar: `sticky top-0 z-20 -mx-6 bg-[#0d0d0e] px-6`.
- Expanded padding: `pt-6 pb-4`; compact padding: `pt-3 pb-3`.
- Heights: expanded `141`, compact `60`, compensator `81`.
- Hysteresis constants: `HERO_ENTER_AT = 110`, `HERO_EXIT_AT = 120`.
- The flow compensator preserves scroll height when the hero snaps compact.

## Authoring Checklist

Target: under one hour for a senior engineer. The Hyperliquid skeleton above is a walk-through example.

1. Identity, about 5 minutes: add a new key under `AGENTS` in `src/data/agents.ts`. Fill `slug`, `name`, `tagline`, `description`, `sharer`, `version`, `updatedAt`, `clones`, `lastSuccessfulRun`, and `sharerAgentCount`. Keep `slug` kebab-case and unique; `AGENT_SLUGS` updates automatically. `tagline` should be one sentence; `description` should answer trigger, action, where money sits, how value is realized, and when the agent pauses.

2. Protocols, about 5 minutes: fill `protocols` manually in encounter order. Each item needs `name`, short `symbol`, and allowed `tone`. Include the main venue, chain, settlement token, and critical infra users would blame if the strategy fails. If no icon mapping exists, pick a 1-2 character `symbol`; the UI falls back to mono text.

3. Money flow, about 15 minutes: fill all four mandatory roles. Each `MoneyFlowStep` needs `label` (2-4 words), `detail` (one short paragraph only), `metric` (short scan value), `icon`, `service`, and `prose`. Keep `detail` single-paragraph because it renders as an absolute hover card with no rich text support. Use `prose` pills for values users compare: capital, thresholds, venues, output tokens, and edge numbers.

4. Edge placement, about 2 minutes: put the true economic edge in `moneyFlow.pnlRealization`, keep it between `path[]` and `capitalOut`, and set `icon: 'coin'`. Today `categoryFor()` ignores field names after flattening; it only sees index and icon. If the edge is not in the middle, or if a capital-out step uses `icon: 'coin'`, category labels and connector accent can lie.

5. Lever model, about 10 minutes per lever: add `levers[]` using the decision matrix. For each lever, fill `kind`, stable camelCase `name`, human `label`, explanatory `description`, `defaultValue`, and kind-specific fields. For `range`, choose `min`, `max`, and `step` so `defaultValue` is inside bounds and snaps to the step grid. For `enum`, ensure `defaultValue` is one of `options[].value`; keep labels short. For `text` with `suggestions`, include the default in `suggestions` when useful.

6. Prominence, about 3 minutes: mark only the economic object/amount as `primary`; mark normal review controls as `standard`; mark protocol, wallet, safety, or expert controls as `advanced`. Missing prominence is visible, so do not omit it accidentally.

7. Lever previews, about 5 minutes per useful preview: in `src/data/lever-previews.ts`, add `LEVER_PREVIEWS[lever.name]` functions for primary and standard levers where a live sentence helps the user understand impact. Keep preview functions defensive: convert with `String(v)` or `Number(v)` and handle empty strings. Do not put these functions in `agents.ts`.

8. Operational copy, about 10 minutes: fill `setup`, `example`, `commands`, and `footnote`. Even though the active modal does not render them, older standalone sections do. `setup` should be 3-5 ordered actions; `example` should be a realistic run sentence; `commands` should match real agent verbs; `footnote` should name the main limitation or safety caveat.

9. Surface sanity, about 5 minutes: visit `/`, `/chat`, `/share/{slug}`, and `/share/{slug}?unauth=1`. Check listing avatar size, artifact protocol labels, sticky hero compact behavior, money-flow node categories, hover detail length, lever reset links, advanced collapse, and bottom CTA copy.

10. Branch sanity, about 5 minutes if needed: if the agent is non-linear, decide whether the current linear model can honestly represent it. If not, do not fake it; plan the `MoneyFlowGraph` migration described above.

## Common Pitfalls

- Functions on agent fixtures break the server-to-client boundary. Keep `AGENTS` JSON-serializable and put preview functions in `lever-previews.ts`.
- Index-based category inference breaks for branching and for multiple profit/edge nodes. The current heuristic is first = entry, last = exit, middle `coin` = profit.
- Do not free-text where a slider/stepper belongs. Capital amounts, percentages, thresholds, and ranges need `kind: 'range'`.
- Do not render `<input type="range">`; use `LeverStepper` so values can be keyboarded, stepped, clamped, and snapped consistently.
- Avoid CDN/logo dependence for agent avatars. Agent identity uses a brand-tinted serif initial. Protocol display may use icons/text fallback.
- Do not add a refresh-icon reset button beside controls. Modified state uses the inline `reset to default X` link in `LeverRow`.
- Do not put advanced protocol knobs in the main visible list unless most users must touch them. Use `prominence: 'advanced'`.
- Do not assume `service.tone` colors the node avatar. `ServiceLogo` currently ignores tone and renders neutral; semantic color comes from category.
- Do not rely on product-doc layout values without checking code. Current share modal main padding is `px-6 pb-6`, not `pl-6 pr-[60px] pb-6`.
- Do not add wide labels to `LeverSegmented`; its buttons are compact mono pills.
- The first pill in entry/profit/exit nodes is auto-accented by `ProseRenderer`; if the first pill is a minor token and the second is the headline value, the wrong thing will be highlighted. Order pills intentionally or set `accent: true` on the important pill and avoid earlier decorative pills.
- `metric` only renders visibly for `category === 'profit'`. Entry, exit, and transit metrics exist in data but are visually subordinate to `prose` pills. Do not put the only important capital amount solely in `metric` for non-profit nodes.
- Hover details are plain strings rendered in an absolute card below the node. Multi-paragraph text, markdown, lists, or very long detail copy will overflow or cover neighboring nodes. Keep `detail` to one compact paragraph.
- `fit()` resets node drag offsets. That is intentional: fit is the user's reset affordance. If you later add authored graph layouts, make fit reset to authored layout, not necessarily zero.
- The canvas hides content until the first successful fit using `fittedViewportMode`. If graph content measures as `0` width/height, the diagram can remain hidden. Ensure graph nodes render measurable boxes before fit runs.
- `LeverRow` modified detection is strict `value !== lever.defaultValue`. Type mismatches will show false modification: a range default must be a number, enum/text defaults must be strings, and preview functions should not return values that change the stored type.
- `LeverStepper` clamps and snaps on blur. If `defaultValue` is outside `[min,max]` or not aligned to `step`, the first user interaction can jump unexpectedly and the reset display can point to a value the stepper would never commit.
- `LeverComboBox` commits typed text on blur after a short timeout. Suggestions are convenience, not validation. If a value must be constrained, use `enum`, not text suggestions.
- `ProtocolIconStrip` keys by `protocol.name`; duplicate protocol names in the same array will cause React key collisions. Use distinct display names if the same venue appears in two roles.
- `SharePageHero` uses the first protocol as the small badge on the agent avatar. Put the identity-defining protocol first unless encounter order is more important for that agent.

## Source-Of-Truth Table

| Concern | File |
|---|---|
| Agent fixture schema and registry | `src/data/agents.ts` |
| Live lever preview functions | `src/data/lever-previews.ts` |
| Home fixture picker | `src/app/page.tsx` |
| Sharer chat artifact route | `src/app/chat/page.tsx` |
| Recipient share modal route | `src/app/share/[slug]/page.tsx` |
| Listing identity and avatar sizes | `src/components/atoms/agent-identity.tsx` |
| Import/login CTA | `src/components/atoms/import-cta.tsx` |
| Lever row, reset language, control routing | `src/components/atoms/lever-row.tsx` |
| Numeric range control | `src/components/atoms/lever-stepper.tsx` |
| Enum segmented control | `src/components/atoms/lever-segmented.tsx` |
| Text suggestions combobox | `src/components/atoms/lever-combobox.tsx` |
| Advanced lever grouping | `src/components/sections/levers-panel.tsx` |
| Money-flow categories, colors, canvas, connectors, drag | `src/components/sections/money-flow-diagram.tsx` |
| Protocol icon strip | `src/components/atoms/protocol-icon-strip.tsx` |
| Hero trust strip | `src/components/atoms/trust-strip.tsx` |
| Sticky hero behavior | `src/components/sections/share-page-hero.tsx` |
| Bottom CTA bar | `src/components/sections/share-page-cta-bar.tsx` |
| Sharer byline wallet copy | `src/components/atoms/sharer-byline.tsx` |
| Chat artifact card | `src/components/sections/share-artifact-card.tsx` |
| Share intent URL builders | `src/lib/share-intents.ts` |
| Sticky compact scroll spacer | `src/components/atoms/scroll-guard.tsx` |
| Older standalone setup/example/commands rendering | `src/components/sections/prose-section.tsx` |
| Older standalone money-flow wrapper | `src/components/sections/money-flow-section.tsx` |
| Older standalone lever wrapper | `src/components/sections/levers-section.tsx` |
