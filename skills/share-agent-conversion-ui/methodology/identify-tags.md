# Identify The Three Tags

Use this before writing UI fields. The current renderer infers visible categories from position and icon, but contributors should first identify the real product story: `Capital in`, `Edge`, `Capital out`.

## Questions

1. Capital in: Where does the user's money first leave wallet/idle balance and become committed?
2. Edge: Where is gain/loss decided, captured, or made irreversible?
3. Capital out: Where does realized value come back to rest?

Everything between capital-in and edge is usually `path[]`. Everything after edge is usually folded into `capitalOut`, unless another service performs user-visible work.

## Code Reconciliation

`MoneyFlowDiagram` flattens:

```ts
[capitalIn, ...path, pnlRealization, capitalOut]
```

Then `categoryFor(index, total, icon)` assigns:

- first node -> `entry`
- last node -> `exit`
- middle `icon === 'coin'` -> `profit`
- all other middle nodes -> `transit`

So the authored edge must be a middle node and use `icon: 'coin'`. The UI does not inspect `label`.

## Shipped Examples

Polymarket BTC Bot:

- Capital in: USDC from `Suzi Wallet`, metric `$2 per side`, prose `Spend $2 USDC per side`.
- Edge: `Profit realization` on `Polymarket`; not `Wait for drift`. The irreversible moment is selling the winning leg.
- Capital out: realized `$2.46 USDC` returns to `Suzi Wallet`.

Stealth Sell DLMM:

- Capital in: `100 JTO` from `Suzi Wallet`.
- Edge: aggregate drain from token to USDC as bins convert; modeled as one `pnlRealization` node with metric `0% -> 95% drained`.
- Capital out: remaining liquidity and USDC pulled back to `Suzi Wallet`.

## Flowchart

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
