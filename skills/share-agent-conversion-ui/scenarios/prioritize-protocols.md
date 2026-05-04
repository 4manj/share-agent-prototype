# Prioritize Protocols

Use this when `protocols[]` ordering is unclear.

## Rules

1. First entry becomes the hero primary-protocol badge. `SharePageHero` reads `const primaryProtocol = agent.protocols[0]` at `src/components/sections/share-page-hero.tsx:63`.
2. Otherwise order by encounter order in money flow.
3. Venue before token: `Polymarket -> USDC`, not `USDC -> Polymarket`.
4. Chain is its own entry only if multi-chain or integral to the strategy. Solana appears in Stealth Sell because the SPL token/DLMM context matters.
5. More protocol pills are more complete but busier. Fewer are cleaner but lose fidelity.

## Decision Table

| Situation | First protocol |
|---|---|
| Agent is known by venue | Venue |
| Agent is known by chain | Chain |
| Agent chains two venues | First user-visible venue, unless second venue is the product identity |
| Token strategy on one venue | Venue first, token later |
| Multi-chain bridge / arb | Chain or bridge protocol first, whichever is the user-facing action |

## Shipped Ordering

Polymarket BTC Bot:

```ts
protocols: [
  { name: 'Polymarket', symbol: 'P', tone: 'purple' },
  { name: 'USDC', symbol: '$', tone: 'green' },
]
```

Stealth Sell:

```ts
protocols: [
  { name: 'Meteora DLMM', symbol: 'M', tone: 'pink' },
  { name: 'Solana', symbol: 'S', tone: 'sky' },
  { name: 'USDC', symbol: '$', tone: 'green' },
]
```

## Pitfalls

- Duplicate `protocol.name` values cause React key collisions in `ProtocolIconStrip` (`key={protocol.name}` at `src/components/atoms/protocol-icon-strip.tsx:54`).
- Unknown symbols fall back to text, so keep symbols short.
- `service.name` can be `Monitor` or `Suzi Wallet` without appearing in `protocols[]`; external venues should usually appear.
