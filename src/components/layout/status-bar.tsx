'use client';

import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Clock, Cpu, HardDrive } from 'lucide-react';
import { useTradingStore } from '@/store/trading-store';
import { cn } from '@/lib/utils';

export function StatusBar() {
  const { positions, orders } = useTradingStore();
  const [time, setTime] = useState(new Date());
  const [connected, setConnected] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'pending').length;

  return (
    <footer className="h-6 bg-panel border-t border-border flex items-center justify-between px-3 text-[10px] text-muted-foreground select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          {connected ? (
            <Wifi className="h-3 w-3 text-emerald-400" />
          ) : (
            <WifiOff className="h-3 w-3 text-red-400" />
          )}
          <span className={connected ? 'text-emerald-400' : 'text-red-400'}>
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <span>Positions: {positions.length}</span>
        <span>Pending Orders: {pendingOrders}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Cpu className="h-3 w-3" />
          <span>Latency: 12ms</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>{time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>
        <span className="text-muted-foreground/60">TradeX v1.0.0</span>
      </div>
    </footer>
  );
}
