'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Filter, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ECONOMIC_EVENTS } from '@/services/market-data';
import { cn } from '@/lib/utils';

const FLAG_EMOJI: Record<string, string> = {
  US: '🇺🇸', EU: '🇪🇺', GB: '🇬🇧', JP: '🇯🇵', AU: '🇦🇺', CA: '🇨🇦', CN: '🇨🇳', DE: '🇩🇪', CH: '🇨🇭', NZ: '🇳🇿',
};

const impactColors = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
};

export function EconomicCalendar() {
  const [filterCurrency, setFilterCurrency] = useState<string>('all');
  const [filterImpact, setFilterImpact] = useState<string>('all');
  const [search, setSearch] = useState('');

  const currencies = useMemo(() => {
    const set = new Set(ECONOMIC_EVENTS.map((e) => e.currency));
    return ['all', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    return ECONOMIC_EVENTS.filter((event) => {
      if (filterCurrency !== 'all' && event.currency !== filterCurrency) return false;
      if (filterImpact !== 'all' && event.impact !== filterImpact) return false;
      if (search && !event.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [filterCurrency, filterImpact, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((event) => {
      if (!groups[event.date]) groups[event.date] = [];
      groups[event.date].push(event);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Calendar className="h-5 w-5" /> Economic Calendar
          </h2>
          <p className="text-xs text-muted-foreground">Track important economic events and their market impact</p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-1">Currency:</span>
          {currencies.map((cur) => (
            <button
              key={cur}
              onClick={() => setFilterCurrency(cur)}
              className={cn(
                'px-2 py-1 text-[11px] font-medium rounded transition-colors',
                filterCurrency === cur ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {cur === 'all' ? 'All' : cur}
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
                'px-2 py-1 text-[11px] font-medium rounded transition-colors capitalize',
                filterImpact === imp ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {imp === 'all' ? 'All' : imp}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([date, events]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-2 sticky top-0 bg-background py-1 z-10">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div className="space-y-1">
              {events.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-panel border border-border rounded-lg p-3 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 min-w-[60px]">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs font-mono text-muted-foreground">{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 min-w-[80px]">
                      <span className="text-base">{FLAG_EMOJI[event.countryCode] ?? '🏳️'}</span>
                      <span className="text-xs font-medium text-muted-foreground">{event.currency}</span>
                    </div>
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', impactColors[event.impact])} />
                    <div className="flex-1">
                      <span className="text-sm font-medium">{event.title}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-center min-w-[60px]">
                        <p className="text-[10px] text-muted-foreground">Forecast</p>
                        <p className="font-mono font-medium">{event.forecast ?? '—'}</p>
                      </div>
                      <div className="text-center min-w-[60px]">
                        <p className="text-[10px] text-muted-foreground">Previous</p>
                        <p className="font-mono font-medium">{event.previous ?? '—'}</p>
                      </div>
                      <div className="text-center min-w-[60px]">
                        <p className="text-[10px] text-muted-foreground">Actual</p>
                        <p className={cn('font-mono font-medium', event.actual ? 'text-foreground' : 'text-muted-foreground')}>
                          {event.actual ?? '—'}
                        </p>
                      </div>
                      <Badge variant={event.impact === 'high' ? 'danger' : event.impact === 'medium' ? 'warning' : 'secondary'} className="text-[10px]">
                        {event.impact}
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
