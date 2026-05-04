// Drawer component — vaul-based for bottom, Radix Dialog for right, family for floating

'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { RiCloseLine } from '@remixicon/react';
import { AnimatePresence, motion } from 'framer-motion';
import * as React from 'react';
import useMeasure from 'react-use-measure';
import { Drawer as VaulDrawer } from 'vaul';

import type { HapticType } from '../../providers/haptic-provider';
import { useHapticHandler } from '../../providers/haptic-provider';
import { cn } from '../../utils/cn';
import * as CompactButton from '../compact-button';

type DrawerSide = 'right' | 'bottom';
type DrawerVariant = 'default' | 'family';

const DrawerContext = React.createContext<{ side: DrawerSide; depth: number; variant: DrawerVariant }>({
  depth: 0,
  side: 'bottom',
  variant: 'default',
});

function useDrawerContext() {
  return React.useContext(DrawerContext);
}

// --- Root ---

type DrawerRootProps = {
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  side?: DrawerSide;
  /** Drawer style variant. 'family' renders a floating, dynamic-height bottom drawer. @default 'default' */
  variant?: DrawerVariant;
  /** vaul-only: scale the background when drawer opens (bottom only). @default true */
  shouldScaleBackground?: boolean;
  /** vaul-only: allow dismissing by dragging / clicking overlay. @default true */
  dismissible?: boolean;
  /** vaul-only: snap points as fractions (0-1) or px strings. */
  snapPoints?: (number | string)[];
  /** vaul-only: when true, only the Handle can drag. @default false */
  handleOnly?: boolean;
};

function DrawerRoot({ side = 'bottom', variant = 'default', shouldScaleBackground = true, ...props }: DrawerRootProps) {
  if (side === 'bottom') {
    return (
      <DrawerContext.Provider value={{ depth: 0, side, variant }}>
        <VaulDrawer.Root shouldScaleBackground={variant === 'family' ? false : shouldScaleBackground} {...props} />
      </DrawerContext.Provider>
    );
  }

  // Right side — use Radix Dialog (no drag-to-dismiss, no background scaling)
  const { dismissible: _d, snapPoints: _s, handleOnly: _h, ...dialogProps } = props;
  return (
    <DrawerContext.Provider value={{ depth: 0, side, variant: 'default' }}>
      <DialogPrimitive.Root {...dialogProps} />
    </DrawerContext.Provider>
  );
}
DrawerRoot.displayName = 'Drawer';

// --- NestedRoot ---

type DrawerNestedRootProps = Omit<DrawerRootProps, 'side' | 'shouldScaleBackground' | 'variant'>;

function DrawerNestedRoot(props: DrawerNestedRootProps) {
  const parent = useDrawerContext();
  return (
    <DrawerContext.Provider value={{ depth: parent.depth + 1, side: 'bottom', variant: parent.variant }}>
      <VaulDrawer.NestedRoot noBodyStyles setBackgroundColorOnScale={false} {...props} />
    </DrawerContext.Provider>
  );
}
DrawerNestedRoot.displayName = 'DrawerNestedRoot';

// --- Trigger ---

function DrawerTrigger({
  haptic,
  onClick,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger> & { haptic?: HapticType }) {
  const handleClick = useHapticHandler(haptic, onClick);
  const { side } = useDrawerContext();

  if (side === 'bottom') {
    return <VaulDrawer.Trigger data-slot="drawer-trigger" onClick={handleClick} {...props} />;
  }
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" onClick={handleClick} {...props} />;
}
DrawerTrigger.displayName = 'DrawerTrigger';

// --- Close ---

function DrawerClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  const { side } = useDrawerContext();
  if (side === 'bottom') return <VaulDrawer.Close {...props} />;
  return <DialogPrimitive.Close {...props} />;
}
DrawerClose.displayName = 'DrawerClose';

// --- Overlay ---

const DrawerOverlay = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>>(
  ({ className, ...rest }, forwardedRef) => {
    const { side, variant } = useDrawerContext();

    const classes = cn(
      'fixed inset-0 z-50 bg-black/40',
      variant === 'family' && 'backdrop-blur-sm',
      side === 'right' && [
        'grid grid-cols-1 place-items-end overflow-hidden',
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      ],
      className,
    );

    if (side === 'bottom') {
      return <VaulDrawer.Overlay ref={forwardedRef} className={classes} {...rest} />;
    }
    return <DialogPrimitive.Overlay ref={forwardedRef} className={classes} {...rest} />;
  },
);
DrawerOverlay.displayName = 'DrawerOverlay';

// --- Handle ---

const DrawerHandle = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...rest }, forwardedRef) => {
    return (
      <div className="pt-3 pb-1">
        {/* !important overrides Vaul's internal handle styles (bg color + width). */}
        <VaulDrawer.Handle ref={forwardedRef} className={cn('!bg-stroke-sub-300 !w-12', className)} {...rest} />
      </div>
    );
  },
);
DrawerHandle.displayName = 'DrawerHandle';

// --- Content ---

const DrawerContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    /** @default 'bottom' — inherited from Root context when omitted */
    side?: DrawerSide;
    /** Show the drag handle at the top for bottom drawers. @default true */
    showHandle?: boolean;
  }
