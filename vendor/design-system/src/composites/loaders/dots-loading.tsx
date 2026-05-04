'use client';

/**
 * Subtle three-dot loading indicator for portfolio tables.
 */

export function DotsLoading() {
  return (
    <div className="flex items-center justify-center gap-1 py-2" role="status" aria-live="polite" aria-label="Loading">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="size-1.5 rounded-full bg-text-soft-400"
          style={{
            animation: `dot-pulse 1.4s ease-in-out ${i * 0.16}s infinite`,
          }}
        />
      ))}

      <style>{`
        @keyframes dot-pulse {
          0%, 80%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          40% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
