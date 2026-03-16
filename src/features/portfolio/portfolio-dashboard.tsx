'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { createChart, ColorType, AreaSeries, type UTCTimestamp } from 'lightweight-charts';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, PieChart, Activity, Target, Zap } from 'lucide-react';
import { useTradingStore } from '@/store/trading-store';
import { formatCurrency, formatPercent, cn, randomInRange } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

function StatCard({ icon: Icon, label, value, change, changeLabel, color }: {
  icon: React.ElementType; label: string; value: string; change?: number; changeLabel?: string; color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-panel border border-border rounded-xl p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <span className="text-xs text-muted-foreground font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold font-mono">{value}</p>
      {change !== undefined && (
        <div className={cn('flex items-center gap-1 mt-1 text-xs', change >= 0 ? 'text-profit' : 'text-loss')}>
          {change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          <span className="font-mono">{formatPercent(change)}</span>
          {changeLabel && <span className="text-muted-foreground">{changeLabel}</span>}
        </div>
      )}
    </motion.div>
  );
}

function EquityChart() {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const chart = createChart(chartRef.current, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: 'rgba(255,255,255,0.4)', fontSize: 10 },
      grid: { vertLines: { color: 'rgba(255,255,255,0.03)' }, horzLines: { color: 'rgba(255,255,255,0.03)' } },
      rightPriceScale: { borderColor: 'rgba(255,255,255,0.1)' },
      timeScale: { borderColor: 'rgba(255,255,255,0.1)', timeVisible: true },
      handleScroll: { vertTouchDrag: false },
    });

    const series = chart.addSeries(AreaSeries, {
      topColor: 'rgba(59, 130, 246, 0.4)',
      bottomColor: 'rgba(59, 130, 246, 0.0)',
      lineColor: '#3b82f6',
      lineWidth: 2,
    });

    const now = Date.now();
    let equity = 95000;
    const data = Array.from({ length: 90 }, (_, i) => {
      equity += randomInRange(-500, 700);
      return { time: Math.floor((now - (89 - i) * 86400000) / 1000) as UTCTimestamp, value: equity };
    });
    series.setData(data);
    chart.timeScale().fitContent();

    const ro = new ResizeObserver(() => {
      if (chartRef.current) chart.applyOptions({ width: chartRef.current.clientWidth, height: chartRef.current.clientHeight });
    });
    ro.observe(chartRef.current);

    return () => { ro.disconnect(); chart.remove(); };
  }, []);

  return <div ref={chartRef} className="w-full h-[250px]" />;
}

export function PortfolioDashboard() {
  const { account, portfolio, positions, tradeHistory } = useTradingStore();

  const totalValue = portfolio.reduce((sum, a) => sum + a.value, 0);
  const totalPnl = portfolio.reduce((sum, a) => sum + a.pnl, 0);
  const winRate = 68.5;
  const avgWin = 245.30;
  const avgLoss = -120.50;

  const stats = [
    { icon: DollarSign, label: 'Total Balance', value: formatCurrency(account.balance), change: 2.4, changeLabel: 'vs last month', color: 'bg-blue-600' },
    { icon: Activity, label: 'Total Equity', value: formatCurrency(account.equity), change: 1.8, changeLabel: 'vs last month', color: 'bg-purple-600' },
    { icon: TrendingUp, label: 'Total PnL', value: formatCurrency(account.totalPnl), change: account.totalPnl > 0 ? 5.2 : -5.2, changeLabel: 'all time', color: 'bg-emerald-600' },
    { icon: Target, label: 'Win Rate', value: `${winRate}%`, change: 2.1, changeLabel: 'vs last week', color: 'bg-amber-600' },
  ];

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Portfolio Dashboard</h2>
          <p className="text-xs text-muted-foreground">Overview of your trading performance</p>
        </div>
        <Badge variant="outline" className="text-xs">Last updated: Just now</Badge>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 bg-panel border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Equity Curve</h3>
          <EquityChart />
        </div>

        <div className="bg-panel border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Asset Allocation</h3>
          <div className="space-y-3">
            {portfolio.map((asset) => (
              <div key={asset.symbol} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{asset.symbol}</span>
                  <span className="text-muted-foreground">{asset.allocation}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${asset.allocation}%` }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="h-full rounded-full"
                    style={{
                      background: `hsl(${(portfolio.indexOf(asset) * 60 + 200) % 360}, 70%, 50%)`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-border space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Total Value</span>
              <span className="font-mono font-semibold">{formatCurrency(totalValue)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Unrealized PnL</span>
              <span className={cn('font-mono font-semibold', totalPnl >= 0 ? 'text-profit' : 'text-loss')}>
                {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-panel border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> Trade Statistics
          </h3>
          <div className="space-y-2.5">
            {[
              { label: 'Total Trades', value: tradeHistory.length.toString() },
              { label: 'Win Rate', value: `${winRate}%`, color: 'text-profit' },
              { label: 'Avg Win', value: formatCurrency(avgWin), color: 'text-profit' },
              { label: 'Avg Loss', value: formatCurrency(avgLoss), color: 'text-loss' },
              { label: 'Profit Factor', value: '2.04', color: 'text-profit' },
              { label: 'Max Drawdown', value: '-3.2%', color: 'text-loss' },
              { label: 'Sharpe Ratio', value: '1.85' },
            ].map((stat) => (
              <div key={stat.label} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{stat.label}</span>
                <span className={cn('font-mono font-medium', stat.color)}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-panel border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4" /> Open Positions
          </h3>
          {positions.length > 0 ? (
            <div className="space-y-3">
              {positions.map((pos) => (
                <div key={pos.id} className="bg-secondary rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{pos.symbol}</span>
                    <Badge variant={pos.side === 'long' ? 'success' : 'danger'} className="text-[10px]">
                      {pos.side.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Entry: {formatCurrency(pos.entryPrice)}</span>
                    <span className={cn('font-mono', pos.unrealizedPnl >= 0 ? 'text-profit' : 'text-loss')}>
                      {pos.unrealizedPnl >= 0 ? '+' : ''}{formatCurrency(pos.unrealizedPnl)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No open positions</p>
          )}
        </div>

        <div className="bg-panel border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <PieChart className="h-4 w-4" /> Recent Trades
          </h3>
          <div className="space-y-2">
            {tradeHistory.slice(0, 5).map((trade) => (
              <div key={trade.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                <div>
                  <span className="font-semibold">{trade.symbol}</span>
                  <Badge variant={trade.side === 'buy' ? 'success' : 'danger'} className="ml-1.5 text-[9px]">
                    {trade.side.toUpperCase()}
                  </Badge>
                </div>
                <span className="font-mono text-muted-foreground">{formatCurrency(trade.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