>(({ className, children, side: sideProp, showHandle = true, ...rest }, forwardedRef) => {
  const { side: contextSide, variant } = useDrawerContext();
  const side = sideProp ?? contextSide;
  const [measureRef, bounds] = useMeasure();

  // Family variant — floating rounded drawer with dynamic height
  if (side === 'bottom' && variant === 'family') {
    return (
      <VaulDrawer.Portal>
        <DrawerOverlay />
        <VaulDrawer.Content
          ref={forwardedRef}
          className="fixed inset-x-0 bottom-0 z-50 bg-transparent outline-hidden"
          {...rest}
        >
          <div className={cn('mx-3 mb-3 overflow-hidden rounded-2xl bg-bg-white-0', className)}>
            <motion.div
              initial={false}
              animate={{
                height: bounds.height > 0 ? bounds.height : 'auto',
                transition: { duration: 0.27, ease: [0.25, 1, 0.5, 1] },
              }}
            >
              <div ref={measureRef} className="relative flex flex-col">
                {children}
              </div>
            </motion.div>
          </div>
        </VaulDrawer.Content>
      </VaulDrawer.Portal>
    );
  }

  if (side === 'bottom') {
    return (
      <VaulDrawer.Portal>
        <DrawerOverlay />
        <VaulDrawer.Content
          ref={forwardedRef}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mt-24 flex flex-col rounded-t-[36px] bg-bg-white-0',
            'h-[calc(0px+97dvh)]',
            className,
          )}
          {...rest}
        >
          {showHandle && <DrawerHandle />}
          <div className="relative flex flex-1 flex-col overflow-y-auto">{children}</div>
        </VaulDrawer.Content>
      </VaulDrawer.Portal>
    );
  }

  // Right side — Radix Dialog
  return (
    <DialogPrimitive.Portal>
      <DrawerOverlay className="place-items-end items-end">
        <DialogPrimitive.Content
          ref={forwardedRef}
          className={cn(
            'size-full max-w-[400px] overflow-y-auto',
            'border-l border-stroke-soft-200 bg-bg-white-0',
            'data-[state=open]:duration-200 data-[state=open]:ease-out data-[state=open]:animate-in',
            'data-[state=closed]:duration-200 data-[state=closed]:ease-in data-[state=closed]:animate-out',
            'data-[state=open]:slide-in-from-right-full',
            'data-[state=closed]:slide-out-to-right-full',
            className,
          )}
          {...rest}
        >
          <div className="relative flex size-full flex-col">{children}</div>
        </DialogPrimitive.Content>
      </DrawerOverlay>
    </DialogPrimitive.Portal>
  );
});
DrawerContent.displayName = 'DrawerContent';

// --- Header ---

function DrawerHeader({
  className,
  children,
  showCloseButton,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  showCloseButton?: boolean;
}) {
  const { side, variant } = useDrawerContext();
  // Family drawers show close button by default (no drag handle).
  // Bottom drawers have the drag handle, so no close button by default.
  // Right drawers keep the close button by default.
  const showClose = showCloseButton ?? (variant === 'family' || side === 'right');

  return (
    <div className={cn('flex items-center gap-3 border-stroke-soft-200 px-2 py-3', className)} {...rest}>
      {children}

      {showClose && (
        <DrawerClose asChild>
          <CompactButton.Root variant="ghost" size="large" haptic="press">
            <CompactButton.Icon as={RiCloseLine} />
          </CompactButton.Root>
        </DrawerClose>
      )}
    </div>
  );
}
DrawerHeader.displayName = 'DrawerHeader';

// --- Title ---

const DrawerTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...rest }, forwardedRef) => {
  const { side } = useDrawerContext();

  if (side === 'bottom') {
    return (
      <VaulDrawer.Title
        ref={forwardedRef}
        className={cn('flex-1 text-label-lg text-text-strong-950', className)}
        {...rest}
      />
    );
  }

  return (
    <DialogPrimitive.Title
      ref={forwardedRef}
      className={cn('flex-1 text-label-lg text-text-strong-950', className)}
      {...rest}
    />
  );
});
DrawerTitle.displayName = 'DrawerTitle';

// --- Body ---

interface DrawerBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** When inside a family drawer, provide a unique key to animate between views. */
  viewKey?: string;
  /** Slide horizontally between views ('forward' = right→left, 'back' = left→right). Default: fade+scale. */
  direction?: 'forward' | 'back';
}

function DrawerBody({ className, children, viewKey, direction, ...rest }: DrawerBodyProps) {
  const { variant } = useDrawerContext();

  if (variant === 'family' && viewKey) {
    const slide = direction !== undefined;
    const offset = direction === 'back' ? -16 : 16;
    return (
      <div className={cn('flex-1 overflow-x-hidden', className)} {...rest}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={viewKey}
            initial={slide ? { opacity: 0, x: offset } : { opacity: 0, scale: 0.96 }}
            animate={slide ? { opacity: 1, x: 0 } : { opacity: 1, scale: 1 }}
            exit={slide ? { opacity: 0, x: -offset } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.27, ease: [0.26, 0.08, 0.25, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={cn('flex-1', className)} {...rest}>
      {children}
    </div>
  );
}
DrawerBody.displayName = 'DrawerBody';

// --- Footer ---

function DrawerFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center gap-4 border-stroke-soft-200 p-5', className)} {...rest} />;
}
DrawerFooter.displayName = 'DrawerFooter';

export {
  DrawerBody as Body,
  DrawerClose as Close,
  DrawerContent as Content,
  DrawerFooter as Footer,
  DrawerHandle as Handle,
  DrawerHeader as Header,
  DrawerNestedRoot as NestedRoot,
  DrawerRoot as Root,
  DrawerTitle as Title,
  DrawerTrigger as Trigger,
};
