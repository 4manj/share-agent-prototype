# Decompose Money Flow

Use this after identifying the three tags. `path[]` explains the mechanism between `capitalIn` and `pnlRealization`.

## Granularity Rules

- 1-3 `path[]` steps is the normal range.
- 0 steps usually means the agent's mechanism is hidden.
- 4+ steps usually means implementation internals leaked into the UI.
- One step = one thing one service does.
- Wait/monitor states are valid when time or threshold crossing is part of the strategy.
- Do not split atomic actions from the user's point of view. Example: buy YES + buy NO is one Polymarket entry step.
- Fold guardrails into `detail` unless the guardrail is the actual product value.

## Worked Decompositions

Polymarket BTC Bot:

- `capitalIn`: USDC budget leaves Suzi Wallet.
- `path[0]`: Polymarket buys both sides as one atomic entry.
- `path[1]`: Monitor waits for drift above threshold.
- `pnlRealization`: Polymarket sells the winning leg.
- `capitalOut`: USDC returns to Suzi Wallet.

Stealth Sell DLMM:

- `capitalIn`: SPL token leaves Suzi Wallet.
- `path[0]`: Meteora DLMM opens sell-side LP across range.
- `path[1]`: Monitor explains bin-by-bin drift and auto-swaps.
- `pnlRealization`: aggregate drain from token to USDC.
- `capitalOut`: liquidity and USDC return to Suzi Wallet.

## Judgment Calls

If a step spans two protocols, ask where value becomes realized:

- If venue A creates a position and venue B merely settles the edge, fold B into `pnlRealization`.
- If venue B performs a separately understandable user action, make it its own `path[]` step.
- If both are valid, choose the simpler story and explain the secondary protocol in `detail`.

For multi-protocol chains, also read `../scenarios/two-protocol.md`.
