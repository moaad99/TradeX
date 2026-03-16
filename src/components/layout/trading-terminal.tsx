'use client';

import React from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { useUIStore } from '@/store/ui-store';
import { WatchlistPanel } from '@/features/watchlist/watchlist-panel';
import { TradingChart } from '@/features/chart/trading-chart';
import { OrderPanel } from '@/features/order/order-panel';
import { BottomPanel } from '@/features/portfolio/bottom-panel';

export function TradingTerminal() {
  const { sidebarOpen, rightPanelOpen, bottomPanelOpen, chartFullscreen } = useUIStore();

  if (chartFullscreen) {
    return <TradingChart />;
  }

  return (
    <Group orientation="vertical" className="h-full">
      <Panel defaultSize={70} minSize={30}>
        <Group orientation="horizontal">
          {sidebarOpen && (
            <>
              <Panel defaultSize={18} minSize={14} maxSize={25}>
                <div className="h-full bg-panel border-r border-border overflow-hidden">
                  <WatchlistPanel />
                </div>
              </Panel>
              <Separator className="w-px bg-border hover:bg-primary transition-colors" />
            </>
          )}

          <Panel defaultSize={rightPanelOpen ? 60 : 82} minSize={30}>
            <TradingChart />
          </Panel>

          {rightPanelOpen && (
            <>
              <Separator className="w-px bg-border hover:bg-primary transition-colors" />
              <Panel defaultSize={22} minSize={18} maxSize={30}>
                <div className="h-full bg-panel border-l border-border overflow-hidden">
                  <OrderPanel />
                </div>
              </Panel>
            </>
          )}
        </Group>
      </Panel>

      {bottomPanelOpen && (
        <>
          <Separator className="h-px bg-border hover:bg-primary transition-colors" />
          <Panel defaultSize={30} minSize={15} maxSize={50}>
            <BottomPanel />
          </Panel>
        </>
      )}
    </Group>
  );
}
