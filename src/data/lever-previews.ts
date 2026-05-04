// Preview-line generators, looked up by lever name at render time.
// Kept separate from `agents.ts` so the lever data stays JSON-serializable
// across the server-to-client component boundary.

type Preview = (value: number | string) => string;

export const LEVER_PREVIEWS: Record<string, Preview> = {
  // polymarket-btc-bot
  buyAmountPerSide: (v) => `≈ $${(Number(v) * 2 * 3).toFixed(2)} deployed across 3 BTC markets`,
  profitThresholdPercent: (v) => `Bot exits the winning leg once it gains ${v}%`,
  marketIds: (v) => {
    const s = String(v);
    if (s === 'auto' || s.trim() === '') {
      return 'Tracks the live BTC daily market set, refreshed each day';
    }
    const count = s.split(',').filter(Boolean).length;
    return `Watching ${count} custom market${count === 1 ? '' : 's'}`;
  },

  // stealth-sell-dlmm
  token: (v) => {
    const s = String(v);
    return s === 'wallet pick' || s.trim() === ''
      ? 'You’ll choose the token from your wallet at activation'
      : `Selling your ${s.toUpperCase()} position`;
  },
  amount: (v) => {
    const s = String(v);
    return s === 'all' || s.trim() === ''
      ? 'Drains the entire position into USDC'
      : `Selling ${s} of the position`;
  },
  rangeStartPercent: (v) => `Selling begins +${v}% above current price`,
  rangeEndPercent: (v) => `Selling completes by +${v}% — wider = slower drain`,
  autoCloseAtDrain: (v) => `Position auto-closes once ${v}% drained`,
};
