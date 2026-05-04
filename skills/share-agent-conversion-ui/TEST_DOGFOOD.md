# Dogfood test - MarginFi liquidation bot

## 1. Plain-English description

A backend engineer wants to share a MarginFi liquidation bot. The agent watches MarginFi borrow accounts on Solana and computes each account's health factor from collateral value, borrow value, oracle prices, and liquidation thresholds. When an account drops below a configured health-factor trigger, the bot repays part of the borrow with the user's USDC reserve, receives discounted collateral from the account, then immediately swaps that collateral back to USDC through Jupiter. The strategy's edge is the liquidation discount minus swap cost, priority fee, and slippage.

The bot should only deploy a capped amount per liquidation. It should skip accounts where estimated discount is too small, where Jupiter route slippage is too wide, or where priority fees erase the expected profit. It keeps a small SOL balance for transaction fees and can pause when oracle prices look stale. The user should be able to choose reserve size, health-factor trigger, minimum discount, target debt asset, and an advanced max-slippage value.

After a successful liquidation and collateral swap, realized USDC returns to the user's Suzi wallet. The bot reports which account was liquidated, how much debt was repaid, what collateral was seized, and net USDC profit after fees. If the swap route fails or health recovers before execution, the bot cancels the attempt and keeps the reserve in the wallet.

## 2. Methodology trace

### A. Identify the three tags

Capital in: USDC first leaves the user's Suzi wallet when the bot repays unhealthy debt on MarginFi. The methodology question is "Where does the user's money first leave their wallet or idle balance and become committed to the strategy?" Here the commitment is not monitoring; it is the repay leg of liquidation.

Edge: the edge is the successful liquidation plus collateral realization. The gain/loss is not decided when an account becomes unhealthy; that is only eligibility. It is decided when the bot repays debt, receives discounted collateral, and swaps the seized collateral through Jupiter into USDC. This is slightly distributed, so I model it as one aggregate edge node: "Discount capture."

Capital out: realized USDC comes back to rest in the Suzi wallet after the Jupiter swap settles. The intermediate collateral asset is not capital out because it is still inside the liquidation path and not the desired resting state.

### B. Break down the money flow

`path[]` steps:

- `path[0]`: "Watch health" - monitoring accounts is a valid wait/monitor step because time and threshold crossing are core to the strategy.
- `path[1]`: "Repay debt" - MarginFi receives the user's USDC reserve and transfers discounted collateral. This is one service doing one user-visible action.
- I did not split "repay borrow" and "receive collateral" into separate nodes because they are atomic from the user's point of view: a liquidation action.
- I did not add a separate "check oracle freshness" or "estimate route" node because those are guardrails and belong in `detail`/agent description.

Judgment call: Jupiter swap could be a separate `path[]` step, but I folded the swap into `pnlRealization` because the edge is the discount net of swap cost. The skill says distributed edges should become one aggregate edge node instead of micro-events.

### C. Map money flow -> UI

Capital in:

- `service.name`: `Suzi Wallet`
- `icon`: `wallet`
- `metric`: `$500 reserve`
- `prose`: `['Deploy up to ', { kind: 'pill', value: '$500' }, ' USDC per liquidation.']`
- `detail`: `USDC stays in your Suzi wallet until an eligible MarginFi account crosses the trigger. The bot only deploys up to the configured reserve per liquidation.`

Path step 0:

- `service.name`: `Monitor`
- `icon`: `wave`
- `metric`: `HF < 1.02`
- `prose`: `['Watch accounts below ', { kind: 'pill', value: '1.02 HF' }, '.']`
- `detail`: `The bot scans MarginFi borrow accounts, oracle prices, and liquidation thresholds. It skips stale oracles and accounts where expected profit is too small.`

Path step 1:

- `service.name`: `MarginFi`
- `icon`: `split`
- `metric`: `repay USDC`
- `prose`: `['Repay debt and receive ', { kind: 'pill', value: 'discounted collateral' }, '.']`
- `detail`: `When an account qualifies, the bot repays part of the borrow and receives collateral at the protocol liquidation discount. This is the atomic liquidation action.`

Edge:

