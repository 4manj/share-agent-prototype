'use client';

import { createContext, type ReactNode, useContext } from 'react';

export type HapticType =
  | 'selection'
  | 'press'
  | 'primaryAction'
  | 'destructive'
  | 'success'
  | 'error'
  | 'warning'
  | 'expand';

const HapticContext = createContext<((type: HapticType) => void) | null>(null);

export function HapticProvider({ children, onHaptic }: { children: ReactNode; onHaptic: (type: HapticType) => void }) {
  return <HapticContext value={onHaptic}>{children}</HapticContext>;
}

export function useHapticContext() {
  return useContext(HapticContext);
}

/**
 * Returns the original handler when no haptic prop is set.
 * When haptic is set, returns a wrapper that fires the haptic then calls the handler.
 * No useCallback — avoids false memoization from unstable handler refs.
 */
export function useHapticHandler<E>(
  haptic: HapticType | undefined,
  handler: ((e: E) => void) | undefined,
): ((e: E) => void) | undefined {
  const hapticFn = useHapticContext();

  if (!haptic) return handler;

  return (e: E) => {
    hapticFn?.(haptic);
    handler?.(e);
  };
}
