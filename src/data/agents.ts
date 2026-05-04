// Mock agent fixtures for the share-agent prototype.
// Lever copy + prose blocks are placeholder design copy inspired by the
// Telegram-shareable screenshot Yash flagged as the strongest example.

export type LeverProminence = 'primary' | 'standard' | 'advanced';

type LeverBase = {
  name: string;
  label: string;
  description: string;
  prominence?: LeverProminence;
};

export type RangeLever = LeverBase & {
  kind: 'range';
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
};

export type EnumLever = LeverBase & {
  kind: 'enum';
  defaultValue: string;
  options: { value: string; label: string }[];
  recommendedValue?: string;
};

export type TextLever = LeverBase & {
  kind: 'text';
  defaultValue: string;
  placeholder?: string;
  // Optional search-and-select. When present, the row renders a combobox
  // (input + dropdown of filtered suggestions) instead of a plain input.
  // The user can still type freeform — suggestions are convenience, not a
  // restriction.
  suggestions?: string[];
};

export type Lever = RangeLever | EnumLever | TextLever;

export type ProseToken = string | { kind: 'pill'; value: string; accent?: boolean };

export type MoneyFlowStep = {
  label: string;
  detail: string;
  metric: string;
  icon: 'wallet' | 'split' | 'wave' | 'coin' | 'layers' | 'arrow-down';
  service: {
    name: string;
    tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow';
  };
  prose: ProseToken[];
};

export type Protocol = {
  name: string;
  symbol: string; // single-letter / short label, used for the avatar fallback
  tone: 'pink' | 'blue' | 'purple' | 'green' | 'sky' | 'yellow' | 'red';
};

export type SharedAgent = {
  slug: string;
  name: string;
  tagline: string; // 1-line hero description
  description: string; // longer paragraph
  sharer: { handle: string; wallet: string; avatarTone: 'pink' | 'blue' | 'purple' | 'green' };
  version: number;
  updatedAt: string; // human-readable
  clones: number;
  lastSuccessfulRun: string;
  sharerAgentCount: number;
  protocols: Protocol[];
  moneyFlow: {
    capitalIn: MoneyFlowStep;
    path: MoneyFlowStep[];
    pnlRealization: MoneyFlowStep;
    capitalOut: MoneyFlowStep;
  };
  levers: Lever[];
  setup: string[];
  example: string;
  commands: { name: string; description: string }[];
  footnote: string;
};

