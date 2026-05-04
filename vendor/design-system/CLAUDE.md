# @suzi/design-system

UI component library built on Radix UI + Tailwind CSS (shadcn/ui pattern).

## Structure

```
src/
├── components/            # 25+ base components (Radix UI wrappers)
│   ├── accordion/
│   ├── avatar/            # Avatar + AvatarGroup (tv, slots: root/image/indicator)
│   ├── background/        # ScanlinesBg (SVG pattern overlay)
│   ├── badge/             # Badge (tv, slots: root/icon/dot)
│   ├── button/            # Button + ButtonGroup (tv, slots: root/icon)
│   ├── card/              # Card + variant (CVA)
│   ├── command/
│   ├── dialog/            # Dialog + DialogContent variant (auth)
│   ├── dropdown-menu/     # DropdownMenu + MenuItem intent (danger)
│   ├── input/             # Input + variant (CVA)
│   ├── label/
│   ├── pagination/        # Pagination (tv, variant: basic/group/rounded)
│   ├── popover/
│   ├── scroll-area/
│   ├── separator/
│   ├── sheet/
│   ├── sidebar/           # Full sidebar system (Provider, Menu, Items)
│   ├── skeleton/
│   ├── sonner/            # Toast notifications
│   ├── spinner/
│   ├── table/
│   ├── tabs/              # TabMenuHorizontal + SegmentedControl (tv)
│   ├── tag/
│   └── tooltip/
├── composites/            # Complex multi-component compositions
│   └── rich-text-editor/  # Lexical-based editor with mentions, image paste
├── hooks/                 # Component hooks (useMobile, etc.)
├── lib/
│   └── utils.ts           # cn() = clsx + tailwind-merge
├── utils/
│   ├── cn.ts              # cn() duplicate
│   ├── tv.ts              # Tailwind Variants wrapper
│   ├── polymorphic.ts     # Polymorphic component types
│   └── recursive-clone-children.tsx  # Child prop forwarding
├── tokens/                # AlignUI design tokens (CSS custom properties, no -ds- prefix)
└── styles/                # Global styles
```

## Component Variant Reference

Newer components use **tv** (tailwind-variants) with slot-based styling and dot-notation sub-components. Older components use **CVA** (class-variance-authority). **Always prefer props/variants over className** for visual identity. Use className only for layout-specific values (widths, margins, positioning).

### Button (tv — slots: root, icon)

```typescript
<Button
  mode="filled | stroke | lighter | ghost"       // default: filled (visual style)
  variant="primary | neutral | error"             // default: primary (color intent)
  size="medium | small | xsmall | xxsmall"        // default: medium
  asChild         // Radix Slot composition (e.g. wrapping <Link>)
/>
// Sub-component: <Button.Icon as={RiIconName} />
```

### Avatar (tv — slots: root, image, indicator)

```typescript
<Avatar size="20 | 24 | 32 | 40 | 48 | 56 | 64 | 72 | 80" />   // default: 80 (numeric pixel sizes)
<Avatar.Image src="..." alt="..." />
<Avatar.Indicator />  <Avatar.Status />  <Avatar.BrandLogo />
// color: gray | blue | red | yellow | purple | sky
// placeholderType: user | company
```

### AvatarGroup (tv)

```typescript
<AvatarGroup.Root size="20 | 24 | 32 | 40 | 48">
  <Avatar size="32"><Avatar.Image src="..." /></Avatar>
  <AvatarGroup.Overflow>+3</AvatarGroup.Overflow>
</AvatarGroup.Root>
```

### Badge (tv — slots: root, icon, dot)

```typescript
<Badge.Root variant="filled | light | lighter | stroke" color="gray | blue | orange | red | green | ..." size="small | medium">
  <Badge.Icon as={RiIconName} />  <Badge.Dot />  Label
</Badge.Root>
```

### Input

```typescript
<Input variant="default | ghost" />   // default: default
// ghost: borderless, transparent, zero-padding — for embedded inline inputs
```

### Card

```typescript
<Card variant="default | interaction" />   // default: default
// interaction: rounded-lg, p-4, space-y-3 — for chat interaction cards
```

### DialogContent

