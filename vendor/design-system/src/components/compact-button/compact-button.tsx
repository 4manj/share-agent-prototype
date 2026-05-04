// AlignUI CompactButton v0.0.0

import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';

import type { HapticType } from '../../providers/haptic-provider';
import { useHapticHandler } from '../../providers/haptic-provider';
import type { PolymorphicComponentProps } from '../../utils/polymorphic';
import { recursiveCloneChildren } from '../../utils/recursive-clone-children';
import { tv, type VariantProps } from '../../utils/tv';

const COMPACT_BUTTON_ROOT_NAME = 'CompactButtonRoot';
const COMPACT_BUTTON_ICON_NAME = 'CompactButtonIcon';

export const compactButtonVariants = tv({
  defaultVariants: {
    fullRadius: false,
    size: 'large',
    variant: 'ghost',
  },
  slots: {
    icon: 'shrink-0',
    root: [
      // base
      'group inline-flex items-center justify-center outline-none',
      'transition duration-200 ease-out',
      // focus
      'focus:outline-none',
      // disabled
      'disabled:pointer-events-none disabled:text-text-disabled-300',
    ],
  },
  variants: {
    fullRadius: {
      false: {
        root: 'rounded-md',
      },
      true: {
        root: 'rounded-full',
      },
    },
    size: {
      large: {
        icon: 'size-5',
        root: 'size-6',
      },
      medium: {
        icon: 'size-4',
        root: 'size-5',
      },
      xlarge: {
        icon: 'size-5',
        root: 'size-8',
      },
    },
    variant: {
      ghost: {
        root: [
          // base
          'bg-transparent text-text-sub-600',
          // hover
          'hover:bg-bg-weak-50 hover:text-text-strong-950',
        ],
      },
      modifiable: {
        root: [
          // base
          'bg-transparent text-text-sub-600',
          // hover
          'hover:bg-bg-weak-50 hover:text-text-strong-950',
        ],
      },
      stroke: {
        root: [
          // base
          'bg-bg-white-0 text-text-sub-600 shadow-regular-xs ring-1 ring-inset ring-stroke-soft-200',
          // hover
          'hover:bg-bg-weak-50 hover:text-text-strong-950 hover:shadow-none hover:ring-transparent',
        ],
      },
      white: {
        root: [
          // base
          'bg-static-white text-text-sub-600 shadow-regular-xs',
          // hover
          'hover:text-text-strong-950 hover:shadow-none',
        ],
      },
    },
  },
});

type CompactButtonSharedProps = VariantProps<typeof compactButtonVariants>;

type CompactButtonRootProps = VariantProps<typeof compactButtonVariants> &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    haptic?: HapticType;
  };

const CompactButtonRoot = React.forwardRef<HTMLButtonElement, CompactButtonRootProps>(
  ({ children, variant, size, fullRadius, asChild, haptic, className, onClick, ...rest }, forwardedRef) => {
    const uniqueId = React.useId();
    const Component = asChild ? Slot : 'button';
    const { root } = compactButtonVariants({ fullRadius, size, variant });
    const handleClick = useHapticHandler(haptic, onClick);

    const sharedProps: CompactButtonSharedProps = {
      fullRadius,
      size,
      variant,
    };

    const extendedChildren = recursiveCloneChildren(
      children as React.ReactElement[],
      sharedProps,
      [COMPACT_BUTTON_ICON_NAME],
      uniqueId,
      asChild,
    );

    return (
      <Component ref={forwardedRef} className={root({ class: className })} onClick={handleClick} {...rest}>
        {extendedChildren}
      </Component>
    );
  },
);
CompactButtonRoot.displayName = COMPACT_BUTTON_ROOT_NAME;

function CompactButtonIcon<T extends React.ElementType>({
  variant,
  size,
  fullRadius,
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T, CompactButtonSharedProps>) {
  const Component = as || 'div';
  const { icon } = compactButtonVariants({ fullRadius, size, variant });

  return <Component className={icon({ class: className })} {...rest} />;
}
CompactButtonIcon.displayName = COMPACT_BUTTON_ICON_NAME;

export { CompactButtonIcon as Icon, CompactButtonRoot as Root };
