# MarginFi Liquidator

This is the dogfood-test agent formalized as a third worked example. It is not shipped in `src/data/agents.ts`, but it should type-check as a `SharedAgent` fixture.

## Behavior

The agent watches MarginFi borrow accounts on Solana. When an account's health factor drops below a configured trigger, it repays part of the borrow with the user's USDC reserve, receives discounted collateral, and swaps that collateral through Jupiter back into USDC.

The edge is the liquidation discount after swap cost, priority fee, and slippage. Failed routes or recovered health leave the reserve undeployed.

## Methodology Trace

Capital in: USDC first leaves the Suzi wallet when the bot repays unhealthy debt on MarginFi.

Edge: the edge is distributed across liquidation plus swap, so model it as one aggregate `pnlRealization` node with `icon: 'coin'`.

Capital out: principal plus net USDC profit returns to the Suzi wallet after the Jupiter swap settles.

`path[]` uses two steps:

1. `Watch health` as a monitor/wait state because threshold crossing is core strategy behavior.
2. `Repay debt` as the atomic MarginFi action. Do not split "repay" and "receive collateral"; the protocol action is one user-visible event.

Jupiter is the service on the edge node because the liquidation discount becomes realized USDC only after the swap.

## Fixture Skeleton

```ts
const agent: SharedAgent = {
  slug: 'marginfi-liquidation-bot',
  name: 'MarginFi Liquidation Bot',
  tagline: 'Liquidates unhealthy MarginFi accounts, swaps seized collateral, and returns USDC profit.',
  description:
    'This agent watches MarginFi borrow accounts for health factors below your trigger. When a liquidation is eligible, it repays part of the debt with your configured USDC reserve, receives discounted collateral, and routes that collateral through Jupiter back into USDC. The bot only enters when estimated discount clears swap slippage, priority fees, and your minimum edge threshold. Realized principal plus profit returns to your Suzi wallet after each settled liquidation.',
  sharer: { handle: 'nora', wallet: '8Liq...9mF', avatarTone: 'purple' },
  version: 1,
  updatedAt: 'just now',
  clones: 0,
  lastSuccessfulRun: 'not run yet',
  sharerAgentCount: 1,
  protocols: [
    { name: 'MarginFi', symbol: 'M', tone: 'purple' },
    { name: 'Jupiter', symbol: 'J', tone: 'green' },
    { name: 'Solana', symbol: 'S', tone: 'sky' },
    { name: 'USDC', symbol: '$', tone: 'green' },
  ],
  moneyFlow: {
    capitalIn: {
      label: 'Capital in',
      detail:
        'USDC stays in your Suzi wallet until an eligible MarginFi account crosses the trigger. The bot only deploys up to the configured reserve per liquidation.',
      metric: '$500 reserve',
      icon: 'wallet',
      service: { name: 'Suzi Wallet', tone: 'green' },
      prose: ['Deploy up to ', { kind: 'pill', value: '$500' }, ' USDC per liquidation.'],
    },
    path: [
      {
        label: 'Watch health',
        detail:
          'The bot scans MarginFi borrow accounts, oracle prices, and liquidation thresholds. It skips stale oracles and accounts where expected profit is too small.',
        metric: 'HF < 1.02',
        icon: 'wave',
        service: { name: 'Monitor', tone: 'blue' },
        prose: ['Watch accounts below ', { kind: 'pill', value: '1.02 HF' }, '.'],
      },
      {
        label: 'Repay debt',
        detail:
          'When an account qualifies, the bot repays part of the borrow and receives collateral at the protocol liquidation discount. This is the atomic liquidation action.',
        metric: 'repay USDC',
        icon: 'split',
        service: { name: 'MarginFi', tone: 'purple' },
        prose: ['Repay debt and receive ', { kind: 'pill', value: 'discounted collateral' }, '.'],
      },
    ],
    pnlRealization: {
      label: 'Discount capture',
      detail:
        'The edge is realized after seized collateral is swapped back to USDC. The bot subtracts swap slippage, priority fee, and repay cost before counting profit.',
      metric: '~$18 edge',
      icon: 'coin',
      service: { name: 'Jupiter', tone: 'green' },
      prose: [
        'Swap seized collateral. Capture ',
        { kind: 'pill', value: '~$18', accent: true },
        ' net edge.',
      ],
    },
    capitalOut: {
      label: 'Capital out',
      detail:
        'After the swap settles, principal and net liquidation profit return to your Suzi wallet. Failed routes leave the reserve undeployed.',
      metric: '$518 USDC',
      icon: 'wallet',
      service: { name: 'Suzi Wallet', tone: 'green' },
      prose: ['Return realized ', { kind: 'pill', value: '$518 USDC', accent: true }, ' to wallet.'],
    },
  },
  levers: [
    {
      kind: 'range',
      name: 'reserveUsd',
      label: 'Liquidation reserve',
      description: 'USDC the bot can deploy per liquidation.',
      defaultValue: 500,
      min: 100,
      max: 5000,
      step: 100,
      unit: 'USD',
      prominence: 'primary',
    },
    {
      kind: 'range',
      name: 'healthFactorTrigger',
      label: 'Health trigger',
      description: 'Account health factor where the bot attempts liquidation.',
      defaultValue: 1.02,
      min: 0.95,
      max: 1.1,
      step: 0.01,
      prominence: 'standard',
    },
    {
      kind: 'range',
      name: 'minDiscountBps',
      label: 'Minimum discount',
      description: 'Net discount required after fees and slippage.',
      defaultValue: 150,
      min: 25,
      max: 500,
      step: 25,
      unit: 'bps',
      prominence: 'standard',
    },
    {
      kind: 'text',
      name: 'debtAsset',
      label: 'Debt asset',
      description: 'Borrow asset the bot watches for liquidation.',
      defaultValue: 'auto',
      placeholder: 'auto',
      suggestions: ['auto', 'USDC', 'SOL', 'BONK', 'JUP', 'PYTH'],
      prominence: 'standard',
    },
    {
      kind: 'range',
      name: 'maxSlippageBps',
      label: 'Max slippage',
      description: 'Largest Jupiter swap slippage allowed before skipping.',
      defaultValue: 75,
      min: 10,
      max: 300,
      step: 5,
      unit: 'bps',
      prominence: 'advanced',
    },
  ],
  setup: [
    'Connect or fund your Solana wallet with USDC and a small SOL fee balance.',
    'Choose the debt asset or leave auto to scan common MarginFi borrows.',
    'Set reserve size, health trigger, and minimum discount.',
    'Activate and review the first liquidation before raising size.',
  ],
  example: 'Use a $500 reserve, liquidate below 1.02 health factor, and require 150 bps net discount.',
  commands: [
    { name: 'activate', description: 'start monitoring and executing eligible liquidations' },
    { name: 'status', description: 'show watched accounts, attempts, fills, and realized PnL' },
    { name: 'pause', description: 'stop new liquidation attempts while keeping monitoring visible' },
    { name: 'close', description: 'cancel pending attempts and return idle reserve to wallet' },
  ],
  footnote:
    'Liquidations compete on speed and fees. Start small and keep enough SOL for priority transactions.',
};
```

## Preview Entries

```ts
reserveUsd: (v) => `Bot can deploy up to $${Number(v).toFixed(0)} per liquidation`,
healthFactorTrigger: (v) => `Attempts liquidation when account health drops below ${v}`,
minDiscountBps: (v) => `Requires at least ${v} bps net discount after fees`,
debtAsset: (v) => {
  const s = String(v);
  if (s === 'auto' || s.trim() === '') {
    return 'Scans common MarginFi borrow assets automatically';
  }
  return `Watching ${s.toUpperCase()} borrow positions`;
},
maxSlippageBps: (v) => `Skips Jupiter routes above ${v} bps slippage`,
```

## What This Example Surfaces

Two-protocol edges need judgment. If a MarginFi liquidation plus Jupiter swap is one economic event, keep Jupiter in `pnlRealization`; if the swap is optional or delayed, make it a `path[]` step and use MarginFi as the edge.

Icon semantics are intentionally broad. `coin` is the only semantic hard requirement because it drives profit categorization.
