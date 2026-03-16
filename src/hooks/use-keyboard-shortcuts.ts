'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/ui-store';

export function useKeyboardShortcuts() {
  const {
    toggleSidebar,
    toggleRightPanel,
    toggleBottomPanel,
    toggleChartFullscreen,
    setCommandPaletteOpen,
    setActivePage,
  } = useUIStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (ctrl && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
      if (ctrl && e.key === 'j') {
        e.preventDefault();
        toggleBottomPanel();
      }
      if (e.key === 'F11' || (ctrl && e.shiftKey && e.key === 'F')) {
        e.preventDefault();
        toggleChartFullscreen();
      }
      if (ctrl && e.key === '.') {
        e.preventDefault();
        toggleRightPanel();
      }
      if (e.key === '1' && e.altKey) {
        e.preventDefault();
        setActivePage('trading');
      }
      if (e.key === '2' && e.altKey) {
        e.preventDefault();
        setActivePage('portfolio');
      }
      if (e.key === '3' && e.altKey) {
        e.preventDefault();
        setActivePage('calendar');
      }
      if (e.key === '4' && e.altKey) {
        e.preventDefault();
        setActivePage('news');
      }
      if (e.key === '5' && e.altKey) {
        e.preventDefault();
        setActivePage('journal');
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar, toggleRightPanel, toggleBottomPanel, toggleChartFullscreen, setCommandPaletteOpen, setActivePage]);
}
