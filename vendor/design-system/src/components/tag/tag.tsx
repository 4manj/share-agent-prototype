import { RiCloseLine } from '@remixicon/react';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/utils';

const tagVariants = cva(
  [
    'inline-flex items-center h-6 rounded-full text-xs font-medium',
    'transition-colors duration-150 select-none shrink-0',
  ],
  {
    defaultVariants: {
      variant: 'stroke',
    },
    variants: {
      variant: {
        gray: 'bg-bg-weak-50 text-text-sub-600',
        stroke: 'border border-stroke-sub-300 text-text-sub-600 bg-transparent',
      },
    },
  },
);

type TagVariantProps = VariantProps<typeof tagVariants>;

interface TagProps extends React.ComponentProps<'span'>, TagVariantProps {
  avatar?: React.ReactNode;
  dismissible?: boolean;
  icon?: React.ReactNode;
  onDismiss?: () => void;
}

function Tag({ avatar, children, className, dismissible = false, icon, onDismiss, variant, ...props }: TagProps) {
  return (
    <span
      data-slot="tag"
      className={cn(
        tagVariants({ variant }),
        avatar ? 'pl-1 pr-2' : icon ? 'pl-1.5 pr-2' : 'px-2',
        dismissible && !avatar && !icon && 'pl-2 pr-1',
        dismissible && (avatar || icon) && 'pr-1',
        className,
      )}
      {...props}
    >
      {avatar && (
        <span data-slot="tag-avatar" className="mr-1 flex shrink-0 items-center">
          {avatar}
        </span>
      )}
      {icon && !avatar && (
        <span data-slot="tag-icon" className="mr-1 flex shrink-0 items-center [&_svg]:size-3">
          {icon}
        </span>
      )}
      <span className="truncate">{children}</span>
      {dismissible && (
        <button
          data-slot="tag-dismiss"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss?.();
          }}
          className={cn(
            'ml-1 flex shrink-0 items-center justify-center rounded-full p-0.5 cursor-pointer',
            'transition-colors hover:bg-state-faded-lighter',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus-ring',
          )}
          aria-label="Remove"
        >
          <RiCloseLine className="size-4" />
        </button>
      )}
    </span>
  );
}

export { Tag, type TagProps, tagVariants };
