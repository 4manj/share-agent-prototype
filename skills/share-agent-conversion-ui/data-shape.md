# Data Shape

Load this for any fixture work. `src/data/agents.ts` is the type source of truth; `src/data/lever-previews.ts` holds preview functions.

## Types

```ts
export type LeverProminence = 'primary' | 'standard' | 'advanced';

type LeverBase = {
  name: string;
  label: string;
  description: string;
  prominence?: LeverProminence;
};

export type RangeLever = LeverBase & {
  kind: 'range';
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
};

export type EnumLever = LeverBase & {
  kind: 'enum';
  defaultValue: string;
  options: { value: string; label: string }[];
  recommendedValue?: string;
};

export type TextLever = LeverBase & {
  kind: 'text';
  defaultValue: string;
  placeholder?: string;
  suggestions?: string[];
};

export type Lever = RangeLever | EnumLever | TextLever;

export type ProseToken = string | { kind: 'pill'; value: string; accent?: boolean };

export type MoneyFlowStep = {
  label: string;
  detail: string;
  metric: string;
  icon: 'wallet' | 'split' | 'wave' | 'coin' | 'layers' | 'arrow-down';
  service: {
    name: string;
    tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow';
  };
  prose: ProseToken[];
};

export type Protocol = {
  name: string;
  symbol: string;
  tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow' | 'red';
};

export type SharedAgent = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sharer: { handle: string; wallet: string; avatarTone: 'pink' | 'blue' | 'purple' | 'green' };
  version: number;
  updatedAt: string;
  clones: number;
  lastSuccessfulRun: string;
  sharerAgentCount: number;
  protocols: Protocol[];
  moneyFlow: {
    capitalIn: MoneyFlowStep;
    path: MoneyFlowStep[];
    pnlRealization: MoneyFlowStep;
    capitalOut: MoneyFlowStep;
  };
  levers: Lever[];
  setup: string[];
  example: string;
  commands: { name: string; description: string }[];
  footnote: string;
};
```

## RSC Gotcha

`AGENTS` must stay JSON-serializable. Do not put functions, `Date`, `Map`, class instances, JSX, React components, callbacks, or derived closures inside fixtures.

Live preview functions live separately:

```ts
// src/data/lever-previews.ts
export const LEVER_PREVIEWS: Record<string, (value: number | string) => string> = {
  leverName: (v) => `Preview for ${v}`,
};
```

`LeverRow` looks up previews by `lever.name`. Missing preview entries are allowed; the row simply omits preview copy.

## Minimal Fixture Checklist

- Add a unique kebab-case key to `AGENTS`.
- `slug` must match the key.
- `moneyFlow.pnlRealization.icon` must be `'coin'` for the current categorizer to mark it as the Edge.
- Range defaults must be numbers inside `[min,max]` and aligned to `step`.
- Enum defaults must be one of `options[].value`.
- Text defaults and suggestions are strings.
- `protocols[]` is manual. See `scenarios/prioritize-protocols.md` for ordering.
