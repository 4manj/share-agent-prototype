import React, { useId } from 'react';

type ScanlinesBgProps = {
  className?: string; // e.g. "opacity-10 text-white"
  strokeWidth?: number; // thickness of lines
  step?: number; // grid size (default 5)
};

export function ScanlinesBg({ className = '', strokeWidth = 1, step = 10 }: ScanlinesBgProps) {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={`scanlines-${id}`} width={step} height={step} patternUnits="userSpaceOnUse">
          <line x1="0" y1={step} x2={step} y2="0" stroke="currentColor" strokeWidth={strokeWidth} />
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill={`url(#scanlines-${id})`} />
    </svg>
  );
}
