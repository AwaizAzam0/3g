'use client';

import { RotateCcw } from 'lucide-react';
import { STUDIO_PRESETS } from '@/lib/presets';

interface StudioHeroProps {
  activePresetId: string;
  onApplyPreset: (presetId: string) => void;
  onResetDefaults: () => void;
}

export function StudioHero({
  activePresetId,
  onApplyPreset,
  onResetDefaults,
}: StudioHeroProps) {
  return (
    <section
      id="top"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
              <span>3G by AwaizAzam</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://github.com/awaizazam0/3g"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 hover:text-blue-600 underline underline-offset-4 transition-colors"
              >
                github.com/awaizazam0/3g
              </a>
              <span aria-hidden="true">·</span>
              <span>Debian, Fedora, Arch &amp; openSUSE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold tracking-tight text-slate-900 text-balance leading-tight">
              Linux GRUB2, GDM &amp; Splash Customization Studio
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
              Customize visually on the left, inspect live fullscreen previews in the center, edit raw configs on the right, and export everything as a ready-to-run .zip bundle.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 max-w-full">
            <span className="text-xs font-medium text-slate-500">
              Quick Theme Presets
            </span>
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg max-w-full overflow-x-auto">
              {STUDIO_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onResetDefaults}
                aria-label="Reset settings to defaults"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
