# Visual Conventions

Use this when reviewing whether a new fixture will feel native in the existing UI.

## Separators

Default separator stroke is `border-stroke-soft-200/40`. Keep new row/card separators at that weight unless a nearby component already uses a stronger token.

## Agent Avatar

Agent avatars are brand-tinted squares, not CDN logos:

- background: `bg-primary-base/15`
- border: `border-primary-base/30`
- text: serif initial
- sizes: hero `2xl`, artifact `xl`, listing `lg`

Only protocol/service icons may use generated initials or fallback symbols.

## Inline Pill Chrome

Default value-pill chrome:

```txt
rounded-md bg-bg-soft-200 px-1.5 py-0.5 font-mono text-[12px] font-medium tabular-nums
```

Accent pills use the node category palette. Put values in pills, not generic concepts. Current fixtures sometimes pill concepts such as `YES`, `NO`, and `USDC`; that is allowed for continuity but should not become the default.

## Money-Flow Palette

The renderer category palette is semantic:

- entry: yellow / mustard
- profit: green
- exit: blue
- transit: neutral

The category is not stored in the data. It is inferred by `categoryFor(index, total, icon)`, so the edge node must use `icon: 'coin'`.

## Control State

Desired state language is single-axis: tint the border for modified/focused states, avoid background shifts plus stacked rings.

Current implementation:

- `LeverStepper`, `LeverComboBox`, and plain text input follow the border-tint pattern.
- `LeverSegmented` diverges: selected items use a background and inset shadow, and focus uses a ring. Treat this as a known inconsistency to unify later, not as a pattern to copy.

## Modified-State Language

`LeverRow` detects modification with `value !== lever.defaultValue`. When modified, the reset affordance is a clickable text link:

```txt
reset to default X
```

It uses `text-primary-base/70`, no refresh icon, and reserves layout space while toggling visibility by opacity on hover/focus-within.

## Share Route Layout

The share modal currently uses `px-6 pb-6` on the scroll container and `lg:grid-cols-[1fr_35%] items-stretch` for money flow plus sidebar. The prompt's older `pl-6 pr-[60px] pb-6` padding is stale.
