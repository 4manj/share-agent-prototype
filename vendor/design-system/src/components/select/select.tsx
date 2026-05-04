// AlignUI Select v0.0.0

import * as SelectPrimitive from '@radix-ui/react-select';
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/react';
import * as React from 'react';

import type { HapticType } from '../../providers/haptic-provider';
import { useHapticHandler } from '../../providers/haptic-provider';
import { tv, type VariantProps } from '../../utils/tv';

const selectVariants = tv({
  defaultVariants: {
    hasError: false,
    size: 'medium',
    variant: 'default',
  },
  slots: {
    content: [
      'relative z-50 overflow-hidden rounded-md border border-stroke-soft-200 bg-bg-white-0 shadow-md',
      'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
      'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
      'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2',
    ],
    item: [
      'relative flex w-full cursor-pointer select-none items-center gap-2 px-3 py-2 text-paragraph-sm text-text-strong-950 outline-none',
      'transition-colors',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      'focus:bg-bg-weak-50',
      'rounded-sm',
    ],
    itemIcon: 'size-5 shrink-0',
    separator: 'mx-3 my-1 h-px bg-stroke-soft-200',
    trigger: [
      'group inline-flex items-center justify-between outline-none',
      'transition duration-200 ease-out',
      'focus:outline-none',
      'disabled:pointer-events-none disabled:text-text-disabled-300',
      'data-[placeholder]:text-text-soft-400',
    ],
    triggerIcon: 'size-5 shrink-0 text-text-sub-600 transition-transform duration-200',
  },
  variants: {
    hasError: {
      false: {},
      true: {},
    },
    size: {
      medium: {
        item: 'min-h-10 px-3 py-2',
        trigger: 'h-10 gap-2 text-paragraph-sm',
      },
      small: {
        item: 'min-h-9 px-2.5 py-1.5',
        trigger: 'h-9 gap-1.5 text-paragraph-sm',
      },
      xsmall: {
        item: 'min-h-8 px-2 py-1.5 text-paragraph-xs',
        trigger: 'h-8 gap-1.5 text-paragraph-xs',
      },
    },
    variant: {
      compact: {
        trigger: ['rounded-lg bg-bg-weak-50 px-2', 'hover:bg-bg-soft-200', 'data-[state=open]:bg-bg-soft-200'],
      },
      compactForInput: {
        trigger: ['rounded-lg bg-bg-weak-50 px-2', 'hover:bg-bg-soft-200', 'data-[state=open]:bg-bg-soft-200'],
      },
      default: {
        trigger: [
          'w-full rounded-[10px] border border-stroke-soft-200 bg-bg-white-0 px-3 shadow-[0px_1px_2px_0px_rgba(10,13,20,0.03)]',
          'hover:border-stroke-sub-300',
          'data-[state=open]:border-stroke-strong-950',
        ],
      },
      inline: {
        trigger: ['gap-1 rounded-md px-1', 'hover:bg-bg-weak-50'],
      },
    },
  },
});

type SelectVariantProps = VariantProps<typeof selectVariants>;

// ─── Context ──────────────────────────────────────────────────────────────
type SelectContextValue = SelectVariantProps;
const SelectContext = React.createContext<SelectContextValue>({});
function useSelectContext() {
  return React.useContext(SelectContext);
}

// ─── Root ─────────────────────────────────────────────────────────────────
type SelectRootProps = React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root> &
  SelectVariantProps & {
    haptic?: HapticType;
  };

function SelectRoot({ variant, size, hasError, haptic, children, onValueChange, ...props }: SelectRootProps) {
  const handleValueChange = useHapticHandler(haptic, onValueChange);

  return (
    <SelectContext.Provider value={{ hasError, size, variant }}>
      <SelectPrimitive.Root onValueChange={handleValueChange} {...props}>
        {children}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  );
}

