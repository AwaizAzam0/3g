'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  Cpu,
  HardDrive,
  Maximize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Terminal,
} from 'lucide-react';
import {
  generateGrubDefaultConfig,
  generateGrubThemeTxt,
  getWallpaperById,
  hexToRgba,
} from '@/lib/generators';
import { GRUB_BOOT_ENTRIES, WALLPAPERS } from '@/lib/presets';
import type {
  BackgroundMode,
  ConfigOverrides,
  GrubAlign,
  GrubConfig,
  GrubResolution,
  ValidationIssue,
} from '@/lib/types';
import { ConfigEditorPane } from './ConfigEditorPane';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';

interface GrubStudioProps {
  config: GrubConfig;
  onChange: (updater: (prev: GrubConfig) => GrubConfig) => void;
  overrides: ConfigOverrides;
  onChangeOverrides: (updater: (prev: ConfigOverrides) => ConfigOverrides) => void;
  issues: ValidationIssue[];
}

const ACCENT_SWATCHES = [
  { name: 'Cobalt', hex: '#3B82F6' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Crimson', hex: '#DC2626' },
  { name: 'Slate Light', hex: '#94A3B8' },
];

export function GrubStudio({
  config,
  onChange,
  overrides,
  onChangeOverrides,
  issues,
}: GrubStudioProps) {
  const [selectedOverride, setSelectedOverride] = useState<number | null>(null);
  const [timerPaused, setTimerPaused] = useState(true);
  const [elapsedTicks, setElapsedTicks] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedIndex = selectedOverride ?? config.defaultEntryIndex;
  const secondsLeft =
    config.timeoutSeconds > 0
      ? config.timeoutSeconds - (elapsedTicks % config.timeoutSeconds)
      : 0;

  useEffect(() => {
    if (timerPaused || config.timeoutSeconds <= 0) return;
    const id = window.setInterval(() => {
      setElapsedTicks((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerPaused, config.timeoutSeconds]);

  const activeWallpaper = getWallpaperById(config.wallpaperId);
  const generatedThemeTxt = generateGrubThemeTxt(config);
  const generatedGrubDefault = generateGrubDefaultConfig(config);
  const grubIssues = issues.filter((i) => i.field.startsWith('grub.'));

  const panelBg = hexToRgba('#0B1120', config.panelOpacity);
  const progressPercent =
    config.timeoutSeconds > 0
      ? Math.round((secondsLeft / config.timeoutSeconds) * 100)
      : 0;

  const getOsIcon = (osType: string) => {
    switch (osType) {
      case 'linux':
        return <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'fallback':
        return <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'windows':
        return <HardDrive className="w-4 h-4 shrink-0" aria-hidden="true" />;
      default:
        return <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />;
    }
  };

  const renderPreviewSurface = (fullMode: boolean) => (
    <div
      data-testid={fullMode ? 'grub-fullscreen-screen' : 'grub-preview-screen'}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedOverride((selectedIndex + 1) % GRUB_BOOT_ENTRIES.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedOverride(
            (selectedIndex - 1 + GRUB_BOOT_ENTRIES.length) % GRUB_BOOT_ENTRIES.length,
          );
        }
      }}
      className={`relative w-full overflow-hidden select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
        fullMode
          ? 'h-full max-h-[820px] aspect-[16/10] rounded-xl border border-white/15 shadow-2xl'
          : 'min-h-[360px] sm:min-h-0 sm:aspect-[16/10]'
      }`}
      style={{
        backgroundColor: config.backgroundMode === 'solid' ? config.solidColor : '#0B1120',
        backgroundImage:
          config.backgroundMode === 'gradient'
            ? `linear-gradient(180deg, ${config.gradientStart} 0%, ${config.gradientEnd} 100%)`
            : undefined,
      }}
    >
      {config.backgroundMode === 'wallpaper' && (
        <Image
          src={activeWallpaper.src}
          alt={`${activeWallpaper.name} GRUB backdrop`}
          fill
          priority
          sizes={fullMode ? '1440px' : '(max-width: 1280px) 100vw, 640px'}
          referrerPolicy="no-referrer"
          className="object-cover"
        />
      )}

      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{ backgroundColor: panelBg }}
      />

      <div
        className={`relative z-10 h-full flex flex-col justify-between p-5 sm:p-8 ${
          config.menuAlign === 'center' ? 'items-center' : 'items-start'
        }`}
      >
        <div
          className={`w-full max-w-xl ${
            config.menuAlign === 'center' ? 'text-center' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-5">
            <span>GNU GRUB 2.12</span>
            <span className="tabular-nums">3G Theme · {config.themeName}</span>
          </div>

          {config.showHeaderTitle && (
            <h3
              className="font-semibold tracking-tight mb-4 transition-all"
              style={{
                color: config.textColor,
                fontSize: `${Math.min(26, config.fontSize + 4)}px`,
              }}
            >
              {config.headerTitle || 'Select Operating System'}
            </h3>
          )}

          <div role="listbox" aria-label="GRUB boot entries" className="space-y-1.5">
            {GRUB_BOOT_ENTRIES.map((entry, idx) => {
              const isSelected = idx === selectedIndex;
              const isWindowsHidden = entry.osType === 'windows' && !config.enableOsProber;
              if (isWindowsHidden) return null;

              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedOverride(idx)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg text-left transition-all"
                  style={{
                    backgroundColor: isSelected ? config.accentColor : 'rgba(15, 23, 42, 0.35)',
                    color: isSelected ? '#FFFFFF' : config.mutedTextColor,
                    fontSize: `${config.fontSize}px`,
                  }}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {config.showDistroIcons && getOsIcon(entry.osType)}
                    <span className="truncate font-medium">{entry.label}</span>
                  </span>
                  <span
                    className="text-[11px] font-mono shrink-0"
                    style={{
                      color: isSelected ? 'rgba(255,255,255,0.88)' : 'rgba(148,163,184,0.75)',
                    }}
                  >
                    {idx === config.defaultEntryIndex ? 'Default' : entry.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full max-w-xl space-y-2">
          {config.showProgressBar && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span style={{ color: config.mutedTextColor }}>
                  {config.timeoutSeconds === 0
                    ? 'Immediate boot (0s timeout)'
                    : `Booting highlighted entry in ${secondsLeft}s`}
                </span>
                <span style={{ color: config.textColor }}>{progressPercent}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${progressPercent}%`,
                    backgroundColor: config.accentColor,
                  }}
                />
              </div>
            </div>
          )}

          <p
            className={`text-[11px] font-mono ${
              config.menuAlign === 'center' ? 'text-center' : 'text-left'
            }`}
            style={{ color: config.mutedTextColor }}
          >
            Use ↑/↓ to select · Enter to boot · E to edit kernel · C for GRUB console
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Controls */}
        <section
          aria-label="GRUB2 customization controls"
          className="order-2 xl:order-1 xl:col-span-3 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200"
        >
          {/* Section 1: Background & Palette */}
          <div className="p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center xl:flex-col xl:items-start gap-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                01. Background &amp; Colors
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
                <label htmlFor="grub-solid-color" className="text-xs text-slate-700 font-medium">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="grub-solid-color"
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
                  <label htmlFor="grub-grad-start" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Top Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="grub-grad-start"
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
                  <label htmlFor="grub-grad-end" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Bottom Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="grub-grad-end"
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

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">Selection Accent</span>
                <div className="flex items-center gap-1.5">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      aria-label={`Set GRUB accent to ${swatch.name}`}
                      onClick={() => onChange((prev) => ({ ...prev, accentColor: swatch.hex }))}
                      className={`w-5 h-5 rounded-full border transition-transform ${
                        config.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'border-slate-900 scale-110 ring-2 ring-slate-900/15'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                  <label className="sr-only" htmlFor="grub-custom-accent">
                    Custom GRUB accent color
                  </label>
                  <input
                    id="grub-custom-accent"
                    type="color"
                    value={config.accentColor}
                    onChange={(e) => onChange((prev) => ({ ...prev, accentColor: e.target.value }))}
                    className="w-6 h-6 rounded border border-slate-300 cursor-pointer bg-white p-0.5 ml-0.5"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="grub-panel-opacity" className="font-medium text-slate-700">
                    Backdrop Dimming
                  </label>
                  <span className="font-mono text-xs tabular-nums text-slate-600">
                    {config.panelOpacity}%
                  </span>
                </div>
                <input
                  id="grub-panel-opacity"
                  type="range"
                  min={10}
                  max={95}
                  value={config.panelOpacity}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, panelOpacity: Number(e.target.value) }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Typography & Layout */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              02. Layout &amp; Typography
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
              <div>
                <label htmlFor="grub-theme-name" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Theme Directory Slug
                </label>
                <input
                  id="grub-theme-name"
                  type="text"
                  value={config.themeName}
                  onChange={(e) => onChange((prev) => ({ ...prev, themeName: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <span className="block text-[11px] font-medium text-slate-600 mb-1">
                  Menu Alignment
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['center', 'left'] as GrubAlign[]).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, menuAlign: align }))}
                      className={`py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                        config.menuAlign === align
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="grub-header-title" className="block text-[11px] font-medium text-slate-600 mb-1">
                Bootloader Heading
              </label>
              <input
                id="grub-header-title"
                type="text"
                value={config.headerTitle}
                onChange={(e) => onChange((prev) => ({ ...prev, headerTitle: e.target.value }))}
                disabled={!config.showHeaderTitle}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="grub-font-size" className="font-medium text-slate-700">
                  Menu Font Size
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600">
                  {config.fontSize}px
                </span>
              </div>
              <input
                id="grub-font-size"
                type="range"
                min={14}
                max={22}
                value={config.fontSize}
                onChange={(e) => onChange((prev) => ({ ...prev, fontSize: Number(e.target.value) }))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showHeaderTitle}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showHeaderTitle: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Show Heading</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showDistroIcons}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showDistroIcons: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Show OS Icons</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showProgressBar}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showProgressBar: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Timeout Bar</span>
              </label>
            </div>
          </div>

          {/* Section 3: Boot Behavior */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              03. Boot Behavior
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="grub-timeout" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Timeout (sec)
                </label>
                <input
                  id="grub-timeout"
                  type="number"
                  min={0}
                  max={60}
                  value={config.timeoutSeconds}
                  onChange={(e) => {
                    setElapsedTicks(0);
                    onChange((prev) => ({
                      ...prev,
                      timeoutSeconds: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label htmlFor="grub-resolution" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Resolution
                </label>
                <select
                  id="grub-resolution"
                  value={config.resolution}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, resolution: e.target.value as GrubResolution }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="1920x1080">1920x1080</option>
                  <option value="2560x1440">2560x1440</option>
                  <option value="1280x720">1280x720</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="grub-default-entry" className="block text-[11px] font-medium text-slate-600 mb-1">
                Default Boot Entry
              </label>
              <select
                id="grub-default-entry"
                value={config.defaultEntryIndex}
                onChange={(e) => {
                  setSelectedOverride(null);
                  onChange((prev) => ({ ...prev, defaultEntryIndex: Number(e.target.value) }));
                }}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {GRUB_BOOT_ENTRIES.map((entry, idx) => (
                  <option key={entry.id} value={idx}>
                    {idx} — {entry.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-0.5">
              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enableOsProber}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, enableOsProber: e.target.checked }))
                  }
                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Dual-Boot Detection (os-prober)</span>
              </label>

              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.quietSplash}
                  onChange={(e) => onChange((prev) => ({ ...prev, quietSplash: e.target.checked }))}
                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Quiet Boot Splash (quiet splash)</span>
              </label>

              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.bootChime}
                  onChange={(e) => onChange((prev) => ({ ...prev, bootChime: e.target.checked }))}
                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>GRUB Init Chime</span>
              </label>
            </div>
          </div>
        </section>

        {/* Center Column: Interactive Preview */}
        <div className="order-1 xl:order-2 xl:col-span-5 space-y-4">
          {grubIssues.length > 0 && (
            <div
              role="status"
              className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-900"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                {grubIssues.map((issue) => (
                  <p key={issue.field + issue.message}>{issue.message}</p>
                ))}
              </div>
            </div>
          )}

          <section
            aria-label="Live GRUB2 bootloader preview"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <Monitor className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>GRUB2 Preview</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {config.resolution}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {timerPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Test Timer</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Reset preview countdown"
                  onClick={() => {
                    setTimerPaused(true);
                    setElapsedTicks(0);
                  }}
                  className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Open GRUB2 preview in fullscreen"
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

        {/* Right Column: Direct File Editor */}
        <div className="order-3 xl:order-3 xl:col-span-4">
          <ConfigEditorPane
            title="GRUB2 Config Editor"
            tabs={[
              {
                id: 'theme-txt',
                label: 'theme.txt',
                value: overrides.grubThemeTxt ?? generatedThemeTxt,
                isEdited: overrides.grubThemeTxt !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, grubThemeTxt: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, grubThemeTxt: undefined })),
              },
              {
                id: 'grub-default',
                label: '/etc/default/grub.d/99-3g.cfg',
                value: overrides.grubDefaultCfg ?? generatedGrubDefault,
                isEdited: overrides.grubDefaultCfg !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, grubDefaultCfg: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, grubDefaultCfg: undefined })),
              },
            ]}
          />
        </div>
      </div>

      <FullscreenPreviewModal
        open={isFullscreen}
        title="GRUB2 Bootloader Fullscreen Preview"
        onClose={() => setIsFullscreen(false)}
      >
        {renderPreviewSurface(true)}
      </FullscreenPreviewModal>
    </>
  );
}
