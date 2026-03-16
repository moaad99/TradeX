'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, StarOff, Search, Plus, X, TrendingUp, TrendingDown } from 'lucide-react';
import { useTradingStore } from '@/store/trading-store';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function WatchlistPanel() {
  const { assets, watchlist, selectedSymbol, setSelectedSymbol, addToWatchlist, removeFromWatchlist } = useTradingStore();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'crypto', label: 'Crypto' },
    { id: 'forex', label: 'Forex' },
    { id: 'commodities', label: 'Metals' },
    { id: 'stocks', label: 'Stocks' },
  ];

  const watchlistAssets = watchlist
    .map((s) => assets[s])
    .filter(Boolean)
    .filter((a) => activeCategory === 'all' || a.category === activeCategory)
    .filter((a) => !search || a.symbol.toLowerCase().includes(search.toLowerCase()) || a.name.toLowerCase().includes(search.toLowerCase()));

  const availableToAdd = Object.values(assets).filter((a) => !watchlist.includes(a.symbol));

  if (Object.keys(assets).length === 0) {
    return (
      <div className="flex flex-col h-full p-3 gap-3">
        <Skeleton className="h-8 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b border-border">
        <div className="flex items-center gap-1.5 mb-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-7 text-xs pl-7 bg-secondary border-0"
            />
          </div>
          <Button variant="ghost" size="icon-sm" onClick={() => setShowAdd(!showAdd)}>
            {showAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </Button>
        </div>
        <div className="flex gap-0.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'px-2 py-1 text-[10px] font-medium rounded transition-colors',
                activeCategory === cat.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-border"
          >
            <div className="p-2 space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold px-1">Add to Watchlist</p>
              {availableToAdd.map((asset) => (
                <button
                  key={asset.symbol}
                  onClick={() => { addToWatchlist(asset.symbol); setShowAdd(false); }}
                  className="flex items-center justify-between w-full px-2 py-1.5 text-xs rounded hover:bg-secondary transition-colors"
                >
                  <span className="font-medium">{asset.symbol}</span>
                  <span className="text-muted-foreground">{asset.name}</span>
                </button>
              ))}
              {availableToAdd.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-2">All assets added</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold border-b border-border">
          <span>Symbol</span>
          <span className="text-right">Price</span>
          <span className="text-right">Change</span>
        </div>
        {watchlistAssets.map((asset) => {
          const isPositive = asset.change24h >= 0;
          const isSelected = asset.symbol === selectedSymbol;
          return (
            <motion.div
              key={asset.symbol}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedSymbol(asset.symbol)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedSymbol(asset.symbol); } }}
              className={cn(
                'grid grid-cols-3 items-center w-full px-3 py-2 text-xs transition-colors hover:bg-secondary/50 border-l-2 cursor-pointer',
                isSelected ? 'bg-secondary/50 border-l-primary' : 'border-l-transparent'
              )}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); removeFromWatchlist(asset.symbol); }}
                  className="text-muted-foreground hover:text-yellow-400 transition-colors"
                >
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                </button>
                <div className="text-left">
                  <div className="font-semibold">{asset.symbol}</div>
                  <div className="text-[10px] text-muted-foreground">{asset.name}</div>
                </div>
              </div>
              <div className="text-right font-mono font-medium">
                {formatCurrency(asset.price, asset.price < 10 ? 5 : 2)}
              </div>
              <div className={cn('text-right flex items-center justify-end gap-1', isPositive ? 'text-profit' : 'text-loss')}>
                {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                <span className="font-mono">{formatPercent(asset.changePercent24h)}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