```typescript
<DialogContent variant="default | auth" />   // default: default
// auth: no close button, border-stroke-soft-200, bg-bg-page-950, gap-0, p-0
```

### Tabs (tv)

```typescript
// TabMenuHorizontal: Root, List, Trigger, Content (dot notation)
// SegmentedControl: Root, List, Trigger, Content (dot notation)
```

### Pagination (tv)

```typescript
<Pagination.Root variant="basic | group | rounded">
  <Pagination.NavButton />  <Pagination.Item active />
</Pagination.Root>
```

### DropdownMenuItem

```typescript
<DropdownMenuItem intent="default | danger" />   // default: default
// danger: text-error-base, focus:text-error-base
// All items include gap-2 by default
```

### Other

- `ScanlinesBg` — SVG scanline pattern overlay (strokeWidth, step props)
- `Separator` — default: bg-stroke-soft-200
- `Label` — default: text-sm, font-medium, text-text-strong-950

## className Guidelines

- **Props/variants** → visual identity (color, intent, size tier, state)
- **className** → layout context (specific widths, margins, positioning, one-off spacing)

Good:

```typescript
<Button mode="stroke" variant="neutral" size="small" />          // ✅ visual via props
<DropdownMenuContent className="min-w-[160px]" />                // ✅ layout via className
<Card variant="interaction" className={borderColors[state]} />    // ✅ dynamic state via className
<Badge.Root variant="light" color="green" />                      // ✅ slot-based sub-components
```

Bad:

```typescript
<Button className="bg-primary-base text-white rounded-md" />     // ❌ use mode="filled" variant="primary"
<Avatar className="size-12" />                                    // ❌ use size="48"
<DropdownMenuItem className="text-error-base" />                  // ❌ use intent="danger"
```

## Adding a New Component

Follow the shadcn/ui pattern:

1. Create `src/components/my-component/my-component.tsx`
2. Create `src/components/my-component/index.ts` barrel export
3. Export from `src/index.ts`
4. Use Radix UI primitives where applicable
5. Style with Tailwind classes + `cn()` for conditional styles
6. Use `tv` (tailwind-variants) for new components with slot-based styling (prefer over CVA)
7. Prefer adding variants/props over requiring consumers to pass className
8. Use `recursive-clone-children` for passing props to nested sub-components

## Design Tokens

AlignUI-based CSS custom properties in `src/tokens/design-tokens.css`. No `-ds-` prefix.

### Token Naming (Tailwind utility classes)

- **Background**: `bg-bg-white-0`, `bg-bg-weak-50`, `bg-bg-soft-200`, `bg-bg-sub-300`, `bg-bg-surface-800`, `bg-bg-strong-950`
- **Short aliases**: `bg-page`, `bg-weak`, `bg-soft`, `bg-sub`, `bg-surface`, `bg-inverse` (via @utility)
- **Text**: `text-text-strong-950`, `text-text-sub-600`, `text-text-soft-400`, `text-text-disabled-300`
- **Short aliases**: `text-strong`, `text-sub`, `text-soft`, `text-disabled`
- **Stroke/Border**: `border-stroke-strong-950`, `border-stroke-sub-300`, `border-stroke-soft-200`
- **Short aliases**: `border-strong`, `border-sub`, `border-soft`
- **Primary**: `bg-primary-base`, `text-primary-base`, `bg-primary-hover`, `bg-primary-muted`
- **Error**: `bg-error-base`, `text-error-base`, `bg-error-hover`, `bg-error-muted`
- **States**: `bg-state-{faded|information|warning|error|success|away|feature|verified|highlighted|stable}-{dark|base|light|lighter}`

### Theming

- **Brand theme**: `data-theme="pink|blue|green|orange"` on `<html>` (default: pink)
- **Neutral ramp**: `data-neutral="gray|slate"` on `<html>` (default: gray)
- **Dark/Light**: `.dark` class on `<html>` (default: dark)

### shadcn Compatibility

Standard shadcn aliases available: `bg-background`, `text-foreground`, `bg-primary`, `bg-destructive`, `border-border`, etc.

## Key Utility

```typescript
import { cn } from '@suzi/design-system';
// cn('base-class', condition && 'conditional-class', props.className)
```
