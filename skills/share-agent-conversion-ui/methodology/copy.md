# Copy Rules

Use this when writing `tagline`, agent `description`, lever copy, and money-flow node text.

## Voice By Field

| Field | Rule | Example |
|---|---|---|
| Agent `tagline` | One-line recipient hook; current fixtures are 14 words | `Arbitrage bot — buys both sides of BTC markets, exits the winner at a profit.` |
| Agent `description` | 60-105 words; strategy, mechanism, outcome, safety rails | BTC description explains scan, entry, threshold exit, sizing, liquidity pause. |
| Lever `label` | Human sentence case | `Capital per leg`, not `buyAmountPerSide`. |
| Lever `description` | Plain English, usually one sentence | `How far the winning leg must move before the bot sells.` |
| Step `metric` | 2-4 word headline value | `$2 per side`, `~$0.46 edge`. |
| Step `prose` | Compact sentence with value pills | `Hold flat until spread crosses +5% threshold.` |
| Step `detail` | Hover explanation, 1-3 short sentences | Explain mechanism; do not repeat prose. |

## Agent Description Structure

1. What the bot does.
2. How it works.
3. What the user gets.
4. Safety rails or limits.

## Step Copy Mapping

Input: "The bot waits until one side moves enough to sell profitably."

```ts
label: 'Wait for drift',
metric: '+5% threshold',
prose: ['Hold flat until spread crosses ', { kind: 'pill', value: '+5%' }, ' threshold.'],
detail: 'The position sits flat. The bot watches the spread between the two legs and waits for one to cross the profit threshold.',
```

Input: "As bins get crossed, token gradually becomes USDC; track drain until 95%."

```ts
label: 'Profit realization',
metric: '0% → 95% drained',
prose: ['Position drains from ', { kind: 'pill', value: '0%' }, ' to ', { kind: 'pill', value: '95%', accent: true }, ' as price climbs through range.'],
detail: 'USDC accumulates inside the position bin-by-bin. The bot tracks drain progress as a percentage of your starting size.',
```

## Operational Copy

- `setup`: 3-5 ordered actions.
- `example`: one realistic run sentence.
- `commands`: real agent verbs and short outcomes.
- `footnote`: main limitation, caveat, or best-use condition.
