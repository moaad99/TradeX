'use client';

import { useEffect, useRef } from 'react';
import { wsSimulator } from '@/services/websocket-simulator';
import { useTradingStore } from '@/store/trading-store';
import { getInitialAssets } from '@/services/market-data';

export function useWebSocket() {
  const { setAssets, updateAssetPrice, assets } = useTradingStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initialAssets = getInitialAssets();
    setAssets(initialAssets);

    wsSimulator.connect(initialAssets);
    const unsub = wsSimulator.subscribe((symbol, price) => {
      updateAssetPrice(symbol, price);
    });

    return () => {
      unsub();
      wsSimulator.disconnect();
      initialized.current = false;
    };
  }, [setAssets, updateAssetPrice]);

  return { assets, connected: wsSimulator.isConnected() };
}
