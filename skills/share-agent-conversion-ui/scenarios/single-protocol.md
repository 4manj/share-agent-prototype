# Single-Protocol Agent

Use this for agents touching one core venue plus the user's wallet. This is the default path.

## Layout

```text
Suzi Wallet -> 1-2 venue/monitor steps -> Edge on same venue -> Suzi Wallet
```

Typical `protocols[]`:

1. Main venue/protocol
2. Chain if integral or user-facing
3. Settlement token

Wallet is represented in money-flow service headers, not usually in `protocols[]`.

## Ordering

Order protocols by encounter order from the money flow, but put the identity-defining venue first when it is the product's main signal. Shipped Polymarket BTC Bot uses `Polymarket` before `USDC`.

## Existing Fixture Fit

Polymarket BTC Bot is effectively single-protocol: Suzi Wallet funds Polymarket, monitor waits, Polymarket sells the winner, USDC returns. CLOB is infrastructure under Polymarket, not a separate protocol pill.

## Mini Example: Jupiter Swap Agent

Plain behavior: swap SOL to USDC when price crosses a target.

- Capital in: SOL from Suzi Wallet.
- `path[0]`: Monitor waits for target price.
- Edge: Jupiter executes swap and decides realized output.
- Capital out: USDC returns to Suzi Wallet.

```ts
protocols: [
  { name: 'Jupiter', symbol: 'J', tone: 'green' },
  { name: 'Solana', symbol: 'S', tone: 'sky' },
  { name: 'USDC', symbol: '$', tone: 'green' },
]
```

## Common Errors

- Adding every dependency as a protocol. Keep CLOB/indexer/oracle out unless users understand it as a dependency.
- Creating separate micro-steps for quote, sign, submit, confirm. Fold into `detail`.
- Putting token first in `protocols[]` when the venue is the agent identity.
- Using `metric` as the only capital amount. Non-profit metrics are data-only today; put key amounts in `prose`.
