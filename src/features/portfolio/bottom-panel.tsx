'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTradingStore } from '@/store/trading-store';
import { useUIStore } from '@/store/ui-store';
import { formatCurrency, formatDateTime, cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast-provider';

export function BottomPanel() {
  const { positions, orders, tradeHistory, portfolio, closePosition } = useTradingStore();
  const { activeBottomTab, setActiveBottomTab, bottomPanelOpen, toggleBottomPanel } = useUIStore();
  const { addToast } = useToast();

  const handleClosePosition = (id: string, symbol: string) => {
    closePosition(id);
    addToast({ type: 'success', title: 'Position Closed', message: `${symbol} position closed successfully` });
  };

  return (
    <div className="flex flex-col h-full bg-panel border-t border-border">
      <Tabs value={activeBottomTab} onValueChange={setActiveBottomTab}>
        <div className="flex items-center justify-between pr-2">
          <TabsList>
            <TabsTrigger value="positions">
              Positions
              {positions.length > 0 && (
                <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px]">{positions.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="orders">
              Orders
              {orders.filter((o) => o.status === 'pending').length > 0 && (
                <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px]">{orders.filter((o) => o.status === 'pending').length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="history">Trade History</TabsTrigger>
            <TabsTrigger value="assets">Assets</TabsTrigger>
          </TabsList>
          <Button variant="ghost" size="icon-sm" onClick={toggleBottomPanel}>
            {bottomPanelOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </Button>
        </div>

        <TabsContent value="positions" className="p-0">
          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left px-3 py-2 font-medium">Symbol</th>
                  <th className="text-left px-3 py-2 font-medium">Side</th>
                  <th className="text-right px-3 py-2 font-medium">Size</th>
                  <th className="text-right px-3 py-2 font-medium">Entry</th>
                  <th className="text-right px-3 py-2 font-medium">Current</th>
                  <th className="text-right px-3 py-2 font-medium">SL</th>
                  <th className="text-right px-3 py-2 font-medium">TP</th>
                  <th className="text-right px-3 py-2 font-medium">PnL</th>
                  <th className="text-right px-3 py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos) => (
                  <motion.tr
                    key={pos.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-3 py-2 font-semibold">{pos.symbol}</td>
                    <td className="px-3 py-2">
                      <Badge variant={pos.side === 'long' ? 'success' : 'danger'}>
                        {pos.side.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{pos.quantity}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(pos.entryPrice)}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(pos.currentPrice)}</td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                      {pos.stopLoss ? formatCurrency(pos.stopLoss) : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                      {pos.takeProfit ? formatCurrency(pos.takeProfit) : '—'}
                    </td>
                    <td className={cn('px-3 py-2 text-right font-mono font-semibold', pos.unrealizedPnl >= 0 ? 'text-profit' : 'text-loss')}>
                      {pos.unrealizedPnl >= 0 ? '+' : ''}{formatCurrency(pos.unrealizedPnl)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button variant="ghost" size="sm" className="h-6 text-[10px] text-red-400 hover:text-red-300" onClick={() => handleClosePosition(pos.id, pos.symbol)}>
                        Close
                      </Button>
                    </td>
                  </motion.tr>
                ))}
                {positions.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-muted-foreground text-sm">No open positions</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="p-0">
          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left px-3 py-2 font-medium">Symbol</th>
                  <th className="text-left px-3 py-2 font-medium">Type</th>
                  <th className="text-left px-3 py-2 font-medium">Side</th>
                  <th className="text-right px-3 py-2 font-medium">Price</th>
                  <th className="text-right px-3 py-2 font-medium">Quantity</th>
                  <th className="text-left px-3 py-2 font-medium">Status</th>
                  <th className="text-right px-3 py-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="px-3 py-2 font-semibold">{order.symbol}</td>
                    <td className="px-3 py-2 capitalize">{order.type}</td>
                    <td className="px-3 py-2">
                      <Badge variant={order.side === 'buy' ? 'success' : 'danger'}>
                        {order.side.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(order.price)}</td>
                    <td className="px-3 py-2 text-right font-mono">{order.quantity}</td>
                    <td className="px-3 py-2">
                      <Badge variant={order.status === 'filled' ? 'success' : order.status === 'pending' ? 'warning' : 'secondary'}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="history" className="p-0">
          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left px-3 py-2 font-medium">Symbol</th>
                  <th className="text-left px-3 py-2 font-medium">Side</th>
                  <th className="text-right px-3 py-2 font-medium">Price</th>
                  <th className="text-right px-3 py-2 font-medium">Quantity</th>
                  <th className="text-right px-3 py-2 font-medium">Total</th>
                  <th className="text-right px-3 py-2 font-medium">Fee</th>
                  <th className="text-right px-3 py-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {tradeHistory.map((trade) => (
                  <tr key={trade.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="px-3 py-2 font-semibold">{trade.symbol}</td>
                    <td className="px-3 py-2">
                      <Badge variant={trade.side === 'buy' ? 'success' : 'danger'}>
                        {trade.side.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(trade.price)}</td>
                    <td className="px-3 py-2 text-right font-mono">{trade.quantity}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(trade.total)}</td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">{formatCurrency(trade.fee)}</td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{formatDateTime(trade.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="assets" className="p-0">
          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left px-3 py-2 font-medium">Asset</th>
                  <th className="text-right px-3 py-2 font-medium">Quantity</th>
                  <th className="text-right px-3 py-2 font-medium">Avg Price</th>
                  <th className="text-right px-3 py-2 font-medium">Current</th>
                  <th className="text-right px-3 py-2 font-medium">Value</th>
                  <th className="text-right px-3 py-2 font-medium">PnL</th>
                  <th className="text-right px-3 py-2 font-medium">Allocation</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((asset) => (
                  <tr key={asset.symbol} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="px-3 py-2">
                      <div className="font-semibold">{asset.symbol}</div>
                      <div className="text-muted-foreground text-[10px]">{asset.name}</div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{asset.quantity}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(asset.avgPrice)}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(asset.currentPrice)}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatCurrency(asset.value)}</td>
                    <td className={cn('px-3 py-2 text-right font-mono font-semibold', asset.pnl >= 0 ? 'text-profit' : 'text-loss')}>
                      {asset.pnl >= 0 ? '+' : ''}{formatCurrency(asset.pnl)} ({asset.pnlPercent >= 0 ? '+' : ''}{asset.pnlPercent}%)
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${asset.allocation}%` }} />
                        </div>
                        <span className="font-mono text-muted-foreground">{asset.allocation}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
