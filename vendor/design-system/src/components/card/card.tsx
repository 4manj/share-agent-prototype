import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/utils';

const cardVariants = cva('border text-text-strong-950', {
  defaultVariants: {
    variant: 'default',
  },
  variants: {
    variant: {
      default: 'rounded-xl border-stroke-soft-200 bg-bg-weak-50',
      interaction: 'space-y-3 rounded-lg bg-bg-weak-50 p-4',
      panel: 'flex flex-col overflow-clip rounded-lg',
      // Multi-line prompt/card hit target — see ChatWelcome cards.
      prompt: [
        'group relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-lg border-stroke-soft-200 bg-bg-inverse-0 p-4 text-left transition-all duration-200 cursor-pointer outline-none',
        'hover:border-primary-base/40 hover:shadow-[inset_0_0_16px_0_rgba(255,77,169,0.32)]',
        'focus-visible:border-primary-base/40 focus-visible:shadow-[inset_0_0_16px_0_rgba(255,77,169,0.32)]',
      ].join(' '),
      subtle: 'rounded-xl border-stroke-soft-200 bg-bg-weak-25',
    },
  },
});

type CardProps = React.ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    asChild?: boolean;
  };

function Card({ asChild, className, variant, ...props }: CardProps) {
  const Component = asChild ? Slot : 'div';
  return <Component data-slot="card" className={cn(cardVariants({ variant }), className)} {...props} />;
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="card-title" className={cn('font-semibold leading-none tracking-tight', className)} {...props} />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('text-sm text-text-sub-600', className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('p-6 pt-0', className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex items-center p-6 pt-0', className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
