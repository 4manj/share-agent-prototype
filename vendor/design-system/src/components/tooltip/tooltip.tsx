// AlignUI Tooltip v0.0.0

'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as React from 'react';

import { tv, type VariantProps } from '../../utils/tv';

const TooltipProvider = TooltipPrimitive.Provider;
const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

export const tooltipVariants = tv({
  compoundVariants: [
    {
      class: {
        arrow: 'size-1.5',
      },
      size: 'xsmall',
      variant: 'dark',
    },
    {
      class: {
        arrow: 'size-2',
      },
      size: 'xsmall',
      variant: 'light',
    },
    {
      class: {
        arrow: 'size-2',
      },
      size: ['small', 'medium'],
      variant: 'dark',
    },
    {
      class: {
        arrow: 'size-2.5',
      },
      size: ['small', 'medium'],
      variant: 'light',
    },
  ],
  defaultVariants: {
    size: 'small',
    variant: 'dark',
  },
  slots: {
    arrow: '-translate-y-1/2 -rotate-45 border [clip-path:polygon(0_100%,0_0,100%_100%)]',
    content: [
      'z-50 shadow-tooltip',
      'animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
    ],
  },
  variants: {
    size: {
      medium: {
        arrow: 'rounded-bl-sm',
        content: 'rounded-xl p-3 text-label-sm',
      },
      small: {
        arrow: 'rounded-bl-[3px]',
        content: 'rounded-md px-2.5 py-1 text-paragraph-sm',
      },
      xsmall: {
        arrow: 'rounded-bl-sm',
        content: 'rounded px-1.5 py-0.5 text-paragraph-xs',
      },
    },
    variant: {
      dark: {
        arrow: 'border-stroke-strong-950 bg-bg-strong-950',
        content: 'bg-bg-strong-950 text-text-white-0',
      },
      light: {
        arrow: 'border-stroke-soft-200 bg-bg-white-0',
        content: 'bg-bg-white-0 text-text-strong-950 ring-1 ring-stroke-soft-200',
      },
    },
  },
});

const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> &
    VariantProps<typeof tooltipVariants> & { hideArrow?: boolean }
>(({ size, variant, className, children, sideOffset = 4, hideArrow = false, ...rest }, forwardedRef) => {
  const { content, arrow } = tooltipVariants({
    size,
    variant,
  });

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={forwardedRef}
        sideOffset={sideOffset}
        className={content({ class: className })}
        {...rest}
      >
        {children}
        {!hideArrow && (
          <TooltipPrimitive.Arrow asChild>
            <div className={arrow()} />
          </TooltipPrimitive.Arrow>
        )}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
});
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export { TooltipContent as Content, TooltipProvider as Provider, TooltipRoot as Root, TooltipTrigger as Trigger };
