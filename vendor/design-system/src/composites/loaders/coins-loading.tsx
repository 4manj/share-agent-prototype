'use client';

/**
 * Coin-stacking loading animation for portfolio tables.
 *
 * Coins appear one-by-one, stacking on top of each other with a slight
 * overlap. Once all are stacked, they fade out and the cycle repeats.
 */

const COIN_COUNT = 4;
const COIN_SIZE = 24;
const OVERLAP = 14;
const ANIM_DURATION = 2.4;
const COIN_DELAY = 0.3;

export function CoinsLoading() {
  const totalWidth = (COIN_COUNT - 1) * OVERLAP + COIN_SIZE;

  return (
    <div className="flex items-center justify-center py-2" role="status" aria-live="polite" aria-label="Loading">
      <div className="relative" style={{ height: COIN_SIZE + 2, width: totalWidth }}>
        {Array.from({ length: COIN_COUNT }, (_, i) => (
          <div
            key={i}
            className="absolute top-0"
            style={{
              animation: `coin-stack ${ANIM_DURATION}s ease-in-out ${i * COIN_DELAY}s infinite`,
              left: i * OVERLAP,
              zIndex: COIN_COUNT - i,
            }}
          >
            <div
              className="rounded-full border border-white/5 bg-bg-soft-200"
              style={{
                height: COIN_SIZE,
                width: COIN_SIZE,
              }}
            />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes coin-stack {
          0% {
            opacity: 0;
            transform: translateY(-8px);
          }
          15%, 75% {
            opacity: 1;
            transform: translateY(0);
          }
          90%, 100% {
            opacity: 0;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