export const AGENTS: Record<string, SharedAgent> = {
  'polymarket-btc-bot': {
    slug: 'polymarket-btc-bot',
    name: 'Polymarket BTC Bot',
    tagline: 'Arbitrage bot — buys both sides of BTC markets, exits the winner at a profit.',
    description:
      "This agent continuously scans Polymarket's BTC outcome markets, hunting for moments when the YES and NO sides sum below par. When such a window opens, the bot enters both legs simultaneously through Polymarket's CLOB infrastructure, locking in a guaranteed cost basis below $1. It then waits for one leg to drift above your configured profit threshold, sells the winning leg at market, and lets the losing leg expire worthless against resolution. The bot manages position sizing per side, tracks book depth before entering, and auto-pauses when liquidity drops below safe thresholds — keeping you in the trade only when the spread economics make sense.",
    sharer: { handle: 'kanishq', wallet: '0x4F1c…9aA3', avatarTone: 'pink' },
    version: 3,
    updatedAt: '2 hours ago',
    clones: 47,
    lastSuccessfulRun: 'ran 12m ago',
    sharerAgentCount: 3,
    protocols: [
      { name: 'Polymarket', symbol: 'P', tone: 'purple' },
      { name: 'USDC', symbol: '$', tone: 'green' },
    ],
    moneyFlow: {
      capitalIn: {
        label: 'Capital in',
        detail: 'USDC drawn from your Suzi wallet. The bot only deploys what it needs to enter a single position pair.',
        metric: '$2 per side',
        icon: 'wallet',
        service: { name: 'Suzi Wallet', tone: 'green' },
        prose: ['Spend ', { kind: 'pill', value: '$2' }, ' USDC per side per market entry.'],
      },
      path: [
        {
          label: 'Both-sides entry',
          detail: 'When YES + NO ≤ par on a target market, the bot places a buy on each side via CLOB.',
          metric: '$0.95 ≤ $1 par',
          icon: 'split',
          service: { name: 'Polymarket', tone: 'purple' },
          prose: [
            'When YES + NO ≤ ',
            { kind: 'pill', value: '$1 par' },
            ', buy ',
            { kind: 'pill', value: 'YES' },
            ' and ',
            { kind: 'pill', value: 'NO' },
            ' on each market.',
          ],
        },
        {
          label: 'Wait for drift',
          detail:
            'The position sits flat. The bot watches the spread between the two legs and waits for one to cross the profit threshold.',
          metric: '+5% threshold',
          icon: 'wave',
          service: { name: 'Monitor', tone: 'blue' },
          prose: ['Hold flat until spread crosses ', { kind: 'pill', value: '+5%' }, ' threshold.'],
        },
      ],
      pnlRealization: {
        label: 'Profit realization',
        detail:
          'Once the winning leg crosses `profitThresholdPercent`, the bot sells it as a market order. The losing leg is held to resolution where it pays $0 — booked as the fixed cost.',
        metric: '~$0.46 edge',
        icon: 'coin',
        service: { name: 'Polymarket', tone: 'pink' },
        prose: [
          'Sell winning leg at market. Captures ',
          { kind: 'pill', value: '~$0.46', accent: true },
          ' edge per pair.',
        ],
      },
      capitalOut: {
        label: 'Capital out',
        detail: 'Realized USDC returns to your Suzi wallet on every fill. No idle funds parked in the bot.',
        metric: '$2.46 USDC',
        icon: 'wallet',
        service: { name: 'Suzi Wallet', tone: 'green' },
        prose: [
          'Realized USDC back to wallet — ',
          { kind: 'pill', value: '$2.46', accent: true },
          ' net per pair.',
        ],
      },
    },
    levers: [
      {
        kind: 'range',
        name: 'buyAmountPerSide',
        label: 'Capital per leg',
        description: 'USD spent on each leg per market entry. Both legs entered simultaneously.',
        defaultValue: 2,
        min: 0.5,
        max: 10,
        step: 0.5,
        unit: 'USD',
        prominence: 'primary',
      },
      {
        kind: 'range',
        name: 'profitThresholdPercent',
        label: 'Take-profit threshold',
        description: 'How far the winning leg must move before the bot sells.',
        defaultValue: 5,
        min: 2,
        max: 10,
        step: 0.5,
        unit: '%',
        prominence: 'standard',
      },
      {
        kind: 'text',
        name: 'marketIds',
        label: 'Markets to watch',
        description: 'Which Polymarket markets the bot watches. Leave on auto to use the live BTC daily set.',
        defaultValue: 'auto',
        placeholder: 'auto',
        prominence: 'standard',
        suggestions: ['auto', 'BTC daily', 'BTC weekly', 'ETH daily', 'ETH weekly', 'custom'],
      },
      {
        kind: 'enum',
        name: 'signatureType',
        label: 'Wallet signature scheme',
        description: 'CLOB signature variant. Leave at default unless your wallet requires a specific scheme.',
        defaultValue: '1',
        options: [
          { value: '0', label: '0' },
          { value: '1', label: '1' },
          { value: '2', label: '2' },
        ],
        recommendedValue: '1',
        prominence: 'advanced',
      },
    ],
    setup: [
      'Connect (or fund) your Suzi-managed EVM wallet — needs USDC on Polygon.',
      'Pick the markets — leave `marketIds` empty to track the daily BTC set automatically.',
      'Set `buyAmountPerSide` — start small while you watch the bot.',
      'Set `profitThresholdPercent` — 5% is the recommended starting point.',
    ],
    example: 'Run with $2 per side and a 5% take-profit. Realistic on BTC dailies during liquid hours.',
    commands: [
      { name: 'activate', description: 'start the bot once configured' },
      { name: 'status', description: 'check current positions and PnL' },
      { name: 'pause', description: 'stop entering new positions; existing legs remain open' },
      { name: 'close', description: 'exit all open legs at market and stop' },
    ],
    footnote: 'Works best on BTC daily markets with deep CLOB books. The bot auto-pauses if liquidity drops below the entry threshold.',
  },
  'stealth-sell-dlmm': {
    slug: 'stealth-sell-dlmm',
    name: 'Stealth Sell via Meteora DLMM',
    tagline: 'Passively sell any SPL token through liquidity — no visible sell orders on the chart.',
    description:
      "This agent quietly converts your SPL token holdings into USDC by depositing them as one-sided liquidity on a Meteora DLMM pool. Rather than placing visible sell orders that telegraph your position, it spreads your tokens across a configurable price range above spot — looking like ordinary liquidity provision while functioning as a slow-motion TWAP exit. As price climbs through each bin in your range, the bin auto-converts your token into USDC at the bin's price. When the position drains past your threshold (default 95%), it pulls remaining liquidity and accumulated USDC back to your Solana wallet.",
    sharer: { handle: 'srini', wallet: '7Xk2…fp9R', avatarTone: 'green' },
    version: 1,
    updatedAt: '5 days ago',
    clones: 6,
    lastSuccessfulRun: 'ran 2h ago',
    sharerAgentCount: 1,
    protocols: [
      { name: 'Meteora DLMM', symbol: 'M', tone: 'pink' },
      { name: 'Solana', symbol: 'S', tone: 'sky' },
      { name: 'USDC', symbol: '$', tone: 'green' },
    ],
    moneyFlow: {
      capitalIn: {
        label: 'Capital in',
        detail: 'Your SPL token (any DLMM-paired asset) goes in from your Suzi-managed Solana wallet.',
        metric: '100 JTO',
        icon: 'wallet',
        service: { name: 'Suzi Wallet', tone: 'green' },
        prose: ['Deposit ', { kind: 'pill', value: '100 JTO' }, ' from your Solana wallet.'],
      },
      path: [
        {
          label: 'Deposit as sell-side LP',
          detail: 'The bot opens a one-sided position on the Meteora DLMM pool, spread across your chosen price range.',
          metric: 'range +2% to +15%',
          icon: 'layers',
          service: { name: 'Meteora DLMM', tone: 'pink' },
          prose: [
            'Open one-sided LP across ',
            { kind: 'pill', value: '+2% to +15%' },
            ' range above spot price.',
          ],
        },
        {
          label: 'Drift through range',
          detail:
            'Each time price ticks through a bin, that bin auto-swaps your token for USDC. To other traders this looks like normal LP — there is no sell order on the chart.',
          metric: 'auto-swap per bin',
          icon: 'arrow-down',
          service: { name: 'Monitor', tone: 'blue' },
          prose: [
            'Each price tick auto-swaps a bin’s worth of token into ',
            { kind: 'pill', value: 'USDC' },
            '.',
          ],
        },
      ],
      pnlRealization: {
        label: 'Profit realization',
        detail:
          'USDC accumulates inside the position bin-by-bin. The bot tracks drain progress as a percentage of your starting size.',
        metric: '0% → 95% drained',
        icon: 'coin',
        service: { name: 'Meteora DLMM', tone: 'pink' },
        prose: [
          'Position drains from ',
          { kind: 'pill', value: '0%' },
          ' to ',
          { kind: 'pill', value: '95%', accent: true },
          ' as price climbs through range.',
        ],
      },
      capitalOut: {
        label: 'Capital out',
        detail: 'When the position hits 95% drained (or you call `close`), the bot pulls all remaining liquidity and any USDC back to wallet.',
        metric: '~$320 USDC',
        icon: 'wallet',
        service: { name: 'Suzi Wallet', tone: 'green' },
        prose: [
          'Pull remaining liquidity. Realized ',
          { kind: 'pill', value: '~$320 USDC', accent: true },
          ' back to wallet.',
        ],
      },
    },
    levers: [
      {
        kind: 'text',
        name: 'token',
        label: 'Token to sell',
        description: 'Which SPL token to sell. Pick from your wallet holdings on activation.',
        defaultValue: 'wallet pick',
        placeholder: 'wallet pick',
        suggestions: ['wallet pick', 'USDC', 'BONK', 'WIF', 'JTO', 'PYTH', 'JUP'],
        prominence: 'primary',
      },
      {
        kind: 'text',
        name: 'amount',
        label: 'Amount',
        description: 'How much to sell — a token amount or "all".',
        defaultValue: 'all',
        placeholder: 'all',
        suggestions: ['all', '75%', '50%', '25%', '10%'],
        prominence: 'primary',
      },
      {
        kind: 'range',
        name: 'rangeStartPercent',
        label: 'Range start',
        description: 'Where the sell range starts, as % above current price.',
        defaultValue: 2,
        min: 1,
        max: 10,
        step: 1,
        unit: '%',
        prominence: 'standard',
      },
      {
        kind: 'range',
        name: 'rangeEndPercent',
        label: 'Range end',
        description: 'Where the sell range ends, as % above current price. Wider range = slower drain.',
        defaultValue: 15,
        min: 10,
        max: 30,
        step: 1,
        unit: '%',
        prominence: 'standard',
      },
      {
        kind: 'range',
        name: 'autoCloseAtDrain',
        label: 'Auto-close threshold',
        description: 'Drain percentage at which the bot auto-pulls the remainder.',
        defaultValue: 95,
        min: 50,
        max: 100,
        step: 5,
        unit: '%',
        prominence: 'advanced',
      },
    ],
    setup: [
      'Pick the token — must have a Meteora DLMM pool with decent liquidity.',
      'Pick how much — amount or "all".',
      'Set the range — what % above current price to start and stop selling.',
      'Activate. The bot opens the position; you watch drain in `status`.',
    ],
    example: 'Sell all my JTO from +2% to +15%. As price climbs through that range, JTO auto-converts to USDC.',
    commands: [
      { name: 'deploy', description: 'open the sell-side LP position' },
      { name: 'status', description: 'check current position and drain percentage' },
      { name: 'close', description: 'pull remaining liquidity and USDC back to wallet' },
    ],
    footnote: 'Works with any token that has a Meteora DLMM pool with decent liquidity. The bot auto-closes at 95% drain by default.',
  },
};

export const AGENT_SLUGS = Object.keys(AGENTS);

export function getAgent(slug: string): SharedAgent | null {
  return AGENTS[slug] ?? null;
}
