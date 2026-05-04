import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/utils';

const surfaceVariants = cva('', {
  defaultVariants: {
    bg: 'page',
  },
  variants: {
    bg: {
      inverse: 'bg-bg-inverse-0',
      page: 'bg-bg-white-0',
      strong: 'bg-bg-strong-950',
      sub: 'bg-bg-soft-200',
      surface: 'bg-bg-surface-800',
      weak: 'bg-bg-weak-50',
      'weak-25': 'bg-bg-weak-25',
    },
  },
});

type SurfaceProps = React.ComponentProps<'div'> &
  VariantProps<typeof surfaceVariants> & {
    asChild?: boolean;
  };

function Surface({ asChild, bg, className, ...props }: SurfaceProps) {
  const Component = asChild ? Slot : 'div';
  return <Component data-slot="surface" className={cn(surfaceVariants({ bg }), className)} {...props} />;
}

export { Surface };
