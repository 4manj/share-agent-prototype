// AlignUI Badge v0.0.0

import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';

import type { PolymorphicComponentProps } from '../../utils/polymorphic';
import { recursiveCloneChildren } from '../../utils/recursive-clone-children';
import { tv, type VariantProps } from '../../utils/tv';

const BADGE_ROOT_NAME = 'BadgeRoot';
const BADGE_ICON_NAME = 'BadgeIcon';
const BADGE_DOT_NAME = 'BadgeDot';

export const badgeVariants = tv({
  compoundVariants: [
    //#region variant=filled
    {
      class: {
        root: 'bg-faded-base',
      },
      color: 'gray',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-information-base',
      },
      color: 'blue',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-warning-base',
      },
      color: 'orange',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-error-base',
      },
      color: 'red',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-success-base',
      },
      color: 'green',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-away-base',
      },
      color: 'yellow',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-feature-base',
      },
      color: 'purple',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-verified-base',
      },
      color: 'sky',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-highlighted-base',
      },
      color: 'pink',
      variant: 'filled',
    },
    {
      class: {
        root: 'bg-stable-base',
      },
      color: 'teal',
      variant: 'filled',
    },
    // #endregion

    //#region variant=light
    {
      class: {
        root: 'bg-faded-light text-faded-dark',
      },
      color: 'gray',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-information-light text-information-dark',
      },
      color: 'blue',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-warning-light text-warning-dark',
      },
      color: 'orange',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-error-light text-error-dark',
      },
      color: 'red',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-success-light text-success-dark',
      },
      color: 'green',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-away-light text-away-dark',
      },
      color: 'yellow',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-feature-light text-feature-dark',
      },
      color: 'purple',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-verified-light text-verified-dark',
      },
      color: 'sky',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-highlighted-light text-highlighted-dark',
      },
      color: 'pink',
      variant: 'light',
    },
    {
      class: {
        root: 'bg-stable-light text-stable-dark',
      },
      color: 'teal',
      variant: 'light',
    },
    //#endregion

    //#region variant=lighter
    {
      class: {
        root: 'bg-faded-lighter text-faded-base',
      },
      color: 'gray',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-information-lighter text-information-base',
      },
      color: 'blue',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-warning-lighter text-warning-base',
      },
      color: 'orange',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-error-lighter text-error-base',
      },
      color: 'red',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-success-lighter text-success-base',
      },
      color: 'green',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-away-lighter text-away-base',
      },
      color: 'yellow',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-feature-lighter text-feature-base',
      },
      color: 'purple',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-verified-lighter text-verified-base',
      },
      color: 'sky',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-highlighted-lighter text-highlighted-base',
      },
      color: 'pink',
      variant: 'lighter',
    },
    {
      class: {
        root: 'bg-stable-lighter text-stable-base',
      },
      color: 'teal',
      variant: 'lighter',
    },
    //#endregion

    //#region variant=stroke
    {
      class: {
        root: 'text-faded-base',
      },
      color: 'gray',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-information-base',
      },
      color: 'blue',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-warning-base',
      },
      color: 'orange',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-error-base',
      },
      color: 'red',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-success-base',
      },
      color: 'green',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-away-base',
      },
      color: 'yellow',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-feature-base',
      },
      color: 'purple',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-verified-base',
      },
      color: 'sky',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-highlighted-base',
      },
      color: 'pink',
      variant: 'stroke',
    },
    {
      class: {
        root: 'text-stable-base',
      },
      color: 'teal',
      variant: 'stroke',
    },
    //#endregion

    //#region square
    {
      class: {
        root: 'min-w-4 px-1',
      },
      size: 'small',
      square: true,
    },
    {
      class: {
        root: 'min-w-5 px-1',
      },
      size: 'medium',
      square: true,
    },
    //#endregion

    //#region disabled
    {
      class: {
        root: ['ring-1 ring-inset ring-stroke-soft-200', 'bg-transparent text-text-disabled-300'],
      },
      color: ['red', 'gray', 'blue', 'orange', 'green', 'yellow', 'purple', 'sky', 'pink', 'teal'],
      disabled: true,
      variant: ['stroke', 'filled', 'light', 'lighter'],
    },
    //#endregion
  ],
  defaultVariants: {
    color: 'gray',
    size: 'small',
    variant: 'filled',
  },
  slots: {
    dot: [
      // base
      'dot',
      'flex items-center justify-center',
      // before
      'before:size-1 before:rounded-full before:bg-current',
    ],
    icon: 'shrink-0',
    root: 'inline-flex items-center justify-center rounded-full leading-none transition duration-200 ease-out',
  },
  variants: {
    color: {
      blue: {},
      gray: {},
      green: {},
      orange: {},
      pink: {},
      purple: {},
      red: {},
      sky: {},
      teal: {},
      yellow: {},
    },
    disabled: {
      true: {
        root: 'pointer-events-none',
      },
    },
    size: {
      medium: {
        dot: '-mx-1.5 size-4',
        icon: '-mx-1 size-4',
        root: 'h-6 gap-1.5 px-2 text-label-xs',
      },
      small: {
        dot: '-mx-2 size-4',
        icon: '-mx-1 size-3',
        root: 'h-5 gap-1.5 px-2 text-subheading-2xs uppercase has-[>.dot]:gap-2',
      },
    },
    square: {
      true: {},
    },
    variant: {
      filled: {
        root: 'text-static-white',
      },
      light: {},
      lighter: {},
      stroke: {
        root: 'ring-1 ring-inset ring-stroke-soft-200',
      },
    },
  },
});

type BadgeSharedProps = VariantProps<typeof badgeVariants>;

type BadgeRootProps = VariantProps<typeof badgeVariants> &
  React.HTMLAttributes<HTMLDivElement> & {
    asChild?: boolean;
  };

const BadgeRoot = React.forwardRef<HTMLDivElement, BadgeRootProps>(
  ({ asChild, size, variant, color, disabled, square, children, className, ...rest }, forwardedRef) => {
    const uniqueId = React.useId();
    const Component = asChild ? Slot : 'div';
    const { root } = badgeVariants({ color, disabled, size, square, variant });

    const sharedProps: BadgeSharedProps = {
      color,
      size,
      variant,
    };

    const extendedChildren = recursiveCloneChildren(
      children as React.ReactElement[],
      sharedProps,
      [BADGE_ICON_NAME, BADGE_DOT_NAME],
      uniqueId,
      asChild,
    );

    return (
      <Component ref={forwardedRef} className={root({ class: className })} {...rest}>
        {extendedChildren}
      </Component>
    );
  },
);
BadgeRoot.displayName = BADGE_ROOT_NAME;

function BadgeIcon<T extends React.ElementType>({
  className,
  size,
  variant,
  color,
  as,
  ...rest
}: PolymorphicComponentProps<T, BadgeSharedProps>) {
  const Component = as || 'div';
  const { icon } = badgeVariants({ color, size, variant });

  return <Component className={icon({ class: className })} {...rest} />;
}
BadgeIcon.displayName = BADGE_ICON_NAME;

type BadgeDotProps = BadgeSharedProps & Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>;

function BadgeDot({ size, variant, color, className, ...rest }: BadgeDotProps) {
  const { dot } = badgeVariants({ color, size, variant });

  return <div className={dot({ class: className })} {...rest} />;
}
BadgeDot.displayName = BADGE_DOT_NAME;

export { BadgeDot as Dot, BadgeIcon as Icon, BadgeRoot as Root };
