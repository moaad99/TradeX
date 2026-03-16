import type { MarketAsset, CandlestickData, EconomicEvent, NewsItem } from '@/types';
import { randomInRange } from '@/lib/utils';

const BASE_ASSETS: MarketAsset[] = [
  {
    id: 'xauusd', symbol: 'XAUUSD', name: 'Gold', category: 'commodities',
    price: 2345.80, previousPrice: 2340.50, change24h: 5.30, changePercent24h: 0.23,
    high24h: 2358.40, low24h: 2328.20, volume24h: 182400, bid: 2345.60, ask: 2346.00, spread: 0.40,
  },
  {
    id: 'btcusd', symbol: 'BTCUSD', name: 'Bitcoin', category: 'crypto',
    price: 68200, previousPrice: 67850, change24h: 350, changePercent24h: 0.52,
    high24h: 69100, low24h: 66800, volume24h: 28500000000, bid: 68195, ask: 68205, spread: 10,
  },
  {
    id: 'eurusd', symbol: 'EURUSD', name: 'EUR/USD', category: 'forex',
    price: 1.0835, previousPrice: 1.0820, change24h: 0.0015, changePercent24h: 0.14,
    high24h: 1.0868, low24h: 1.0798, volume24h: 5200000000, bid: 1.08348, ask: 1.08352, spread: 0.00004,
  },
  {
    id: 'gbpusd', symbol: 'GBPUSD', name: 'GBP/USD', category: 'forex',
    price: 1.2685, previousPrice: 1.2670, change24h: 0.0015, changePercent24h: 0.12,
    high24h: 1.2720, low24h: 1.2640, volume24h: 3100000000, bid: 1.26848, ask: 1.26852, spread: 0.00004,
  },
  {
    id: 'aapl', symbol: 'AAPL', name: 'Apple Inc.', category: 'stocks',
    price: 185.60, previousPrice: 184.20, change24h: 1.40, changePercent24h: 0.76,
    high24h: 187.10, low24h: 183.50, volume24h: 52000000, bid: 185.58, ask: 185.62, spread: 0.04,
  },
  {
    id: 'tsla', symbol: 'TSLA', name: 'Tesla Inc.', category: 'stocks',
    price: 248.50, previousPrice: 245.80, change24h: 2.70, changePercent24h: 1.10,
    high24h: 252.30, low24h: 243.10, volume24h: 78000000, bid: 248.48, ask: 248.52, spread: 0.04,
  },
  {
    id: 'ethusd', symbol: 'ETHUSD', name: 'Ethereum', category: 'crypto',
    price: 3580, previousPrice: 3540, change24h: 40, changePercent24h: 1.13,
    high24h: 3620, low24h: 3490, volume24h: 15000000000, bid: 3579, ask: 3581, spread: 2,
  },
  {
    id: 'usdjpy', symbol: 'USDJPY', name: 'USD/JPY', category: 'forex',
    price: 151.85, previousPrice: 151.20, change24h: 0.65, changePercent24h: 0.43,
    high24h: 152.30, low24h: 150.80, volume24h: 4100000000, bid: 151.848, ask: 151.852, spread: 0.004,
  },
];

export function getInitialAssets(): Record<string, MarketAsset> {
  const map: Record<string, MarketAsset> = {};
  BASE_ASSETS.forEach((a) => { map[a.symbol] = a; });
  return map;
}

export function simulatePriceUpdate(asset: MarketAsset): number {
  const volatility = getVolatility(asset.symbol);
  const change = asset.price * randomInRange(-volatility, volatility);
  return Math.max(asset.price + change, asset.price * 0.9);
}

function getVolatility(symbol: string): number {
  const map: Record<string, number> = {
    XAUUSD: 0.0003, BTCUSD: 0.001, EURUSD: 0.00005, GBPUSD: 0.00005,
    AAPL: 0.0004, TSLA: 0.0008, ETHUSD: 0.0012, USDJPY: 0.00005,
  };
  return map[symbol] ?? 0.0003;
}

export function generateCandlestickData(symbol: string, timeframe: string, count = 200): CandlestickData[] {
  const asset = BASE_ASSETS.find((a) => a.symbol === symbol);
  if (!asset) return [];

  const now = Date.now();
  const intervalMs = getIntervalMs(timeframe);
  const data: CandlestickData[] = [];
  let price = asset.price * (1 - randomInRange(-0.05, 0.05));
  const vol = getVolatility(symbol) * 10;

  for (let i = count - 1; i >= 0; i--) {
    const time = Math.floor((now - i * intervalMs) / 1000);
    const open = price;
    const change1 = price * randomInRange(-vol, vol);
    const change2 = price * randomInRange(-vol, vol);
    const high = Math.max(open, open + change1, open + change2) + Math.abs(price * randomInRange(0, vol));
    const low = Math.min(open, open + change1, open + change2) - Math.abs(price * randomInRange(0, vol));
    const close = open + price * randomInRange(-vol, vol);
    const volume = Math.floor(randomInRange(1000, 10000));
    data.push({ time, open, high, low, close: Math.max(close, low), volume });
    price = close;
  }

  return data;
}

function getIntervalMs(tf: string): number {
  const map: Record<string, number> = {
    '1m': 60000, '5m': 300000, '15m': 900000, '1h': 3600000,
    '4h': 14400000, '1D': 86400000, '1W': 604800000, '1M': 2592000000,
  };
  return map[tf] ?? 3600000;
}

