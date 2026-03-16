import { create } from 'zustand';
import type { Timeframe, ChartType } from '@/types';

interface UIState {
  sidebarOpen: boolean;
  rightPanelOpen: boolean;
  bottomPanelOpen: boolean;
  chartFullscreen: boolean;
  activeBottomTab: string;
  timeframe: Timeframe;
  chartType: ChartType;
  showOrderConfirmation: boolean;
  activePage: 'trading' | 'portfolio' | 'calendar' | 'news' | 'journal';
  commandPaletteOpen: boolean;

  toggleSidebar: () => void;
  toggleRightPanel: () => void;
  toggleBottomPanel: () => void;
  toggleChartFullscreen: () => void;
  setActiveBottomTab: (tab: string) => void;
  setTimeframe: (tf: Timeframe) => void;
  setChartType: (type: ChartType) => void;
  setShowOrderConfirmation: (show: boolean) => void;
  setActivePage: (page: UIState['activePage']) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  rightPanelOpen: true,
  bottomPanelOpen: true,
  chartFullscreen: false,
  activeBottomTab: 'positions',
  timeframe: '1h',
  chartType: 'candlestick',
  showOrderConfirmation: false,
  activePage: 'trading',
  commandPaletteOpen: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
  toggleBottomPanel: () => set((s) => ({ bottomPanelOpen: !s.bottomPanelOpen })),
  toggleChartFullscreen: () => set((s) => ({ chartFullscreen: !s.chartFullscreen })),
  setActiveBottomTab: (tab) => set({ activeBottomTab: tab }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setChartType: (type) => set({ chartType: type }),
  setShowOrderConfirmation: (show) => set({ showOrderConfirmation: show }),
  setActivePage: (page) => set({ activePage: page }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
}));
