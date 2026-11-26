'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  KeyRound,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  generatePlymouthManifest,
  generatePlymouthScript,
  getWallpaperById,
  hexToRgba,
  sanitizeSlug,
} from '@/lib/generators';
import { WALLPAPERS } from '@/lib/presets';
import type {
  BackgroundMode,
  ConfigOverrides,
  SplashConfig,
  SplashStyle,
} from '@/lib/types';
import { ConfigEditorPane } from './ConfigEditorPane';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';

interface SplashStudioProps {
  config: SplashConfig;
  onChange: (updater: (prev: SplashConfig) => SplashConfig) => void;
  overrides: ConfigOverrides;
  onChangeOverrides: (updater: (prev: ConfigOverrides) => ConfigOverrides) => void;
}

const SPLASH_STYLES: { id: SplashStyle; label: string }[] = [
  { id: 'spinner', label: 'Spinner' },
  { id: 'progress-bar', label: 'Progress Bar' },
  { id: 'pulse-ring', label: 'Pulse Ring' },
  { id: 'boot-logs', label: 'Boot Logs' },
];

const SPLASH_ACCENTS = [
  { name: 'Cobalt', hex: '#3B82F6' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Slate', hex: '#94A3B8' },
];

const BOOT_LOG_LINES = [
  '[  OK  ] Started udev Kernel Device Manager.',
  '[  OK  ] Mounted /boot/efi EFI System Partition.',
  '[  OK  ] Reached target Local File Systems.',
  '[  OK  ] Started Network Manager.',
  '[  OK  ] Started GNOME Display Manager.',
];

export function SplashStudio({
  config,
  onChange,
  overrides,
  onChangeOverrides,
}: SplashStudioProps) {
  const [bootPlaying, setBootPlaying] = useState(true);
  const [bootProgress, setBootProgress] = useState(42);
  const [luksPassphrase, setLuksPassphrase] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!bootPlaying) return;
    const stepMs =
      config.animationSpeed === 'fast' ? 85 : config.animationSpeed === 'slow' ? 220 : 140;
    const id = window.setInterval(() => {
      setBootProgress((p) => (p >= 100 ? 0 : p + 2));
    }, stepMs);
    return () => window.clearInterval(id);
  }, [bootPlaying, config.animationSpeed]);

  const activeWallpaper = getWallpaperById(config.wallpaperId);
  const slug = sanitizeSlug(config.themeName, '3g-splash');
  const generatedManifest = generatePlymouthManifest(config);
  const generatedScript = generatePlymouthScript(config);
  const dimOverlay = hexToRgba('#090D16', config.backgroundDim);

  const renderPreviewSurface = (fullMode: boolean) => (
    <div
      data-testid={fullMode ? 'splash-fullscreen-screen' : 'splash-preview-screen'}
      className={`relative w-full overflow-hidden flex flex-col items-center justify-center p-6 ${
        fullMode
          ? 'h-full max-h-[820px] aspect-[16/10] rounded-xl border border-white/15 shadow-2xl'
          : 'min-h-[360px] sm:min-h-0 sm:aspect-[16/10]'
      }`}
      style={{
        backgroundColor: config.backgroundMode === 'solid' ? config.solidColor : '#090D16',
        backgroundImage:
          config.backgroundMode === 'gradient'
            ? `linear-gradient(180deg, ${config.gradientStart} 0%, ${config.gradientEnd} 100%)`
            : undefined,
      }}
    >
      {config.backgroundMode === 'wallpaper' && (
        <Image
          src={activeWallpaper.src}
          alt={`${activeWallpaper.name} Plymouth splash backdrop`}
          fill
          priority
          sizes={fullMode ? '1440px' : '(max-width: 1280px) 100vw, 640px'}
          referrerPolicy="no-referrer"
          className="object-cover"
        />
      )}

      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{ backgroundColor: dimOverlay }}
      />

      {/* Center Splash Visual */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center space-y-5">
        {/* Spinner / Ring */}
        {config.style === 'spinner' && (
          <div className="relative w-14 h-14 flex items-center justify-center">
            <div
              className="w-14 h-14 rounded-full border-[3px] border-white/15 animate-spin"
              style={{
                borderTopColor: config.accentColor,
                animationDuration:
                  config.animationSpeed === 'fast'
                    ? '0.65s'
                    : config.animationSpeed === 'slow'
                      ? '1.6s'
                      : '1s',
              }}
            />
          </div>
        )}

        {config.style === 'pulse-ring' && (
          <div className="relative w-14 h-14 flex items-center justify-center">
            <div
              className="w-12 h-12 rounded-full border-2 animate-ping opacity-50"
              style={{ borderColor: config.accentColor }}
            />
            <div
              className="absolute w-7 h-7 rounded-full"
              style={{ backgroundColor: config.accentColor }}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <h3
            className="text-xl sm:text-2xl font-semibold tracking-tight"
            style={{ color: config.textColor }}
          >
            {config.titleText || '3G Linux Workstation'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            {config.subtitleText || 'Starting system services...'}
          </p>
        </div>

        {/* Progress Bar */}
        {(config.style === 'progress-bar' || config.style === 'spinner' || config.style === 'pulse-ring') && (
          <div className="w-full max-w-xs space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${bootProgress}%`,
                  backgroundColor: config.accentColor,
                }}
              />
            </div>
            {config.showPercentage && (
              <p className="text-[11px] font-mono tabular-nums text-slate-300">
                {bootProgress}%
              </p>
            )}
          </div>
        )}

        {/* Boot Logs Mode */}
        {config.style === 'boot-logs' && (
          <div className="w-full text-left bg-slate-950/75 border border-white/10 rounded-lg p-3.5 font-mono text-[11px] space-y-1">
            {BOOT_LOG_LINES.slice(
              0,
              Math.max(1, Math.ceil((bootProgress / 100) * BOOT_LOG_LINES.length)),
            ).map((line) => (
              <p key={line} className="text-slate-200 truncate">
                <span style={{ color: config.accentColor }}>{line.slice(0, 8)}</span>
                <span>{line.slice(8)}</span>
              </p>
            ))}
          </div>
        )}

        {/* Optional LUKS Disk Unlock Prompt */}
        {config.showLuksPrompt && (
          <div className="w-full max-w-xs pt-2 space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-200">
              <KeyRound className="w-3.5 h-3.5" style={{ color: config.accentColor }} aria-hidden="true" />
              <span>Unlock encrypted volume (nvme0n1p3_crypt)</span>
            </div>
            <label htmlFor={`luks-input-${fullMode ? 'fs' : 'main'}`} className="sr-only">
              Disk encryption passphrase preview
            </label>
            <input
              id={`luks-input-${fullMode ? 'fs' : 'main'}`}
              type="password"
              value={luksPassphrase}
              onChange={(e) => setLuksPassphrase(e.target.value)}
              placeholder="Enter passphrase"
              className="w-full px-3 py-1.5 text-xs text-center bg-slate-950/80 border border-white/20 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
            />
          </div>
        )}
      </div>

      <div className="absolute bottom-3 inset-x-4 z-10 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Plymouth 24.004</span>
        <span>Theme: {slug}</span>
      </div>
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Controls */}
        <section
          aria-label="Plymouth boot splash customization controls"
          className="order-2 xl:order-1 xl:col-span-3 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200"
        >
          {/* Section 1: Splash Style & Backdrop */}
          <div className="p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center xl:flex-col xl:items-start gap-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                01. Splash Backdrop
              </h2>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                {(['wallpaper', 'solid', 'gradient'] as BackgroundMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, backgroundMode: mode }))}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                      config.backgroundMode === mode
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {config.backgroundMode === 'wallpaper' && (
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPERS.map((wp) => {
                  const selected = config.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, wallpaperId: wp.id }))}
                      aria-pressed={selected}
                      className={`text-left rounded-lg overflow-hidden border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? 'border-blue-600 ring-2 ring-blue-600/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="relative aspect-video bg-slate-900 overflow-hidden">
                        <Image
                          src={wp.src}
                          alt={wp.name}
                          fill
                          sizes="120px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <div className="px-1.5 py-1 bg-white">
                        <span className="block text-[11px] font-medium text-slate-800 truncate">
                          {wp.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {config.backgroundMode === 'solid' && (
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="splash-solid-color" className="text-xs text-slate-700 font-medium">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="splash-solid-color"
                    type="color"
                    value={config.solidColor}
                    onChange={(e) => onChange((prev) => ({ ...prev, solidColor: e.target.value }))}
                    className="w-8 h-7 rounded border border-slate-300 cursor-pointer bg-white p-0.5"
                  />
                  <span className="text-xs font-mono tabular-nums text-slate-600 uppercase">
                    {config.solidColor}
                  </span>
                </div>
              </div>
            )}

            {config.backgroundMode === 'gradient' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="splash-grad-start" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Top Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="splash-grad-start"
                      type="color"
                      value={config.gradientStart}
                      onChange={(e) => onChange((prev) => ({ ...prev, gradientStart: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-slate-700 uppercase">
                      {config.gradientStart}
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor="splash-grad-end" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Bottom Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="splash-grad-end"
                      type="color"
                      value={config.gradientEnd}
                      onChange={(e) => onChange((prev) => ({ ...prev, gradientEnd: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-slate-700 uppercase">
                      {config.gradientEnd}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="splash-dim" className="font-medium text-slate-700">
                  Backdrop Dimming
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600">
                  {config.backgroundDim}%
                </span>
              </div>
              <input
                id="splash-dim"
                type="range"
                min={0}
                max={85}
                value={config.backgroundDim}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, backgroundDim: Number(e.target.value) }))
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Section 2: Animation & Branding */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              02. Indicator &amp; Labels
            </h2>

            <div>
              <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
                Animation Style
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {SPLASH_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, style: st.id }))}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      config.style === st.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">Accent Color</span>
              <div className="flex items-center gap-1.5">
                {SPLASH_ACCENTS.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Set Splash accent to ${swatch.name}`}
                    onClick={() => onChange((prev) => ({ ...prev, accentColor: swatch.hex }))}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      config.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                        ? 'border-slate-900 scale-110 ring-2 ring-slate-900/15'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
                <label className="sr-only" htmlFor="splash-custom-accent">
                  Custom Splash accent color
                </label>
                <input
                  id="splash-custom-accent"
                  type="color"
                  value={config.accentColor}
                  onChange={(e) => onChange((prev) => ({ ...prev, accentColor: e.target.value }))}
                  className="w-6 h-6 rounded border border-slate-300 cursor-pointer bg-white p-0.5 ml-0.5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="splash-title" className="block text-[11px] font-medium text-slate-600 mb-1">
                Splash Title
              </label>
              <input
                id="splash-title"
                type="text"
                value={config.titleText}
                onChange={(e) => onChange((prev) => ({ ...prev, titleText: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="splash-subtitle" className="block text-[11px] font-medium text-slate-600 mb-1">
                Status Message
              </label>
              <input
                id="splash-subtitle"
                type="text"
                value={config.subtitleText}
                onChange={(e) => onChange((prev) => ({ ...prev, subtitleText: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Section 3: Boot Options */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              03. Plymouth Options
            </h2>

            <div>
              <span className="block text-[11px] font-medium text-slate-600 mb-1">
                Animation Speed
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['slow', 'normal', 'fast'] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, animationSpeed: spd }))}
                    className={`py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                      config.animationSpeed === spd
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-0.5">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showPercentage}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showPercentage: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Show Boot Progress Percentage</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showLuksPrompt}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showLuksPrompt: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Preview Encrypted Disk (LUKS) Prompt</span>
              </label>
            </div>
          </div>
        </section>

        {/* Center Column: Interactive Splash Preview */}
        <div className="order-1 xl:order-2 xl:col-span-5 space-y-4">
          <section
            aria-label="Live Plymouth boot splash preview"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <Sparkles className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Splash Screen Preview</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {bootProgress}%
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBootPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {bootPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Play Boot</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Restart splash boot animation"
                  onClick={() => {
                    setBootProgress(0);
                    setBootPlaying(true);
                  }}
                  className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Open Splash Screen preview in fullscreen"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Fullscreen</span>
                </button>
              </div>
            </div>

            {renderPreviewSurface(false)}
          </section>
        </div>

        {/* Right Column: Editable Plymouth Files */}
        <div className="order-3 xl:order-3 xl:col-span-4">
          <ConfigEditorPane
            title="Splash Config Editor"
            tabs={[
              {
                id: 'plymouth-manifest',
                label: `${slug}.plymouth`,
                value: overrides.splashPlymouth ?? generatedManifest,
                isEdited: overrides.splashPlymouth !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, splashPlymouth: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, splashPlymouth: undefined })),
              },
              {
                id: 'plymouth-script',
                label: `${slug}.script`,
                value: overrides.splashScript ?? generatedScript,
                isEdited: overrides.splashScript !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, splashScript: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, splashScript: undefined })),
              },
            ]}
          />
        </div>
      </div>

      <FullscreenPreviewModal
        open={isFullscreen}
        title="Plymouth Boot Splash Fullscreen Preview"
        onClose={() => setIsFullscreen(false)}
      >
        {renderPreviewSurface(true)}
      </FullscreenPreviewModal>
    </>
  );
}
