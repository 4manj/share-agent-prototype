# Levers

Use this to choose which values become configurable and which control renders.

## Include/Exclude Rubric

A value becomes a lever if a sensible user may set it differently before import.

Ask:

1. Tunable principle: user preference or hardcoded bot logic?
2. Cardinality: how many sensible values exist?
3. Bounds: hard min/max or safe range?
4. Stakes: does it materially change risk, reward, capital, scope, or plumbing?

Do not expose internal constants unless the product is explicitly for expert operators.

## Control Decision Tree

```text
1. Numeric with bounded min/max?
   -> kind: 'range' (LeverStepper)
2. Small fixed set, ideally <=4 options?
   -> kind: 'enum' (LeverSegmented)
3. Text where common values exist but custom input is allowed?
   -> kind: 'text' with suggestions (LeverComboBox)
4. Otherwise free text
   -> kind: 'text' plain input
```

## Prominence

- `primary`: money knob or object knob the user tweaks first.
- `standard`: useful strategy knobs to review.
- `advanced`: plumbing or expert safety thresholds.
- Missing prominence is visible like standard; do not omit by accident.

## Shipped Traces

Polymarket BTC Bot:

- `buyAmountPerSide`: range, primary, `$0.5-$10`, `step 0.5`, money knob.
- `profitThresholdPercent`: range, standard, `2-10%`, risk/reward.
- `marketIds`: text with suggestions, standard, presets plus custom.
- `signatureType`: enum `0/1/2`, advanced, CLOB wallet plumbing. No preview entry.

Stealth Sell DLMM:

- `token`: text with suggestions, primary, asset object.
- `amount`: text with suggestions, primary, size object; supports `all`, percents, exact text.
- `rangeStartPercent`: range, standard, sell start.
- `rangeEndPercent`: range, standard, sell finish / drain speed.
- `autoCloseAtDrain`: range, advanced, cleanup threshold.

## Preview Functions

Preview functions live in `src/data/lever-previews.ts` and are keyed by `lever.name`.

Defensive patterns:

```ts
amount: (v) => {
  const s = String(v);
  return s === 'all' || s.trim() === '' ? 'Drains the entire position' : `Selling ${s}`;
}
```

Use `Number(v)` only for range values you control.
