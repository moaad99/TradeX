import { create } from 'zustand';
import type { MarketAsset, Position, OrderType, TradeHistory, AccountInfo, PortfolioAsset, Notification } from '@/types';
import { generateId } from '@/lib/utils';

interface TradingState {
  selectedSymbol: string;
  assets: Record<string, MarketAsset>;
  watchlist: string[];
  positions: Position[];
  orders: OrderType[];
  tradeHistory: TradeHistory[];
  account: AccountInfo;
  portfolio: PortfolioAsset[];
  notifications: Notification[];

  setSelectedSymbol: (symbol: string) => void;
  updateAssetPrice: (symbol: string, price: number) => void;
  setAssets: (assets: Record<string, MarketAsset>) => void;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  placeOrder: (order: Omit<OrderType, 'id' | 'createdAt' | 'status'>) => void;
  closePosition: (positionId: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

const defaultAccount: AccountInfo = {
  balance: 100000,
  equity: 100000,
  margin: 0,
  freeMargin: 100000,
  marginLevel: 0,
  totalPnl: 2450.32,
  todayPnl: 342.18,
};

export const useTradingStore = create<TradingState>((set, get) => ({
  selectedSymbol: 'XAUUSD',
  assets: {},
  watchlist: ['XAUUSD', 'BTCUSD', 'EURUSD', 'GBPUSD', 'AAPL', 'TSLA'],
  positions: [
    {
      id: 'pos-1',
      symbol: 'XAUUSD',
      side: 'long',
      entryPrice: 2340.50,
      currentPrice: 2345.80,
      quantity: 2,
      leverage: 100,
      margin: 4681,
      unrealizedPnl: 1060,
      realizedPnl: 0,
      stopLoss: 2320,
      takeProfit: 2380,
      openedAt: Date.now() - 3600000,
    },
    {
      id: 'pos-2',
      symbol: 'BTCUSD',
      side: 'short',
      entryPrice: 68500,
      currentPrice: 68200,
      quantity: 0.5,
      leverage: 10,
      margin: 3425,
      unrealizedPnl: 150,
      realizedPnl: 0,
      stopLoss: 69500,
      takeProfit: 66000,
      openedAt: Date.now() - 7200000,
    },
  ],
  orders: [
    {
      id: 'ord-1',
      symbol: 'EURUSD',
      side: 'buy',
      type: 'limit',
      quantity: 10000,
      price: 1.0780,
      stopLoss: 1.0740,
      takeProfit: 1.0860,
      status: 'pending',
      createdAt: Date.now() - 1800000,
    },
  ],
  tradeHistory: [
    { id: 'th-1', symbol: 'XAUUSD', side: 'buy', price: 2320.50, quantity: 1, total: 2320.50, fee: 2.32, timestamp: Date.now() - 86400000 },
    { id: 'th-2', symbol: 'BTCUSD', side: 'sell', price: 67800, quantity: 0.25, total: 16950, fee: 16.95, timestamp: Date.now() - 172800000 },
    { id: 'th-3', symbol: 'EURUSD', side: 'buy', price: 1.0825, quantity: 50000, total: 54125, fee: 5.41, timestamp: Date.now() - 259200000 },
    { id: 'th-4', symbol: 'TSLA', side: 'sell', price: 248.50, quantity: 20, total: 4970, fee: 4.97, timestamp: Date.now() - 345600000 },
    { id: 'th-5', symbol: 'GBPUSD', side: 'buy', price: 1.2680, quantity: 25000, total: 31700, fee: 3.17, timestamp: Date.now() - 432000000 },
  ],
  account: defaultAccount,
  portfolio: [
    { symbol: 'XAUUSD', name: 'Gold', quantity: 2, avgPrice: 2340.50, currentPrice: 2345.80, value: 4691.60, pnl: 1060, pnlPercent: 0.23, allocation: 35 },
    { symbol: 'BTCUSD', name: 'Bitcoin', quantity: 0.5, avgPrice: 68500, currentPrice: 68200, value: 34100, pnl: -150, pnlPercent: -0.44, allocation: 25 },
    { symbol: 'EURUSD', name: 'EUR/USD', quantity: 10000, avgPrice: 1.0820, currentPrice: 1.0835, value: 10835, pnl: 15, pnlPercent: 0.14, allocation: 15 },
    { symbol: 'AAPL', name: 'Apple Inc.', quantity: 50, avgPrice: 182.30, currentPrice: 185.60, value: 9280, pnl: 165, pnlPercent: 1.81, allocation: 15 },
    { symbol: 'TSLA', name: 'Tesla Inc.', quantity: 20, avgPrice: 245.00, currentPrice: 248.50, value: 4970, pnl: 70, pnlPercent: 1.43, allocation: 10 },
  ],
  notifications: [
    { id: 'n-1', type: 'success', title: 'Order Filled', message: 'XAUUSD Buy 2 lots filled at 2340.50', timestamp: Date.now() - 3600000, read: false },
    { id: 'n-2', type: 'warning', title: 'Margin Warning', message: 'Your margin level is approaching 150%', timestamp: Date.now() - 7200000, read: true },
    { id: 'n-3', type: 'info', title: 'Market Open', message: 'US markets are now open for trading', timestamp: Date.now() - 28800000, read: true },
  ],

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

  updateAssetPrice: (symbol, price) =>
    set((state) => {
      const asset = state.assets[symbol];
      if (!asset) return state;
      const change = price - asset.previousPrice;
      const changePercent = (change / asset.previousPrice) * 100;
      return {
        assets: {
          ...state.assets,
          [symbol]: {
            ...asset,
            previousPrice: asset.price,
            price,
            change24h: change,
            changePercent24h: changePercent,
            bid: price - asset.spread / 2,
            ask: price + asset.spread / 2,
            high24h: Math.max(asset.high24h, price),
            low24h: Math.min(asset.low24h, price),
          },
        },
        positions: state.positions.map((pos) =>
          pos.symbol === symbol
            ? {
                ...pos,
                currentPrice: price,
                unrealizedPnl:
                  pos.side === 'long'
                    ? (price - pos.entryPrice) * pos.quantity
                    : (pos.entryPrice - price) * pos.quantity,
              }
            : pos
        ),
      };
    }),

  setAssets: (assets) => set({ assets }),

  addToWatchlist: (symbol) =>
    set((state) => ({
      watchlist: state.watchlist.includes(symbol) ? state.watchlist : [...state.watchlist, symbol],
    })),

  removeFromWatchlist: (symbol) =>
    set((state) => ({
      watchlist: state.watchlist.filter((s) => s !== symbol),
    })),

  placeOrder: (order) => {
    const newOrder: OrderType = {
      ...order,
      id: generateId(),
      status: order.type === 'market' ? 'filled' : 'pending',
      createdAt: Date.now(),
      filledAt: order.type === 'market' ? Date.now() : undefined,
    };

    set((state) => {
      const newState: Partial<TradingState> = {
        orders: [...state.orders, newOrder],
      };

      if (order.type === 'market') {
        const newPosition: Position = {
          id: generateId(),
          symbol: order.symbol,
          side: order.side === 'buy' ? 'long' : 'short',
          entryPrice: order.price,
          currentPrice: order.price,
          quantity: order.quantity,
          leverage: 1,
          margin: order.price * order.quantity,
          unrealizedPnl: 0,
          realizedPnl: 0,
          stopLoss: order.stopLoss,
          takeProfit: order.takeProfit,
          openedAt: Date.now(),
        };
        newState.positions = [...state.positions, newPosition];
        newState.tradeHistory = [
          {
            id: generateId(),
            symbol: order.symbol,
            side: order.side,
            price: order.price,
            quantity: order.quantity,
            total: order.price * order.quantity,
            fee: order.price * order.quantity * 0.001,
            timestamp: Date.now(),
          },
          ...state.tradeHistory,
        ];
      }

      return newState;
    });

    get().addNotification({
      type: 'success',
      title: 'Order Placed',
      message: `${order.side.toUpperCase()} ${order.quantity} ${order.symbol} at ${order.price}`,
    });
  },

  closePosition: (positionId) =>
    set((state) => {
      const pos = state.positions.find((p) => p.id === positionId);
      if (!pos) return state;
      return {
        positions: state.positions.filter((p) => p.id !== positionId),
        tradeHistory: [
          {
            id: generateId(),
            symbol: pos.symbol,
            side: pos.side === 'long' ? 'sell' : 'buy',
            price: pos.currentPrice,
            quantity: pos.quantity,
            total: pos.currentPrice * pos.quantity,
            fee: pos.currentPrice * pos.quantity * 0.001,
            timestamp: Date.now(),
          },
          ...state.tradeHistory,
        ],
        account: {
          ...state.account,
          balance: state.account.balance + pos.unrealizedPnl,
          totalPnl: state.account.totalPnl + pos.unrealizedPnl,
        },
      };
    }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: generateId(),
          timestamp: Date.now(),
          read: false,
        },
        ...state.notifications,
      ],
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  clearNotifications: () => set({ notifications: [] }),
}));
