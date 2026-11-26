'use client';

import { useEffect } from 'react';
import { Minimize2 } from 'lucide-react';

interface FullscreenPreviewModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function FullscreenPreviewModal({
  open,
  title,
  onClose,
  children,
}: FullscreenPreviewModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} fullscreen preview`}
      data-testid="fullscreen-preview-modal"
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col"
    >
      <div className="h-12 px-4 sm:px-6 bg-slate-900/90 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-100">
          <span>{title}</span>
          <span className="text-slate-500" aria-hidden="true">·</span>
          <span className="text-xs text-slate-400">Press Esc to exit</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Exit Fullscreen</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
        <div className="w-full h-full max-w-[1440px] flex items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}
