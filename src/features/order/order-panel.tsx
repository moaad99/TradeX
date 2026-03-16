'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertTriangle, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/modal';
import { useTradingStore } from '@/store/trading-store';
import { useToast } from '@/components/ui/toast-provider';
import { formatCurrency, cn } from '@/lib/utils';

export function OrderPanel() {
  const { selectedSymbol, assets, placeOrder } = useTradingStore();
  const { addToast } = useToast();
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [quantity, setQuantity] = useState('1');
  const [limitPrice, setLimitPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRiskCalc, setShowRiskCalc] = useState(false);

  const asset = assets[selectedSymbol];
  if (!asset) return null;

  const price = orderType === 'market' ? asset.price : Number(limitPrice) || asset.price;
  const qty = Number(quantity) || 0;
  const total = price * qty;
  const fee = total * 0.001;

  const riskAmount = stopLoss ? Math.abs(price - Number(stopLoss)) * qty : 0;
  const rewardAmount = takeProfit ? Math.abs(Number(takeProfit) - price) * qty : 0;
  const riskRewardRatio = riskAmount > 0 ? (rewardAmount / riskAmount).toFixed(2) : '—';

  const handleSubmit = () => {
    if (!qty || qty <= 0) {
      addToast({ type: 'error', title: 'Invalid Quantity', message: 'Please enter a valid quantity' });
      return;
    }
    setShowConfirm(true);
  };

  const confirmOrder = () => {
    placeOrder({
      symbol: selectedSymbol,
      side,
      type: orderType,
      quantity: qty,
      price,
      stopLoss: stopLoss ? Number(stopLoss) : undefined,
      takeProfit: takeProfit ? Number(takeProfit) : undefined,
    });
    addToast({
      type: 'success',
      title: 'Order Placed',
      message: `${side.toUpperCase()} ${qty} ${selectedSymbol} at ${formatCurrency(price)}`,
    });
    setShowConfirm(false);
    setQuantity('1');
    setStopLoss('');
    setTakeProfit('');
  };

  const quickAmounts = [0.1, 0.25, 0.5, 1, 2, 5];

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order</h3>
          <Button variant="ghost" size="icon-sm" onClick={() => setShowRiskCalc(!showRiskCalc)}>
            <Calculator className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="flex items-center gap-1 p-0.5 bg-secondary rounded-lg">
          <button
            onClick={() => setSide('buy')}
            className={cn(
              'flex-1 py-2 text-xs font-bold rounded-md transition-all',
              side === 'buy' ? 'bg-emerald-600 text-white shadow-lg' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            BUY / LONG
          </button>
          <button
            onClick={() => setSide('sell')}
            className={cn(
              'flex-1 py-2 text-xs font-bold rounded-md transition-all',
              side === 'sell' ? 'bg-red-600 text-white shadow-lg' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            SELL / SHORT
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        <div className="flex items-center gap-1 p-0.5 bg-secondary rounded-md">
          {(['market', 'limit'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className={cn(
                'flex-1 py-1.5 text-[11px] font-medium rounded transition-colors capitalize',
                orderType === type ? 'bg-card text-foreground shadow' : 'text-muted-foreground'
              )}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <label className="text-[11px] text-muted-foreground font-medium">Price</label>
          {orderType === 'market' ? (
            <div className="h-9 flex items-center px-3 bg-secondary rounded-md text-sm font-mono">
              {formatCurrency(asset.price, asset.price < 10 ? 5 : 2)}
              <Badge variant="secondary" className="ml-auto text-[10px]">Market</Badge>
            </div>
          ) : (
            <Input
              type="number"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              placeholder={asset.price.toString()}
              className="font-mono"
            />
          )}
        </div>

        <div className="space-y-1">
          <label className="text-[11px] text-muted-foreground font-medium">Quantity</label>
          <Input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="font-mono"
          />
          <div className="flex gap-1 flex-wrap">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                onClick={() => setQuantity(String(amt))}
                className="px-2 py-0.5 text-[10px] bg-secondary hover:bg-secondary/80 rounded text-muted-foreground hover:text-foreground transition-colors"
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
              <Shield className="h-3 w-3" /> Stop Loss
            </label>
            <Input
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              placeholder="Optional"
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
              <Shield className="h-3 w-3" /> Take Profit
            </label>
            <Input
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              placeholder="Optional"
              className="font-mono text-xs"
            />
          </div>
        </div>

        <AnimatePresence>
          {showRiskCalc && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-secondary rounded-lg p-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Risk Calculator</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Risk Amount</span>
                    <p className="font-mono font-semibold text-loss">{formatCurrency(riskAmount)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Reward</span>
                    <p className="font-mono font-semibold text-profit">{formatCurrency(rewardAmount)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">R:R Ratio</span>
                    <p className="font-mono font-semibold">1:{riskRewardRatio}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Fee</span>
                    <p className="font-mono font-semibold">{formatCurrency(fee)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="border-t border-border pt-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Total</span>
            <span className="font-mono font-semibold">{formatCurrency(total)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Fee (0.1%)</span>
            <span className="font-mono">{formatCurrency(fee)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Spread</span>
            <span className="font-mono">{formatCurrency(asset.spread)}</span>
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-border">
        <Button
          variant={side === 'buy' ? 'buy' : 'sell'}
          className="w-full"
          size="lg"
          onClick={handleSubmit}
        >
          {side === 'buy' ? 'Buy' : 'Sell'} {selectedSymbol}
        </Button>
      </div>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Order</DialogTitle>
            <DialogDescription>Review your order details</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="bg-secondary rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Action</span>
                <Badge variant={side === 'buy' ? 'success' : 'danger'}>{side.toUpperCase()}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Symbol</span>
                <span className="font-semibold">{selectedSymbol}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type</span>
                <span className="capitalize">{orderType}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="font-mono">{formatCurrency(price)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Quantity</span>
                <span className="font-mono">{qty}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold border-t border-border pt-2">
                <span>Total</span>
                <span className="font-mono">{formatCurrency(total)}</span>
              </div>
            </div>
            {(!stopLoss && !takeProfit) && (
              <div className="flex items-center gap-2 text-xs text-yellow-400 bg-yellow-400/10 p-2 rounded">
                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                <span>No stop loss or take profit set. Consider adding risk management.</span>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowConfirm(false)}>Cancel</Button>
              <Button variant={side === 'buy' ? 'buy' : 'sell'} className="flex-1" onClick={confirmOrder}>
                Confirm {side === 'buy' ? 'Buy' : 'Sell'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
