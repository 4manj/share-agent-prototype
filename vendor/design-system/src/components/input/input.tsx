// AlignUI Input v0.0.0

import * as React from 'react';

import type { HapticType } from '../../providers/haptic-provider';
import { useHapticHandler } from '../../providers/haptic-provider';
import type { PolymorphicComponentProps } from '../../utils/polymorphic';
import { recursiveCloneChildren } from '../../utils/recursive-clone-children';
import { tv, type VariantProps } from '../../utils/tv';

const INPUT_ROOT_NAME = 'InputRoot';
const INPUT_WRAPPER_NAME = 'InputWrapper';
const INPUT_EL_NAME = 'InputEl';
const INPUT_ICON_NAME = 'InputIcon';
const INPUT_AFFIX_NAME = 'InputAffix';
const INPUT_INLINE_AFFIX_NAME = 'InputInlineAffix';

export const inputVariants = tv({
  defaultVariants: {
    hasError: false,
    size: 'medium',
    variant: 'default',
  },
  slots: {
    affix: 'flex items-center text-text-sub-600',
    icon: 'shrink-0 text-text-soft-400 group-has-[:focus]:text-text-sub-600',
    inlineAffix: 'flex items-center text-text-sub-600',
    input: [
      'w-full bg-transparent outline-none',
      'text-text-strong-950 placeholder:text-text-soft-400',
      'disabled:cursor-not-allowed disabled:text-text-disabled-300',
    ],
    root: 'flex flex-col gap-1',
    wrapper: [
      'group flex items-center',
      'transition duration-200 ease-out',
      'focus-within:outline-none',
      'has-[:disabled]:pointer-events-none has-[:disabled]:bg-bg-weak-50',
    ],
  },
  variants: {
    hasError: {
      false: {},
      true: {
        wrapper: 'border-error-base focus-within:border-error-base',
      },
    },
    size: {
      medium: {
        affix: 'h-10 px-2.5 text-paragraph-sm',
        icon: 'size-5',
        inlineAffix: 'text-paragraph-sm',
        input: 'text-paragraph-sm',
        wrapper: 'h-10 gap-2 px-3',
      },
      small: {
        affix: 'h-9 px-2 text-paragraph-sm',
        icon: 'size-5',
        inlineAffix: 'text-paragraph-sm',
        input: 'text-paragraph-sm',
        wrapper: 'h-9 gap-2 px-2.5',
      },
      xsmall: {
        affix: 'h-8 px-2 text-paragraph-xs',
        icon: 'size-4',
        inlineAffix: 'text-paragraph-xs',
        input: 'text-paragraph-xs',
        wrapper: 'h-8 gap-1.5 px-2',
      },
    },
    variant: {
      default: {
        wrapper: [
          'rounded-[10px] border border-stroke-soft-200 bg-bg-white-0 shadow-[0px_1px_2px_0px_rgba(10,13,20,0.03)]',
          'focus-within:border-primary-base',
        ],
      },
      ghost: {
        input: 'text-sm',
        wrapper: 'border-0 bg-transparent p-0',
      },
      otp: {
        input: 'text-center text-base font-medium uppercase',
        wrapper: [
          'rounded-[10px] border border-stroke-soft-200 bg-bg-white-0 shadow-[0px_1px_2px_0px_rgba(10,13,20,0.03)]',
          'focus-within:border-primary-base',
        ],
      },
      search: {
        wrapper: [
          'rounded-[10px] border border-stroke-soft-200 bg-bg-weak-25 shadow-[0px_1px_2px_0px_rgba(10,13,20,0.03)]',
          'focus-within:border-white-alpha-10',
        ],
      },
    },
  },
});

type InputSharedProps = VariantProps<typeof inputVariants>;

// ─── Root ─────────────────────────────────────────────────────────────────
type InputRootProps = InputSharedProps & React.HTMLAttributes<HTMLDivElement>;

