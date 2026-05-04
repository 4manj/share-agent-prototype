# Polymarket BTC Bot

Use this when you need to see the methodology applied to the shipped single-venue arbitrage fixture in `src/data/agents.ts`.

## What The Agent Does

The fixture describes an agent that scans Polymarket BTC outcome markets for moments where YES + NO costs less than par. It enters both sides, waits for one leg to move above a threshold, sells the winner, and lets the loser resolve worthless. The user's resting asset is USDC.

## Three Tags

Capital in: `Suzi Wallet -> CLOB position pair`. The first committed capital is USDC spent per side:

```ts
metric: '$2 per side',
icon: 'wallet',
service: { name: 'Suzi Wallet', tone: 'green' },
prose: ['Spend ', { kind: 'pill', value: '$2' }, ' USDC per side per market entry.'],
```

Edge: `Profit realization`. The edge is not "wait for drift"; waiting is only eligibility. The irreversible gain/loss is decided when the winning leg is sold:

```ts
metric: '~$0.46 edge',
icon: 'coin',
service: { name: 'Polymarket', tone: 'pink' },
prose: [
  'Sell winning leg at market. Captures ',
  { kind: 'pill', value: '~$0.46', accent: true },
  ' edge per pair.',
],
```

Capital out: `USDC back to Suzi Wallet`. The capital comes to rest only after realized USDC returns:

```ts
metric: '$2.46 USDC',
icon: 'wallet',
service: { name: 'Suzi Wallet', tone: 'green' },
```

## Money Flow Choices

`path[0]` is `Both-sides entry`, not two separate YES and NO nodes, because buying both legs is atomic from the user's point of view.

```ts
service: { name: 'Polymarket', tone: 'purple' },
icon: 'split',
metric: '$0.95 ≤ $1 par',
prose: [
  'When YES + NO ≤ ',
  { kind: 'pill', value: '$1 par' },
  ', buy ',
  { kind: 'pill', value: 'YES' },
  ' and ',
  { kind: 'pill', value: 'NO' },
  ' on each market.',
],
```

`path[1]` is `Wait for drift`. Waiting earns its own step because time and threshold crossing are core to the strategy.

```ts
service: { name: 'Monitor', tone: 'blue' },
icon: 'wave',
metric: '+5% threshold',
prose: ['Hold flat until spread crosses ', { kind: 'pill', value: '+5%' }, ' threshold.'],
```

## Levers

`buyAmountPerSide` is the primary money knob: `kind: 'range'`, default `2`, min `0.5`, max `10`, step `0.5`, unit `USD`, prominence `primary`.

`profitThresholdPercent` is the risk/reward knob: `kind: 'range'`, default `5`, min `2`, max `10`, step `0.5`, unit `%`, prominence `standard`.

`marketIds` is scope with common values plus custom input: `kind: 'text'`, default `auto`, suggestions `auto`, `BTC daily`, `BTC weekly`, `ETH daily`, `ETH weekly`, `custom`, prominence `standard`.

`signatureType` is plumbing: `kind: 'enum'`, options `0`, `1`, `2`, recommended/default `1`, prominence `advanced`.

Previews exist for `buyAmountPerSide`, `profitThresholdPercent`, and `marketIds` in `src/data/lever-previews.ts`; `signatureType` intentionally has no preview.

## Copy Pattern

The tagline states strategy, mechanism, and outcome in one line:

> Arbitrage bot — buys both sides of BTC markets, exits the winner at a profit.

The description covers what it scans, how entry works, how exit works, and safety rails. Lever labels are human strings (`Capital per leg`) while `name` stays code-like (`buyAmountPerSide`).
