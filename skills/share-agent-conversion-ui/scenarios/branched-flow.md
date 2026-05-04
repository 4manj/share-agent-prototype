# Branched Flow

The current fixture model is linear. The canvas mechanics are close to graph-ready, but data does not yet support branches directly.

## Branch Shapes

- Decision branch: if X -> path A, else -> path B.
- Parallel paths: concurrent fills across venues.
- Multi-output: realized capital splits into wallet + vault + reinvestment.
- Multi-input: multiple capital sources feed one strategy.

## V1 Workaround

Pick the dominant path. Fold alternates into `prose` or `detail`.

Example: if liquidation succeeds -> profit; else -> cancel and keep reserve.

Current linear model:

- `path[0]`: Watch health.
- `path[1]`: Repay debt.
- `pnlRealization`: Swap seized collateral and capture edge.
- `capitalOut.detail`: mention failed routes leave reserve undeployed.

## Graph Data Proposal

```ts
type MoneyFlowGraph = {
  nodes: Array<MoneyFlowStep & {
    id: string;
    category: 'entry' | 'transit' | 'profit' | 'exit';
    layout?: { x?: number; y?: number };
  }>;
  edges: Array<{ from: string; to: string; accent?: boolean; label?: string }>;
};
```

## Renderer Deltas

In `money-flow-diagram.tsx`:

- Replace linear `steps = [capitalIn, ...path, pnlRealization, capitalOut]` with `nodes` and `edges`.
- Keep a legacy `toLinearGraph()` adapter for old fixtures.
- Replace `categoryFor(index,total,icon)` with explicit `node.category`.
- Store refs by `node.id`, not array index.
- Store offsets by `node.id`.
- Reset offsets in `fit()` by node id; if layouts are authored, reset to authored layout.
- Replace the connector loop over adjacent wrappers with `edges.map`.
- Include `{ accent, label }` in connector path state.
- Replace hardcoded connector accent `i === 2` with `edge.accent`.
- Map nodes by id and render `<DiagramNode step={node} category={node.category} />`.
- Use a stable graph version in `useLayoutEffect` deps; avoid freshly created edge arrays.
- For true graph layouts, switch from flex row to positioned canvas and explicit bounds.

## Pitfalls

1. `categoryFor(index,total,icon)` presumes a line. Graph nodes need explicit `category`.
2. `fit()` uses `content.scrollWidth/scrollHeight`; absolute nodes need explicit container bounds.
3. Pan/zoom clamp uses content dimensions; dragged nodes outside bounds can drift.
4. First-pill auto-accent assumes deterministic entry/profit/exit categories; graphs can have several.
5. Current connectors are straight SVG `<line>` segments; overlapping branches may need orthogonal routing.
6. `FIT_PADDING` and `PAN_EDGE_PADDING` were tuned for a linear row.

## Proper Graph Example

Liquidation branch:

```ts
nodes: [
  { id: 'reserve', category: 'entry', ...capitalIn },
  { id: 'repay', category: 'transit', ...repayDebt },
  { id: 'profit', category: 'profit', ...swapCollateral },
  { id: 'cancel', category: 'exit', ...returnReserve },
  { id: 'wallet', category: 'exit', ...capitalOut },
],
edges: [
  { from: 'reserve', to: 'repay' },
  { from: 'repay', to: 'profit', accent: true, label: 'liquidation succeeds' },
  { from: 'repay', to: 'cancel', label: 'route fails' },
  { from: 'profit', to: 'wallet' },
]
```