- `service.name`: `Jupiter`
- `icon`: `coin`
- `metric`: `~$18 edge`
- `prose`: `['Swap seized collateral. Capture ', { kind: 'pill', value: '~$18', accent: true }, ' net edge.']`
- `detail`: `The edge is realized after seized collateral is swapped back to USDC. The bot subtracts swap slippage, priority fee, and repay cost before counting profit.`

Capital out:

- `service.name`: `Suzi Wallet`
- `icon`: `wallet`
- `metric`: `$518 USDC`
- `prose`: `['Return realized ', { kind: 'pill', value: '$518 USDC', accent: true }, ' to wallet.']`
- `detail`: `After the swap settles, principal and net liquidation profit return to your Suzi wallet. Failed routes leave the reserve undeployed.`

Note from the skill: `metric` only renders for the `profit` node today, so I put important capital-in and capital-out amounts in `prose` pills.

### D. Identify changeable values

Plausible values:

- `reserveUsd`: include. Tunable money knob; bounded; high stakes because it controls capital at risk.
- `healthFactorTrigger`: include. Tunable strategy trigger; bounded numeric; high stakes because lower trigger is more selective and higher trigger competes earlier.
- `minDiscountBps`: include. Tunable minimum edge; bounded numeric; high stakes because it protects against fee/slippage.
- `debtAsset`: include. Scope knob; small-ish common set plus custom token possible. A user may only want USDC/SOL/BONK debt markets.
- `maxSlippageBps`: include as advanced. It changes execution safety but most users should not touch it.
- `priorityFeeLamports`: exclude for this fixture. It is plumbing and should be handled by bot estimation unless this becomes an expert bot.
- `oracleMaxAgeSeconds`: exclude. It is a safety guardrail; exposing it invites bad configurations.
- `pollIntervalMs`: exclude. It is implementation detail.
- `jupiterRouteMode`: exclude. It is plumbing unless route choice becomes product-facing.

### E. Pick the control type

- `reserveUsd`: numeric with bounded min/max -> `kind: 'range'`, `LeverStepper`, primary.
- `healthFactorTrigger`: numeric with bounded min/max -> `kind: 'range'`, `LeverStepper`, standard.
- `minDiscountBps`: numeric with bounded min/max -> `kind: 'range'`, `LeverStepper`, standard.
- `debtAsset`: common values but custom allowed -> `kind: 'text'` with `suggestions`, `LeverComboBox`, standard.
- `maxSlippageBps`: numeric with bounded min/max -> `kind: 'range'`, `LeverStepper`, advanced.

Ambiguity: `debtAsset` could be `enum` if the backend only supports a fixed asset set. The plain-English description says target debt asset and common markets, not a closed set, so I chose text with suggestions.

### F. Write the copy

Agent `tagline`:

`Liquidates unhealthy MarginFi accounts, swaps seized collateral, and returns USDC profit.`

Word count: 10. This is shorter than the 14-word examples, but still one-line and recipient-facing. The skill gave examples, not a hard minimum.

Agent `description`:

`This agent watches MarginFi borrow accounts for health factors below your trigger. When a liquidation is eligible, it repays part of the debt with your configured USDC reserve, receives discounted collateral, and routes that collateral through Jupiter back into USDC. The bot only enters when estimated discount clears swap slippage, priority fees, and your minimum edge threshold. Realized principal plus profit returns to your Suzi wallet after each settled liquidation.`

Word count: about 69 words.

Lever copy:

- `reserveUsd`: label `Liquidation reserve`; description `USDC the bot can deploy per liquidation.`
- `healthFactorTrigger`: label `Health trigger`; description `Account health factor where the bot attempts liquidation.`
- `minDiscountBps`: label `Minimum discount`; description `Net discount required after fees and slippage.`
- `debtAsset`: label `Debt asset`; description `Borrow asset the bot watches for liquidation.`
- `maxSlippageBps`: label `Max slippage`; description `Largest Jupiter swap slippage allowed before skipping.`

Operational copy:

- `setup`:
  - `Connect or fund your Solana wallet with USDC and a small SOL fee balance.`
  - `Choose the debt asset or leave auto to scan common MarginFi borrows.`
  - `Set reserve size, health trigger, and minimum discount.`
  - `Activate and review the first liquidation before raising size.`
