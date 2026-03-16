'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Newspaper, TrendingUp, TrendingDown, Minus, Clock, ExternalLink, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { NEWS_ITEMS } from '@/services/market-data';
import { cn } from '@/lib/utils';

const sentimentConfig = {
  bullish: { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Bullish' },
  bearish: { icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Bearish' },
  neutral: { icon: Minus, color: 'text-zinc-400', bg: 'bg-zinc-400/10', label: 'Neutral' },
};

export function NewsFeed() {
  const [filterSentiment, setFilterSentiment] = useState<string>('all');
  const [filterImpact, setFilterImpact] = useState<string>('all');

  const filtered = useMemo(() => {
    return NEWS_ITEMS.filter((item) => {
      if (filterSentiment !== 'all' && item.sentiment !== filterSentiment) return false;
      if (filterImpact !== 'all' && item.impact !== filterImpact) return false;
      return true;
    });
  }, [filterSentiment, filterImpact]);

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Newspaper className="h-5 w-5" /> Market News
          </h2>
          <p className="text-xs text-muted-foreground">Latest financial news with sentiment analysis</p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-1">Sentiment:</span>
          {['all', 'bullish', 'bearish', 'neutral'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSentiment(s)}
              className={cn(
                'px-2.5 py-1 text-[11px] font-medium rounded transition-colors capitalize',
                filterSentiment === s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-1">Impact:</span>
          {['all', 'high', 'medium', 'low'].map((imp) => (
            <button
              key={imp}
              onClick={() => setFilterImpact(imp)}
              className={cn(
                'px-2.5 py-1 text-[11px] font-medium rounded transition-colors capitalize',
                filterImpact === imp ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {imp === 'all' ? 'All' : imp}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map((item, i) => {
          const sentiment = sentimentConfig[item.sentiment];
          const SentimentIcon = sentiment.icon;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-panel border border-border rounded-xl p-4 hover:border-primary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', sentiment.bg)}>
                    <SentimentIcon className={cn('h-3.5 w-3.5', sentiment.color)} />
                  </div>
                  <div>
                    <span className="text-[10px] font-medium text-muted-foreground">{item.source}</span>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="h-2.5 w-2.5" />
                      {timeAgo(item.publishedAt)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant={item.sentiment === 'bullish' ? 'bullish' : item.sentiment === 'bearish' ? 'bearish' : 'neutral'} className="text-[10px]">
                    {sentiment.label}
                  </Badge>
                  <Badge variant={item.impact === 'high' ? 'danger' : item.impact === 'medium' ? 'warning' : 'secondary'} className="text-[10px]">
                    {item.impact}
                  </Badge>
                </div>
              </div>

              <h3 className="text-sm font-semibold mb-2 group-hover:text-primary transition-colors leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                {item.summary}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.relatedAssets.map((asset) => (
                    <span key={asset} className="px-1.5 py-0.5 text-[10px] bg-secondary rounded font-medium">
                      {asset}
                    </span>
                  ))}
                </div>
                <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
