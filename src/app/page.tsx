'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TopNav } from '@/components/layout/top-nav';
import { CommandPalette } from '@/components/layout/command-palette';
import { TradingTerminal } from '@/components/layout/trading-terminal';
import { PortfolioDashboard } from '@/features/portfolio/portfolio-dashboard';
import { EconomicCalendar } from '@/features/calendar/economic-calendar';
import { NewsFeed } from '@/features/news/news-feed';
import { TradeJournal } from '@/features/portfolio/trade-journal';
import { useUIStore } from '@/store/ui-store';
import { useWebSocket } from '@/hooks/use-websocket';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { StatusBar } from '@/components/layout/status-bar';

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
          />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold">TradeX</h2>
          <p className="text-xs text-muted-foreground mt-1">Loading trading platform...</p>
        </div>
        <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function TradingPage() {
  const { activePage } = useUIStore();
  const [loading, setLoading] = useState(true);

  useWebSocket();
  useKeyboardShortcuts();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">
      <TopNav />
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activePage === 'trading' && (
            <motion.div key="trading" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.15 }} className="h-full">
              <TradingTerminal />
            </motion.div>
          )}
          {activePage === 'portfolio' && (
            <motion.div key="portfolio" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.15 }} className="h-full">
              <PortfolioDashboard />
            </motion.div>
          )}
          {activePage === 'calendar' && (
            <motion.div key="calendar" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.15 }} className="h-full">
              <EconomicCalendar />
            </motion.div>
          )}
          {activePage === 'news' && (
            <motion.div key="news" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.15 }} className="h-full">
              <NewsFeed />
            </motion.div>
          )}
          {activePage === 'journal' && (
            <motion.div key="journal" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.15 }} className="h-full">
              <TradeJournal />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <StatusBar />
      <CommandPalette />
    </div>
  );
}