function InputRoot({ children, variant, size, hasError, className, ...rest }: InputRootProps) {
  const uniqueId = React.useId();
  const { root } = inputVariants({ hasError, size, variant });

  const sharedProps: InputSharedProps = { hasError, size, variant };

  const extendedChildren = recursiveCloneChildren(
    children as React.ReactElement[],
    sharedProps,
    [INPUT_WRAPPER_NAME, INPUT_EL_NAME, INPUT_ICON_NAME, INPUT_AFFIX_NAME, INPUT_INLINE_AFFIX_NAME],
    uniqueId,
  );

  return (
    <div className={root({ class: className })} {...rest}>
      {extendedChildren}
    </div>
  );
}
InputRoot.displayName = INPUT_ROOT_NAME;

// ─── Wrapper ──────────────────────────────────────────────────────────────
const InputWrapper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & InputSharedProps>(
  ({ children, variant, size, hasError, className, ...rest }, forwardedRef) => {
    const { wrapper } = inputVariants({ hasError, size, variant });

    return (
      <div ref={forwardedRef} className={wrapper({ class: className })} {...rest}>
        {children}
      </div>
    );
  },
);
InputWrapper.displayName = INPUT_WRAPPER_NAME;

// ─── Input Element ────────────────────────────────────────────────────────
const InputEl = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'> & InputSharedProps>(
  ({ variant, size, hasError, className, type, ...rest }, forwardedRef) => {
    const { input } = inputVariants({ hasError, size, variant });

    return <input ref={forwardedRef} type={type} className={input({ class: className })} {...rest} />;
  },
);
InputEl.displayName = INPUT_EL_NAME;

// ─── Icon ─────────────────────────────────────────────────────────────────
function InputIcon<T extends React.ElementType>({
  variant,
  size,
  hasError,
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T, InputSharedProps>) {
  const Component = as || 'div';
  const { icon } = inputVariants({ hasError, size, variant });

  return <Component className={icon({ class: className })} {...rest} />;
}
InputIcon.displayName = INPUT_ICON_NAME;

// ─── Affix ────────────────────────────────────────────────────────────────
function InputAffix({
  variant,
  size,
  hasError,
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & InputSharedProps) {
  const { affix } = inputVariants({ hasError, size, variant });

  return (
    <div className={affix({ class: className })} {...rest}>
      {children}
    </div>
  );
}
InputAffix.displayName = INPUT_AFFIX_NAME;

// ─── InlineAffix ──────────────────────────────────────────────────────────
function InputInlineAffix({
  variant,
  size,
  hasError,
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & InputSharedProps) {
  const { inlineAffix } = inputVariants({ hasError, size, variant });

  return (
    <span className={inlineAffix({ class: className })} {...rest}>
      {children}
    </span>
  );
}
InputInlineAffix.displayName = INPUT_INLINE_AFFIX_NAME;

// ─── Backward-compatible simple Input ─────────────────────────────────────
// Self-contained input that renders with wrapper styles for simple usage
type SimpleInputVariant = 'default' | 'ghost' | 'otp';

type SimpleInputProps = React.ComponentProps<'input'> & {
  variant?: SimpleInputVariant;
  haptic?: HapticType;
  /** Bumps font-size to 16px so iOS Safari doesn't auto-zoom on focus. */
  noZoom?: boolean;
};

const Input = React.forwardRef<HTMLInputElement, SimpleInputProps>(
  ({ variant = 'default', haptic, noZoom, className, type, onFocus, ...rest }, forwardedRef) => {
    const handleFocus = useHapticHandler(haptic, onFocus);
    const { wrapper, input } = inputVariants({ size: 'small', variant });
    const noZoomClass = noZoom ? 'text-base' : null;

    if (variant === 'ghost') {
      const { input: ghostInput } = inputVariants({ size: 'medium', variant: 'ghost' });
      return (
        <input
          ref={forwardedRef}
          type={type}
          onFocus={handleFocus}
          className={ghostInput({
            class: [
              'flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 focus-visible:outline-none',
              noZoomClass,
              className,
            ],
          })}
          {...rest}
        />
      );
    }

    return (
      <input
        ref={forwardedRef}
        type={type}
        data-slot="input"
        onFocus={handleFocus}
        className={wrapper({
          class: [input(), noZoomClass, className],
        })}
        {...rest}
      />
    );
  },
);
Input.displayName = 'Input';

export {
  InputAffix as Affix,
  InputIcon as Icon,
  InputInlineAffix as InlineAffix,
  Input,
  InputEl,
  InputRoot as Root,
  InputWrapper as Wrapper,
};
