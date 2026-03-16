import { simulatePriceUpdate } from './market-data';
import type { MarketAsset } from '@/types';

type PriceCallback = (symbol: string, price: number) => void;

class WebSocketSimulator {
  private interval: ReturnType<typeof setInterval> | null = null;
  private callbacks: PriceCallback[] = [];
  private assets: Record<string, MarketAsset> = {};
  private running = false;

  connect(assets: Record<string, MarketAsset>) {
    this.assets = { ...assets };
    if (this.running) return;
    this.running = true;

    this.interval = setInterval(() => {
      const symbols = Object.keys(this.assets);
      const updatesPerTick = Math.min(3, symbols.length);
      const shuffled = symbols.sort(() => Math.random() - 0.5).slice(0, updatesPerTick);

      shuffled.forEach((symbol) => {
        const asset = this.assets[symbol];
        if (!asset) return;
        const newPrice = simulatePriceUpdate(asset);
        this.assets[symbol] = { ...asset, previousPrice: asset.price, price: newPrice };
        this.callbacks.forEach((cb) => cb(symbol, newPrice));
      });
    }, 1000);
  }

  subscribe(callback: PriceCallback) {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter((cb) => cb !== callback);
    };
  }

  disconnect() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.running = false;
    this.callbacks = [];
  }

  isConnected() {
    return this.running;
  }
}

export const wsSimulator = new WebSocketSimulator();
