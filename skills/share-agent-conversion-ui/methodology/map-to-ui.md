# Map Money Flow To UI

Use this when filling each `MoneyFlowStep`. Current renderer behavior is code-specific; these fields are not all equally visible.

| Field | Current UI behavior | Authoring rule |
|---|---|---|
| `label` | Data label; used in React key, not visible node heading | 2-4 words naming the action. |
| `service.name` | Rendered in node header text | Use the wallet, venue, protocol, or monitor doing the work. |
| `service.tone` | Passed to `ServiceLogo`, then ignored with `void tone` | Keep legal and semantic for future styling. |
| `icon` | Used by `categoryFor`; `iconMap` exists but is not rendered | Use `coin` only for the edge. Other legal icons: `wallet`, `split`, `wave`, `layers`, `arrow-down`. |
| `metric` | Rendered only for `category === 'profit'` | Keep one short scan value; put non-profit key values in `prose` pills. |
| `prose` | Rendered by `ProseRenderer` in the node body | One compact sentence with 1-2 value pills. |
| `detail` | Hover/focus card below the node | 1-3 short sentences. Plain string only. |

## ProseToken Rules

- Use pills for values: `$2`, `+5%`, `100 JTO`, `~$0.46`.
- Concepts as pills are borderline. Shipped BTC uses `YES`, `NO`, `$1 par`; only do this for market terms users compare directly.
- First pill in entry/profit/exit auto-accents. Put the headline pill first or mark the intended pill with `accent: true`.
- In transit nodes, accent color is not applied.

## Field Examples

BTC edge:

```ts
{
  label: 'Profit realization',
  metric: '~$0.46 edge',
  icon: 'coin',
  service: { name: 'Polymarket', tone: 'pink' },
  prose: ['Sell winning leg at market. Captures ', { kind: 'pill', value: '~$0.46', accent: true }, ' edge per pair.'],
}
```

DLMM LP entry:

```ts
{
  label: 'Deposit as sell-side LP',
  metric: 'range +2% to +15%',
  icon: 'layers',
  service: { name: 'Meteora DLMM', tone: 'pink' },
  prose: ['Open one-sided LP across ', { kind: 'pill', value: '+2% to +15%' }, ' range above spot price.'],
}
```