export const ECONOMIC_EVENTS: EconomicEvent[] = [
  { id: 'e1', title: 'Non-Farm Payrolls', country: 'United States', countryCode: 'US', currency: 'USD', impact: 'high', time: '08:30', date: '2026-03-20', actual: '275K', forecast: '200K', previous: '229K' },
  { id: 'e2', title: 'CPI m/m', country: 'United States', countryCode: 'US', currency: 'USD', impact: 'high', time: '08:30', date: '2026-03-18', forecast: '0.3%', previous: '0.4%' },
  { id: 'e3', title: 'Interest Rate Decision', country: 'European Union', countryCode: 'EU', currency: 'EUR', impact: 'high', time: '12:45', date: '2026-03-19', forecast: '4.25%', previous: '4.50%' },
  { id: 'e4', title: 'GDP q/q', country: 'United Kingdom', countryCode: 'GB', currency: 'GBP', impact: 'high', time: '06:00', date: '2026-03-21', forecast: '0.2%', previous: '0.1%' },
  { id: 'e5', title: 'Retail Sales m/m', country: 'United States', countryCode: 'US', currency: 'USD', impact: 'medium', time: '08:30', date: '2026-03-17', forecast: '0.5%', previous: '0.3%' },
  { id: 'e6', title: 'Employment Change', country: 'Australia', countryCode: 'AU', currency: 'AUD', impact: 'medium', time: '00:30', date: '2026-03-17', forecast: '25.0K', previous: '15.5K' },
  { id: 'e7', title: 'BOJ Policy Rate', country: 'Japan', countryCode: 'JP', currency: 'JPY', impact: 'high', time: '03:00', date: '2026-03-22', forecast: '0.25%', previous: '0.25%' },
  { id: 'e8', title: 'PMI Manufacturing', country: 'Germany', countryCode: 'DE', currency: 'EUR', impact: 'medium', time: '07:30', date: '2026-03-18', forecast: '47.5', previous: '46.5' },
  { id: 'e9', title: 'Trade Balance', country: 'China', countryCode: 'CN', currency: 'CNY', impact: 'medium', time: '02:00', date: '2026-03-19', forecast: '85.0B', previous: '72.4B' },
  { id: 'e10', title: 'Unemployment Rate', country: 'Canada', countryCode: 'CA', currency: 'CAD', impact: 'medium', time: '08:30', date: '2026-03-20', forecast: '5.8%', previous: '5.7%' },
];

export const NEWS_ITEMS: NewsItem[] = [
  { id: 'n1', title: 'Fed Signals Potential Rate Cut in June Meeting', summary: 'Federal Reserve officials indicated growing confidence in disinflation progress, hinting at possible rate adjustments in the upcoming June FOMC meeting.', source: 'Reuters', url: '#', sentiment: 'bullish', impact: 'high', relatedAssets: ['XAUUSD', 'EURUSD', 'BTCUSD'], publishedAt: '2026-03-16T08:30:00Z' },
  { id: 'n2', title: 'Bitcoin ETF Inflows Hit New Weekly Record', summary: 'Spot Bitcoin ETFs recorded over $2.3 billion in weekly net inflows, driven by institutional demand and macro uncertainty.', source: 'Bloomberg', url: '#', sentiment: 'bullish', impact: 'high', relatedAssets: ['BTCUSD', 'ETHUSD'], publishedAt: '2026-03-16T07:15:00Z' },
  { id: 'n3', title: 'ECB Maintains Hawkish Stance Despite Slowdown', summary: 'The European Central Bank held rates steady, citing persistent core inflation despite weakening economic indicators across the eurozone.', source: 'Financial Times', url: '#', sentiment: 'bearish', impact: 'high', relatedAssets: ['EURUSD', 'GBPUSD'], publishedAt: '2026-03-16T06:00:00Z' },
  { id: 'n4', title: 'Gold Surges Past $2,350 on Safe-Haven Demand', summary: 'Gold prices rally to new session highs as geopolitical tensions and inflation concerns drive investors toward safe-haven assets.', source: 'CNBC', url: '#', sentiment: 'bullish', impact: 'medium', relatedAssets: ['XAUUSD'], publishedAt: '2026-03-15T22:00:00Z' },
  { id: 'n5', title: 'Tesla Deliveries Beat Estimates by 15%', summary: 'Tesla reported Q1 vehicle deliveries significantly above analyst estimates, boosted by strong demand for Model Y refresh.', source: 'MarketWatch', url: '#', sentiment: 'bullish', impact: 'medium', relatedAssets: ['TSLA'], publishedAt: '2026-03-15T18:00:00Z' },
  { id: 'n6', title: 'US Dollar Weakens as Treasury Yields Decline', summary: 'The greenback fell against major peers as 10-year Treasury yields slipped to 4.15%, reflecting growing dovish Fed expectations.', source: 'WSJ', url: '#', sentiment: 'bearish', impact: 'medium', relatedAssets: ['EURUSD', 'GBPUSD', 'USDJPY'], publishedAt: '2026-03-15T15:30:00Z' },
  { id: 'n7', title: 'Apple Announces AI-Powered Features for WWDC', summary: 'Apple leaked new AI capabilities ahead of WWDC, including on-device LLMs and enhanced Siri, driving positive sentiment.', source: 'TechCrunch', url: '#', sentiment: 'bullish', impact: 'medium', relatedAssets: ['AAPL'], publishedAt: '2026-03-15T12:00:00Z' },
  { id: 'n8', title: 'Crude Oil Drops on Unexpected Inventory Build', summary: 'Oil prices fell after the EIA reported a larger-than-expected crude inventory build, signaling potential demand weakness.', source: 'Reuters', url: '#', sentiment: 'bearish', impact: 'low', relatedAssets: ['XAUUSD'], publishedAt: '2026-03-15T10:00:00Z' },
];
