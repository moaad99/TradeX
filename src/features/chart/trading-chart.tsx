'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  createChart, CandlestickSeries, HistogramSeries, LineSeries,
  type IChartApi, type ISeriesApi, ColorType, CrosshairMode, type UTCTimestamp
} from 'lightweight-charts';
import { Maximize2, Minimize2, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTradingStore } from '@/store/trading-store';
import { useUIStore } from '@/store/ui-store';
import { generateCandlestickData } from '@/services/market-data';
import type { Timeframe } from '@/types';
import { cn, formatCurrency } from '@/lib/utils';

const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1h', '4h', '1D', '1W', '1M'];

const INDICATORS = [
  { id: 'ma20', label: 'MA 20', active: true },
  { id: 'ma50', label: 'MA 50', active: false },
  { id: 'ma200', label: 'MA 200', active: false },
  { id: 'bb', label: 'Bollinger', active: false },
];

export function TradingChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  const { selectedSymbol, assets } = useTradingStore();
  const { timeframe, setTimeframe, chartFullscreen, toggleChartFullscreen } = useUIStore();
  const [indicators, setIndicators] = useState(INDICATORS);
  const [showIndicators, setShowIndicators] = useState(false);
  const [crosshairData, setCrosshairData] = useState<{ time: string; o: number; h: number; l: number; c: number } | null>(null);

  const currentAsset = assets[selectedSymbol];

  const initChart = useCallback(() => {
    if (!chartContainerRef.current) return;

    if (chartRef.current) {
      try {
        chartRef.current.remove();
      } catch {}
      chartRef.current = null;
    }

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: 'rgba(255, 255, 255, 0.5)',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.04)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.04)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: 'rgba(255, 255, 255, 0.2)', width: 1, style: 2 },
        horzLine: { color: 'rgba(255, 255, 255, 0.2)', width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        scaleMargins: { top: 0.1, bottom: 0.25 },
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: { vertTouchDrag: false },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderDownColor: '#ef4444',
      borderUpColor: '#22c55e',
      wickDownColor: '#ef4444',
      wickUpColor: '#22c55e',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    const data = generateCandlestickData(selectedSymbol, timeframe);

    candleSeries.setData(data.map((d) => ({
      time: d.time as UTCTimestamp,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    })));

    volumeSeries.setData(data.map((d) => ({
      time: d.time as UTCTimestamp,
      value: d.volume,
      color: d.close >= d.open ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)',
    })));

    const showMa20 = indicators.find((i) => i.id === 'ma20')?.active;
    if (showMa20) {
      const maSeries = chart.addSeries(LineSeries, {
        color: '#3b82f6',
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      const maData = calculateMA(data.map((d) => ({ time: d.time, close: d.close })), 20);
      maSeries.setData(maData.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
    }

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) {
        setCrosshairData(null);
        return;
      }
      const candle = param.seriesData.get(candleSeries);
      if (candle && 'open' in candle) {
        const c = candle as { open: number; high: number; low: number; close: number };
        setCrosshairData({
          time: String(param.time),
          o: c.open,
          h: c.high,
          l: c.low,
          c: c.close,
        });
      }
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(chartContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      try {
        chart.remove();
      } catch {}
      chartRef.current = null;
      candleSeriesRef.current = null;
    };
  }, [selectedSymbol, timeframe, indicators]);

  useEffect(() => {
    const cleanup = initChart();
    return () => { cleanup?.(); };
  }, [initChart]);

  useEffect(() => {
    if (!candleSeriesRef.current || !currentAsset) return;

    const interval = setInterval(() => {
      candleSeriesRef.current?.update({
        time: Math.floor(Date.now() / 1000) as UTCTimestamp,
        open: currentAsset.price,
        high: currentAsset.price * 1.001,
        low: currentAsset.price * 0.999,
        close: currentAsset.price,
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedSymbol, currentAsset, timeframe]);

  const toggleIndicator = (id: string) => {
    setIndicators((prev) => prev.map((ind) => ind.id === id ? { ...ind, active: !ind.active } : ind));
  };

  return (
    <div className={cn(
      'flex flex-col h-full bg-panel relative',
      chartFullscreen && 'fixed inset-0 z-40'
    )}>
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border">
        <div className="flex items-center gap-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={cn(
                'px-2 py-1 text-[11px] font-medium rounded transition-colors',
                timeframe === tf ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <div className="relative">
            <Button variant="ghost" size="icon-sm" onClick={() => setShowIndicators(!showIndicators)}>
              <Layers className="h-3.5 w-3.5" />
            </Button>
            {showIndicators && (
              <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-xl p-2 z-10 min-w-[150px]">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold px-2 py-1">Indicators</p>
                {indicators.map((ind) => (
                  <button
                    key={ind.id}
                    onClick={() => toggleIndicator(ind.id)}
                    className={cn(
                      'flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded hover:bg-secondary transition-colors',
                      ind.active && 'text-primary'
                    )}
                  >
                    <div className={cn('w-3 h-3 rounded border', ind.active ? 'bg-primary border-primary' : 'border-muted-foreground')} />
                    {ind.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button variant="ghost" size="icon-sm" onClick={toggleChartFullscreen}>
            {chartFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {crosshairData && (
        <div className="absolute top-10 left-3 z-10 flex items-center gap-3 text-[11px] text-muted-foreground">
          <span>O: <span className="text-foreground">{formatCurrency(crosshairData.o, 2)}</span></span>
          <span>H: <span className="text-foreground">{formatCurrency(crosshairData.h, 2)}</span></span>
          <span>L: <span className="text-foreground">{formatCurrency(crosshairData.l, 2)}</span></span>
          <span>C: <span className={crosshairData.c >= crosshairData.o ? 'text-profit' : 'text-loss'}>{formatCurrency(crosshairData.c, 2)}</span></span>
        </div>
      )}

      <div ref={chartContainerRef} className="flex-1" />
    </div>
  );
}

function calculateMA(data: { time: number; close: number }[], period: number) {
  const result: { time: number; value: number }[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({ time: data[i].time, value: sum / period });
  }
  return result;
}
