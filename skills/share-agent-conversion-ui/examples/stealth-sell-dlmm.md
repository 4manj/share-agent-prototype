# Stealth Sell DLMM

Use this when you need to see the methodology applied to the shipped Meteora DLMM fixture in `src/data/agents.ts`.

## What The Agent Does

The fixture converts SPL token holdings into USDC by depositing tokens as one-sided liquidity above spot on Meteora DLMM. The UI frames the strategy as a quiet exit: no visible sell order, just bins that auto-convert as price moves through the range.

## Three Tags

Capital in: `Suzi Wallet -> DLMM one-sided LP`. The first committed capital is the user's token:

```ts
metric: '100 JTO',
icon: 'wallet',
service: { name: 'Suzi Wallet', tone: 'green' },
prose: ['Deposit ', { kind: 'pill', value: '100 JTO' }, ' from your Solana wallet.'],
```

Edge: `Profit realization`. There is no single sell click; the edge is the aggregate bin-by-bin conversion from token into USDC. The fixture uses `icon: 'coin'` so the renderer categorizes it as `profit`.

```ts
metric: '0% → 95% drained',
icon: 'coin',
service: { name: 'Meteora DLMM', tone: 'pink' },
prose: [
  'Position drains from ',
  { kind: 'pill', value: '0%' },
  ' to ',
  { kind: 'pill', value: '95%', accent: true },
  ' as price climbs through range.',
],
```

Capital out: realized USDC returns to the wallet after auto-close or manual close:

```ts
metric: '~$320 USDC',
icon: 'wallet',
service: { name: 'Suzi Wallet', tone: 'green' },
prose: [
  'Pull remaining liquidity. Realized ',
  { kind: 'pill', value: '~$320 USDC', accent: true },
  ' back to wallet.',
],
```

## Money Flow Choices

`path[0]` is `Deposit as sell-side LP`: one service, one user-visible action, one range metric.

```ts
service: { name: 'Meteora DLMM', tone: 'pink' },
icon: 'layers',
metric: 'range +2% to +15%',
prose: [
  'Open one-sided LP across ',
  { kind: 'pill', value: '+2% to +15%' },
  ' range above spot price.',
],
```

`path[1]` is `Drift through range`: a wait/monitor state gets a node because the strategy happens over time. Its `detail` explains that this looks like LP rather than a charted sell order.

```ts
service: { name: 'Monitor', tone: 'blue' },
icon: 'arrow-down',
metric: 'auto-swap per bin',
prose: [
  'Each price tick auto-swaps a bin’s worth of token into ',
  { kind: 'pill', value: 'USDC' },
  '.',
],
```

## Levers

`token`: `kind: 'text'` with suggestions, default `wallet pick`, primary. It is primary because the token being sold is as important as the amount.

`amount`: `kind: 'text'` with suggestions, default `all`, primary. The UI allows percentages or a custom token amount, so this is not a range.

`rangeStartPercent`: `kind: 'range'`, default `2`, min `1`, max `10`, step `1`, unit `%`, standard.

`rangeEndPercent`: `kind: 'range'`, default `15`, min `10`, max `30`, step `1`, unit `%`, standard.

`autoCloseAtDrain`: `kind: 'range'`, default `95`, min `50`, max `100`, step `5`, unit `%`, advanced because most users should not tune drain mechanics first.

All five levers have matching `LEVER_PREVIEWS` keys.

## Copy Pattern

The tagline names the stealth mechanism and the user-visible outcome:

> Passively sell any SPL token through liquidity — no visible sell orders on the chart.

The long description explains strategy, mechanism, outcome, and close condition. The step prose stays compact; nuanced claims live in `detail`.