- `example`: `Use a $500 reserve, liquidate below 1.02 health factor, and require 150 bps net discount.`
- `commands`:
  - `activate`: `start monitoring and executing eligible liquidations`
  - `status`: `show watched accounts, attempts, fills, and realized PnL`
  - `pause`: `stop new liquidation attempts while keeping monitoring visible`
  - `close`: `cancel pending attempts and return idle reserve to wallet`
- `footnote`: `Liquidations compete on speed and fees. Start small and keep enough SOL for priority transactions.`

### G. Assemble the fixture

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
        prose: [
          'Repay debt and receive ',
          { kind: 'pill', value: 'discounted collateral' },
          '.',
        ],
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
      prose: [
        'Return realized ',
        { kind: 'pill', value: '$518 USDC', accent: true },
        ' to wallet.',
      ],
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

`LEVER_PREVIEWS` entries:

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

## 3. Self-grade

### Type-check

Manual type-check pass:

- `SharedAgent`: all required top-level fields are present.
- `sharer.avatarTone`: used `purple`, which is legal.
- `Protocol.tone`: used `purple`, `green`, `sky`, `green`, all legal. I guessed `MarginFi` as `purple` because the skill lists legal tones but does not define protocol-specific tone choices.
- `MoneyFlowStep.icon`: used `wallet`, `wave`, `split`, `coin`, `wallet`, all legal. `pnlRealization.icon = 'coin'`, so the categorizer will mark it as `profit`.
- `MoneyFlowStep.service.tone`: used `green`, `blue`, `purple`, `green`, `green`, all legal.
- `ProseToken`: every prose array contains only strings or `{ kind: 'pill'; value; accent? }` objects.
- `Lever`: range levers have `defaultValue`, `min`, `max`, `step`, optional `unit`; text lever has `defaultValue`, `placeholder`, `suggestions`; all `prominence` values are legal.
- `LEVER_PREVIEWS`: all keys match lever names and functions accept `number | string` by converting where needed.

### Methodology coverage (per-section ratings)

- A. Identify the three tags: 5/5. The questions cleanly separated monitoring, liquidation execution, and resting USDC.
- B. Break down the money flow: 4/5. The 1-3 path-step rule helped. The skill did not fully settle whether Jupiter swap should be its own path step or the edge node, but the distributed-edge guidance was enough.
- C. Map money flow to UI: 5/5. The warning that metrics only render on profit nodes prevented me from relying on capital-in/capital-out metrics.
- D. Identify changeable values: 5/5. The tunability/cardinality/bounds/stakes rubric made include/exclude decisions straightforward.
- E. Pick the control type: 4/5. The decision tree worked. `debtAsset` was ambiguous between enum and text suggestions because backend support could be fixed or open-ended.
- F. Write the copy: 4/5. The voice rules were useful. I had to decide whether a 10-word tagline was acceptable because the skill gives current examples, not a hard range.
- G. Assemble the fixture: 5/5. The worked example and schema were enough to produce a complete object without looking at the existing fixtures.

### Gaps in the skill (actionable list)

- Section B says distributed edges should become one aggregate edge node, but it does not provide a tie-breaker for "swap as path step" vs "swap as edge service" when the edge spans two protocols.
- Section C lists legal icons but does not explain semantic icon choice beyond `coin`. I had to infer that `split` could represent repay/receive.
- Section D says to exclude plumbing, but liquidation bots are fee-race systems where priority fee can be a strategy knob. The skill could define when a plumbing value becomes product-facing.
- Section E says fixed small sets should use enum and common-custom values should use text suggestions, but it does not say how to decide when backend support is fixed but future support may expand.
- Section F gives example word counts from current fixtures but no hard recommended range after the correction. I had to accept a shorter tagline by judgment.
- Protocol tone choices are legal enum values, but the skill does not provide a mapping strategy for new protocols.

### Time

Approximate time: 45 minutes.

### Confidence

Confidence: 86/100. A contributor with no other context could produce a credible fixture using only the skill, but they would still need judgment on multi-protocol edge attribution, icon semantics, and protocol tone selection.