// ─── Trigger ──────────────────────────────────────────────────────────────
const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, forwardedRef) => {
  const { variant, size, hasError } = useSelectContext();
  const { trigger } = selectVariants({ hasError, size, variant });

  return (
    <SelectPrimitive.Trigger ref={forwardedRef} className={trigger({ class: className })} {...props}>
      {children}
    </SelectPrimitive.Trigger>
  );
});
SelectTrigger.displayName = 'SelectTrigger';

// ─── Value ────────────────────────────────────────────────────────────────
const SelectValue = SelectPrimitive.Value;

// ─── TriggerIcon ──────────────────────────────────────────────────────────
function SelectTriggerIcon({ className }: { className?: string }) {
  const { variant, size, hasError } = useSelectContext();
  const { triggerIcon } = selectVariants({ hasError, size, variant });

  return <RiArrowDownSLine className={triggerIcon({ class: className })} />;
}

// ─── Content ──────────────────────────────────────────────────────────────
const SelectContent = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', sideOffset = 4, ...props }, forwardedRef) => {
  const { variant, size, hasError } = useSelectContext();
  const { content } = selectVariants({ hasError, size, variant });

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={forwardedRef}
        className={content({ class: className })}
        position={position}
        sideOffset={sideOffset}
        {...props}
      >
        <SelectPrimitive.Viewport
          className={position === 'popper' ? 'w-full min-w-[var(--radix-select-trigger-width)] p-1' : 'p-1'}
        >
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
});
SelectContent.displayName = 'SelectContent';

// ─── Item ─────────────────────────────────────────────────────────────────
type SelectItemProps = React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> & {
  /** Content rendered before ItemText — not included in Select.Value display */
  icon?: React.ReactNode;
  /** Helper text rendered under the label inside the dropdown — not shown in Select.Value */
  description?: React.ReactNode;
};

const SelectItem = React.forwardRef<React.ComponentRef<typeof SelectPrimitive.Item>, SelectItemProps>(
  ({ className, children, icon, description, ...props }, forwardedRef) => {
    const { variant, size, hasError } = useSelectContext();
    const { item } = selectVariants({ hasError, size, variant });

    return (
      <SelectPrimitive.Item
        ref={forwardedRef}
        className={item({ class: className })}
        data-has-description={description ? '' : undefined}
        {...props}
      >
        {icon}
        {description ? (
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
            <span className="mt-0.5 text-[11px] font-normal text-text-soft-400">{description}</span>
          </span>
        ) : (
          <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        )}
        <SelectPrimitive.ItemIndicator className="ml-auto">
          <RiCheckLine className="size-4 text-primary-base" />
        </SelectPrimitive.ItemIndicator>
      </SelectPrimitive.Item>
    );
  },
);
SelectItem.displayName = 'SelectItem';

// ─── ItemIcon ─────────────────────────────────────────────────────────────
function SelectItemIcon({ className, children }: { className?: string; children: React.ReactNode }) {
  const { variant, size, hasError } = useSelectContext();
  const { itemIcon } = selectVariants({ hasError, size, variant });

  return <span className={itemIcon({ class: className })}>{children}</span>;
}

// ─── Group & Label ────────────────────────────────────────────────────────
const SelectGroup = SelectPrimitive.Group;

function SelectGroupLabel({ className, ...props }: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label className={`px-3 py-1.5 text-label-xs text-text-soft-400 ${className ?? ''}`} {...props} />
  );
}

// ─── Separator ────────────────────────────────────────────────────────────
function SelectSeparator({ className }: { className?: string }) {
  const { variant, size, hasError } = useSelectContext();
  const { separator } = selectVariants({ hasError, size, variant });

  return <SelectPrimitive.Separator className={separator({ class: className })} />;
}

export {
  SelectContent as Content,
  SelectGroup as Group,
  SelectGroupLabel as GroupLabel,
  SelectItem as Item,
  SelectItemIcon as ItemIcon,
  SelectRoot as Root,
  SelectSeparator as Separator,
  SelectTrigger as Trigger,
  SelectTriggerIcon as TriggerIcon,
  SelectValue as Value,
};
