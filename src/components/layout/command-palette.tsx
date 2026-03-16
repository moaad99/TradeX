'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, BarChart3, Globe, Newspaper, BookOpen, LayoutDashboard } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { useTradingStore } from '@/store/trading-store';

interface CommandItem {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
  action: () => void;
  shortcut?: string;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setActivePage, toggleSidebar, toggleRightPanel, toggleChartFullscreen } = useUIStore();
  const { assets, setSelectedSymbol } = useTradingStore();
  const [query, setQuery] = useState('');

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      { id: 'nav-trading', label: 'Go to Trading', category: 'Navigation', icon: <BarChart3 className="h-4 w-4" />, action: () => setActivePage('trading'), shortcut: 'Alt+1' },
      { id: 'nav-portfolio', label: 'Go to Portfolio', category: 'Navigation', icon: <LayoutDashboard className="h-4 w-4" />, action: () => setActivePage('portfolio'), shortcut: 'Alt+2' },
      { id: 'nav-calendar', label: 'Go to Calendar', category: 'Navigation', icon: <Globe className="h-4 w-4" />, action: () => setActivePage('calendar'), shortcut: 'Alt+3' },
      { id: 'nav-news', label: 'Go to News', category: 'Navigation', icon: <Newspaper className="h-4 w-4" />, action: () => setActivePage('news'), shortcut: 'Alt+4' },
      { id: 'nav-journal', label: 'Go to Journal', category: 'Navigation', icon: <BookOpen className="h-4 w-4" />, action: () => setActivePage('journal'), shortcut: 'Alt+5' },
      { id: 'toggle-sidebar', label: 'Toggle Sidebar', category: 'View', icon: <BarChart3 className="h-4 w-4" />, action: () => toggleSidebar(), shortcut: 'Ctrl+B' },
      { id: 'toggle-panel', label: 'Toggle Right Panel', category: 'View', icon: <BarChart3 className="h-4 w-4" />, action: () => toggleRightPanel(), shortcut: 'Ctrl+.' },
      { id: 'fullscreen', label: 'Toggle Chart Fullscreen', category: 'View', icon: <BarChart3 className="h-4 w-4" />, action: () => toggleChartFullscreen(), shortcut: 'F11' },
    ];

    Object.values(assets).forEach((asset) => {
      items.push({
        id: `asset-${asset.symbol}`,
        label: `${asset.symbol} - ${asset.name}`,
        category: 'Markets',
        icon: <TrendingUp className="h-4 w-4" />,
        action: () => { setSelectedSymbol(asset.symbol); setActivePage('trading'); },
      });
    });

    return items;
  }, [assets, setActivePage, setSelectedSymbol, toggleSidebar, toggleRightPanel, toggleChartFullscreen]);

  const filtered = useMemo(() => {
    if (!query) return commands;
    const q = query.toLowerCase();
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }, [query, commands]);

  const grouped = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filtered.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [filtered]);

  if (!commandPaletteOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[20vh]"
        onClick={() => { setCommandPaletteOpen(false); setQuery(''); }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              autoFocus
              placeholder="Search commands, markets..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') { setCommandPaletteOpen(false); setQuery(''); }
                if (e.key === 'Enter' && filtered.length > 0) {
                  filtered[0].action();
                  setCommandPaletteOpen(false);
                  setQuery('');
                }
              }}
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="mb-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1 font-semibold">{category}</div>
                {items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { item.action(); setCommandPaletteOpen(false); setQuery(''); }}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg hover:bg-secondary transition-colors text-left"
                  >
                    <span className="text-muted-foreground">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                    {item.shortcut && (
                      <kbd className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">{item.shortcut}</kbd>
                    )}
                  </button>
                ))}
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No results found</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
