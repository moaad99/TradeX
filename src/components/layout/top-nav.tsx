'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Bell, User, Settings, ChevronDown, Search,
  BarChart3, Globe, Newspaper, BookOpen, Wallet, LogOut, LayoutDashboard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTradingStore } from '@/store/trading-store';
import { useUIStore } from '@/store/ui-store';
import { formatCurrency } from '@/lib/utils';

export function TopNav() {
  const { account, notifications, selectedSymbol, assets } = useTradingStore();
  const { activePage, setActivePage, setCommandPaletteOpen } = useUIStore();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const currentAsset = assets[selectedSymbol];

  const navItems = [
    { id: 'trading' as const, label: 'Trading', icon: BarChart3, shortcut: 'Alt+1' },
    { id: 'portfolio' as const, label: 'Portfolio', icon: LayoutDashboard, shortcut: 'Alt+2' },
    { id: 'calendar' as const, label: 'Calendar', icon: Globe, shortcut: 'Alt+3' },
    { id: 'news' as const, label: 'News', icon: Newspaper, shortcut: 'Alt+4' },
    { id: 'journal' as const, label: 'Journal', icon: BookOpen, shortcut: 'Alt+5' },
  ];

  return (
    <header className="h-12 bg-panel border-b border-panel flex items-center justify-between px-3 select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight">TradeX</span>
        </div>

        <div className="h-5 w-px bg-border" />

        <nav className="flex items-center gap-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activePage === item.id
                  ? 'text-foreground bg-secondary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
              {activePage === item.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-1 right-1 h-0.5 bg-primary rounded-full"
                />
              )}
            </button>
          ))}
        </nav>
      </div>

      {currentAsset && (
        <div className="flex items-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{currentAsset.symbol}</span>
            <span className={`font-mono font-bold text-sm ${currentAsset.change24h >= 0 ? 'text-profit' : 'text-loss'}`}>
              {formatCurrency(currentAsset.price, currentAsset.price < 10 ? 5 : 2)}
            </span>
            <Badge variant={currentAsset.change24h >= 0 ? 'success' : 'danger'}>
              {currentAsset.change24h >= 0 ? '+' : ''}{currentAsset.changePercent24h.toFixed(2)}%
            </Badge>
          </div>
          <div className="hidden xl:flex items-center gap-4 text-muted-foreground">
            <span>H: <span className="text-foreground">{formatCurrency(currentAsset.high24h, 2)}</span></span>
            <span>L: <span className="text-foreground">{formatCurrency(currentAsset.low24h, 2)}</span></span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="hidden md:flex items-center gap-2 text-muted-foreground text-xs h-7 px-2 border border-border"
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search className="h-3 w-3" />
          <span>Search...</span>
          <kbd className="ml-2 text-[10px] bg-secondary px-1 rounded">Ctrl+K</kbd>
        </Button>

        <div className="h-5 w-px bg-border hidden md:block" />

        <div className="hidden md:flex items-center gap-1.5 text-xs">
          <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">Balance:</span>
          <span className="font-semibold font-mono">{formatCurrency(account.balance)}</span>
          <span className={`font-mono ${account.todayPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
            ({account.todayPnl >= 0 ? '+' : ''}{formatCurrency(account.todayPnl)})
          </span>
        </div>

        <div className="h-5 w-px bg-border" />

        <Button variant="ghost" size="icon-sm" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-blue-600 text-[9px] flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </Button>

        <Button variant="ghost" size="icon-sm">
          <Settings className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-1.5 cursor-pointer hover:bg-secondary rounded-md px-2 py-1">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-[10px] font-bold">
            T
          </div>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
