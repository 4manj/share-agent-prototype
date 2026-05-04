# Two-Protocol Linear Chain

Use this when two distinct venues do user-visible work, such as liquidate on MarginFi then swap on Jupiter.

## Two Path Steps vs One Edge

Model two path steps when both protocols perform separate actions before value is realized:

```text
Wallet -> Venue A action -> Venue B action -> Edge -> Wallet
```

Model one step plus a swap inside `pnlRealization` when the second protocol is how the edge is settled:

```text
Wallet -> Venue A action -> pnlRealization on Venue B -> Wallet
```

Tie-breaker: if users would ask "did the swap clear?" to know profit, put the swap service in `pnlRealization`. If users would inspect the second venue as a separate workflow, make it a `path[]` step.

## Protocol Ordering

Walk the money flow and order `protocols[]` by encounter order, with one caveat: the first protocol becomes the hero badge in `SharePageHero` (`const primaryProtocol = agent.protocols[0]` at `src/components/sections/share-page-hero.tsx:63`). If you want a specific hero badge, put that protocol first.

Each step's `service.name` should match one `protocols[].name` when possible. This makes the node headers, trust strip, and artifact card feel cohesive.

## Mini Example: MarginFi Liquidator

- `protocols[]`: MarginFi, Jupiter, Solana, USDC.
- `path[0]`: Monitor account health.
- `path[1]`: MarginFi repay/seize action.
- `pnlRealization`: Jupiter swaps seized collateral to USDC and realizes net edge.
- `capitalOut`: Suzi Wallet receives USDC.

```ts
pnlRealization: {
  label: 'Discount capture',
  icon: 'coin',
  service: { name: 'Jupiter', tone: 'green' },
  metric: '~$18 edge',
  prose: ['Swap seized collateral. Capture ', { kind: 'pill', value: '~$18', accent: true }, ' net edge.'],
}
```

## Common Errors

- Making both protocols fight for "Edge." Current linear model only has one `pnlRealization`.
- Forgetting the first protocol is the hero badge.
- Using a `service.name` not present in `protocols[]`, making the trust strip feel unrelated.
- Splitting transaction plumbing into nodes.
