'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Star, Tag, Calendar, TrendingUp, TrendingDown, Filter, BarChart3, Target, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatCurrency, cn } from '@/lib/utils';
import type { TradeJournalEntry } from '@/types';

const MOCK_JOURNAL: TradeJournalEntry[] = [
  {
    id: 'j1', symbol: 'XAUUSD', side: 'buy', entryPrice: 2320.50, exitPrice: 2345.80,
    quantity: 2, pnl: 5060, notes: 'Strong support bounce at 2320. Entry on bullish engulfing pattern after testing key support level. Clean setup with good risk/reward.',
    tags: ['support-bounce', 'engulfing', 'trend-following'], entryDate: '2026-03-10', exitDate: '2026-03-14', rating: 5,
  },
  {
    id: 'j2', symbol: 'BTCUSD', side: 'sell', entryPrice: 69500, exitPrice: 68200,
    quantity: 0.5, pnl: 650, notes: 'Shorted after rejection at 70K resistance. Volume divergence confirmed the setup. Took profit early before planned TP.',
    tags: ['resistance-rejection', 'divergence', 'scalp'], entryDate: '2026-03-12', exitDate: '2026-03-15', rating: 4,
  },
  {
    id: 'j3', symbol: 'EURUSD', side: 'buy', entryPrice: 1.0850, exitPrice: 1.0820,
    quantity: 50000, pnl: -1500, notes: 'Took the trade before NFP news. Should have waited. News went against the position. Lesson: avoid trading right before high-impact events.',
    tags: ['news-trade', 'mistake', 'lesson-learned'], entryDate: '2026-03-08', exitDate: '2026-03-09', rating: 2,
  },
  {
    id: 'j4', symbol: 'TSLA', side: 'buy', entryPrice: 240.00, exitPrice: 252.30,
    quantity: 15, pnl: 1845, notes: 'Earnings play. Bought the dip on pre-market weakness with strong EV delivery numbers. Hit take profit perfectly.',
    tags: ['earnings', 'dip-buy', 'momentum'], entryDate: '2026-03-05', exitDate: '2026-03-11', rating: 5,
  },
];

export function TradeJournal() {
  const [entries] = useState(MOCK_JOURNAL);
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState<string>('all');

  const allTags = [...new Set(entries.flatMap((e) => e.tags))];

  const filtered = entries.filter((e) => {
    if (search && !e.symbol.toLowerCase().includes(search.toLowerCase()) && !e.notes.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterTag !== 'all' && !e.tags.includes(filterTag)) return false;
    return true;
  });

  const totalPnl = entries.reduce((sum, e) => sum + e.pnl, 0);
  const winCount = entries.filter((e) => e.pnl > 0).length;
  const lossCount = entries.filter((e) => e.pnl <= 0).length;
  const avgRating = (entries.reduce((sum, e) => sum + e.rating, 0) / entries.length).toFixed(1);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <BookOpen className="h-5 w-5" /> Trade Journal
          </h2>
          <p className="text-xs text-muted-foreground">Document and review your trading decisions</p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> New Entry
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total PnL', value: formatCurrency(totalPnl), icon: TrendingUp, color: totalPnl >= 0 ? 'text-profit' : 'text-loss', bg: 'bg-blue-600' },
          { label: 'Win / Loss', value: `${winCount}W / ${lossCount}L`, icon: Target, color: '', bg: 'bg-purple-600' },
          { label: 'Win Rate', value: `${((winCount / entries.length) * 100).toFixed(0)}%`, icon: Award, color: 'text-profit', bg: 'bg-emerald-600' },
          { label: 'Avg Rating', value: `${avgRating}/5`, icon: Star, color: 'text-yellow-400', bg: 'bg-amber-600' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-panel border border-border rounded-xl p-3"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', stat.bg)}>
                <stat.icon className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-[11px] text-muted-foreground">{stat.label}</span>
            </div>
            <p className={cn('text-lg font-bold font-mono', stat.color)}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search journal..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-8 text-xs" />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-xs text-muted-foreground">Tags:</span>
          <button onClick={() => setFilterTag('all')} className={cn('px-2 py-1 text-[11px] rounded', filterTag === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
            All
          </button>
          {allTags.map((tag) => (
            <button key={tag} onClick={() => setFilterTag(tag)} className={cn('px-2 py-1 text-[11px] rounded', filterTag === tag ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-panel border border-border rounded-xl p-4 hover:border-primary/30 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', entry.pnl >= 0 ? 'bg-emerald-600/20' : 'bg-red-600/20')}>
                  {entry.pnl >= 0 ? <TrendingUp className="h-5 w-5 text-emerald-400" /> : <TrendingDown className="h-5 w-5 text-red-400" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{entry.symbol}</span>
                    <Badge variant={entry.side === 'buy' ? 'success' : 'danger'} className="text-[10px]">{entry.side.toUpperCase()}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {entry.entryDate} → {entry.exitDate}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={cn('text-lg font-bold font-mono', entry.pnl >= 0 ? 'text-profit' : 'text-loss')}>
                  {entry.pnl >= 0 ? '+' : ''}{formatCurrency(entry.pnl)}
                </p>
                <div className="flex items-center gap-0.5 justify-end">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={cn('h-3 w-3', i < entry.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground')} />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 mb-3 text-xs">
              <div><span className="text-muted-foreground">Entry</span><p className="font-mono font-medium">{formatCurrency(entry.entryPrice)}</p></div>
              <div><span className="text-muted-foreground">Exit</span><p className="font-mono font-medium">{formatCurrency(entry.exitPrice)}</p></div>
              <div><span className="text-muted-foreground">Quantity</span><p className="font-mono font-medium">{entry.quantity}</p></div>
              <div><span className="text-muted-foreground">Return</span><p className={cn('font-mono font-medium', entry.pnl >= 0 ? 'text-profit' : 'text-loss')}>{((entry.exitPrice - entry.entryPrice) / entry.entryPrice * 100 * (entry.side === 'sell' ? -1 : 1)).toFixed(2)}%</p></div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed mb-3">{entry.notes}</p>

            <div className="flex items-center gap-1.5">
              <Tag className="h-3 w-3 text-muted-foreground" />
              {entry.tags.map((tag) => (
                <span key={tag} className="px-1.5 py-0.5 text-[10px] bg-secondary rounded font-medium text-muted-foreground">{tag}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
