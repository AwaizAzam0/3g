'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Accessibility,
  AlertTriangle,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Maximize2,
  Power,
  Settings,
  User,
  Volume2,
  Wifi,
} from 'lucide-react';
import {
  generateGdmCss,
  generateGdmDconf,
  getWallpaperById,
  hexToRgba,
} from '@/lib/generators';
import { WALLPAPERS } from '@/lib/presets';
import type {
  BackgroundMode,
  ConfigOverrides,
  GdmAvatarShape,
  GdmClockFormat,
  GdmConfig,
  ValidationIssue,
} from '@/lib/types';
import { ConfigEditorPane } from './ConfigEditorPane';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';

interface GdmStudioProps {
  config: GdmConfig;
  onChange: (updater: (prev: GdmConfig) => GdmConfig) => void;
  overrides: ConfigOverrides;
  onChangeOverrides: (updater: (prev: ConfigOverrides) => ConfigOverrides) => void;
  issues: ValidationIssue[];
}

const GDM_ACCENTS = [
  { name: 'Cobalt', hex: '#3B82F6' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Indigo', hex: '#4F46E5' },
];

const SESSIONS = ['GNOME', 'GNOME on Wayland', 'GNOME Classic'];

export function GdmStudio({
  config,
  onChange,
  overrides,
  onChangeOverrides,
  issues,
}: GdmStudioProps) {
  const [previewPassword, setPreviewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedSession, setSelectedSession] = useState(SESSIONS[1]);
  const [sessionMenuOpen, setSessionMenuOpen] = useState(false);
  const [signInFeedback, setSignInFeedback] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeWallpaper = getWallpaperById(config.wallpaperId);
  const generatedGdmCss = generateGdmCss(config);
  const generatedGdmDconf = generateGdmDconf(config);
  const gdmIssues = issues.filter((i) => i.field.startsWith('gdm.'));

  const topPanelBg = hexToRgba('#090D16', config.panelOpacity);
  const cardBg = hexToRgba('#0F172A', config.cardOpacity);
  const dimOverlay = `rgba(9, 13, 22, ${(config.backgroundDim / 100).toFixed(2)})`;
  const clockString = config.clockFormat === '24h' ? '14:32' : '2:32 PM';
  const dateString = config.showDateInTopBar ? 'Thu Nov 26  ' : '';

  const handlePreviewSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInFeedback(
      `Preview verified for ${config.usernameLabel || 'user'} (${selectedSession}). Export the 3G script to apply on Linux.`,
    );
    window.setTimeout(() => setSignInFeedback(null), 3500);
  };

  const renderPreviewSurface = (fullMode: boolean) => (
    <div
      data-testid={fullMode ? 'gdm-fullscreen-screen' : 'gdm-preview-screen'}
      className={`relative w-full overflow-hidden flex flex-col justify-between ${
        fullMode
          ? 'h-full max-h-[820px] aspect-[16/10] rounded-xl border border-white/15 shadow-2xl'
          : 'min-h-[360px] sm:min-h-0 sm:aspect-[16/10]'
      }`}
      style={{
        backgroundColor: config.backgroundMode === 'solid' ? config.solidColor : '#0F172A',
        backgroundImage:
          config.backgroundMode === 'gradient'
            ? `linear-gradient(180deg, ${config.gradientStart} 0%, ${config.gradientEnd} 100%)`
            : undefined,
      }}
    >
      {config.backgroundMode === 'wallpaper' && (
        <div
          className="absolute inset-0 scale-105 transition-all duration-200"
          style={{
            filter: config.blurStrength > 0 ? `blur(${config.blurStrength}px)` : undefined,
          }}
        >
          <Image
            src={activeWallpaper.src}
            alt={`${activeWallpaper.name} GDM backdrop`}
            fill
            priority
            sizes={fullMode ? '1440px' : '(max-width: 1280px) 100vw, 640px'}
            referrerPolicy="no-referrer"
            className="object-cover"
          />
        </div>
      )}

      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{ backgroundColor: dimOverlay }}
      />

      <div
        className="relative z-10 h-8 px-4 flex items-center justify-between text-xs text-slate-100 border-b border-white/10"
        style={{ backgroundColor: topPanelBg }}
      >
        <span className="font-medium tracking-tight text-[11px] text-slate-300">
          Linux Desktop
        </span>

        <span className="font-medium tabular-nums">
          {dateString}
          {clockString}
        </span>

        <div className="flex items-center gap-2.5 text-slate-200">
          <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
          <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <Power className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-4">
        {config.bannerEnabled && config.bannerText.trim() && (
          <div className="mb-3 px-4 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-slate-200 text-center max-w-md">
            {config.bannerText}
          </div>
        )}

        <form
          onSubmit={handlePreviewSignIn}
          className={`w-full max-w-[300px] p-5 rounded-2xl border border-white/15 shadow-2xl space-y-3.5 transition-all ${
            config.cardBlur ? 'backdrop-blur-md' : ''
          }`}
          style={{ backgroundColor: cardBg }}
        >
          <div className="flex flex-col items-center gap-2">
            <div
              className={`w-14 h-14 flex items-center justify-center bg-slate-800/90 text-slate-100 border-2 ${
                config.avatarShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
              }`}
              style={{ borderColor: config.accentColor }}
            >
              <User className="w-6 h-6" aria-hidden="true" />
            </div>

            {config.disableUserList ? (
              <div className="w-full">
                <label htmlFor={`preview-username-${fullMode ? 'fs' : 'main'}`} className="sr-only">
                  Username
                </label>
                <input
                  id={`preview-username-${fullMode ? 'fs' : 'main'}`}
                  type="text"
                  placeholder="Username"
                  defaultValue={config.usernameLabel}
                  className="w-full px-3 py-1.5 text-sm bg-slate-950/75 border border-white/15 rounded-lg text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            ) : (
              <div className="text-center">
                <p className="text-sm font-semibold text-white">
                  {config.usernameLabel || 'awaizazam'}
                </p>
                <p className="text-[11px] text-slate-400">{selectedSession}</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="relative">
              <label htmlFor={`gdm-preview-pw-${fullMode ? 'fs' : 'main'}`} className="sr-only">
                Preview password
              </label>
              <input
                id={`gdm-preview-pw-${fullMode ? 'fs' : 'main'}`}
                type={showPassword ? 'text' : 'password'}
                value={previewPassword}
                onChange={(e) => setPreviewPassword(e.target.value)}
                placeholder="Password"
                className="w-full pr-9 pl-3 py-1.5 text-sm bg-slate-950/80 border border-white/15 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide preview password' : 'Show preview password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-1.5 text-sm font-semibold text-white rounded-lg transition-opacity hover:opacity-95"
              style={{ backgroundColor: config.accentColor }}
            >
              Sign In
            </button>

            {signInFeedback && (
              <p className="text-[11px] text-slate-200 text-center leading-snug pt-0.5">
                {signInFeedback}
              </p>
            )}
          </div>
        </form>
      </div>

      <div className="relative z-20 px-4 pb-3 flex items-center justify-between text-xs text-slate-300">
        <span>3G Greeter Preview</span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setSessionMenuOpen((o) => !o)}
            aria-expanded={sessionMenuOpen}
            aria-label="Choose desktop session"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/15 text-slate-200 hover:bg-slate-800/90 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{selectedSession}</span>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {sessionMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 bottom-full mb-1.5 w-44 py-1 bg-slate-900 border border-white/15 rounded-lg shadow-xl"
            >
              {SESSIONS.map((session) => (
                <button
                  key={session}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSelectedSession(session);
                    setSessionMenuOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-xs transition-colors ${
                    selectedSession === session
                      ? 'text-white font-semibold bg-white/10'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {session}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Controls */}
        <section
          aria-label="GDM login screen customization controls"
          className="order-2 xl:order-1 xl:col-span-3 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200"
        >
          {/* Section 1: Backdrop & Blur */}
          <div className="p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center xl:flex-col xl:items-start gap-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                01. Backdrop &amp; Blur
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
                <label htmlFor="gdm-solid-color" className="text-xs text-slate-700 font-medium">
                  Backdrop Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="gdm-solid-color"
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
                  <label htmlFor="gdm-grad-start" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Start Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="gdm-grad-start"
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
                  <label htmlFor="gdm-grad-end" className="block text-[11px] font-medium text-slate-600 mb-1">
                    End Color
                  </label>
                  <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1">
                    <input
                      id="gdm-grad-end"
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
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="gdm-blur" className="font-medium text-slate-700">
                    Wallpaper Blur
                  </label>
                  <span className="font-mono text-xs tabular-nums text-slate-600">
                    {config.blurStrength}px
                  </span>
                </div>
                <input
                  id="gdm-blur"
                  type="range"
                  min={0}
                  max={24}
                  value={config.blurStrength}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, blurStrength: Number(e.target.value) }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="gdm-dim" className="font-medium text-slate-700">
                    Background Dimming
                  </label>
                  <span className="font-mono text-xs tabular-nums text-slate-600">
                    {config.backgroundDim}%
                  </span>
                </div>
                <input
                  id="gdm-dim"
                  type="range"
                  min={0}
                  max={70}
                  value={config.backgroundDim}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, backgroundDim: Number(e.target.value) }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Login Card & Top Bar */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              02. Card &amp; Shell Panel
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">Accent Color</span>
              <div className="flex items-center gap-1.5">
                {GDM_ACCENTS.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Set GDM accent to ${swatch.name}`}
                    onClick={() => onChange((prev) => ({ ...prev, accentColor: swatch.hex }))}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      config.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                        ? 'border-slate-900 scale-110 ring-2 ring-slate-900/15'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
                <label className="sr-only" htmlFor="gdm-custom-accent">
                  Custom GDM accent color
                </label>
                <input
                  id="gdm-custom-accent"
                  type="color"
                  value={config.accentColor}
                  onChange={(e) => onChange((prev) => ({ ...prev, accentColor: e.target.value }))}
                  className="w-6 h-6 rounded border border-slate-300 cursor-pointer bg-white p-0.5 ml-0.5"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="gdm-card-opacity" className="font-medium text-slate-700">
                  Login Card Opacity
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600">
                  {config.cardOpacity}%
                </span>
              </div>
              <input
                id="gdm-card-opacity"
                type="range"
                min={30}
                max={95}
                value={config.cardOpacity}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, cardOpacity: Number(e.target.value) }))
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="gdm-panel-opacity" className="font-medium text-slate-700">
                  Top Bar Opacity
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600">
                  {config.panelOpacity}%
                </span>
              </div>
              <input
                id="gdm-panel-opacity"
                type="range"
                min={0}
                max={90}
                value={config.panelOpacity}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, panelOpacity: Number(e.target.value) }))
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="block text-[11px] font-medium text-slate-600 mb-1">
                  Avatar
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['circle', 'rounded'] as GdmAvatarShape[]).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, avatarShape: shape }))}
                      className={`py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                        config.avatarShape === shape
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-slate-600 mb-1">
                  Clock
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['24h', '12h'] as GdmClockFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, clockFormat: fmt }))}
                      className={`py-1 text-xs font-medium rounded-md transition-colors ${
                        config.clockFormat === fmt
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Greeter & dconf */}
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              03. Greeter &amp; dconf
            </h2>

            <div>
              <label htmlFor="gdm-username" className="block text-[11px] font-medium text-slate-600 mb-1">
                Preview Username
              </label>
              <input
                id="gdm-username"
                type="text"
                value={config.usernameLabel}
                onChange={(e) => onChange((prev) => ({ ...prev, usernameLabel: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showDateInTopBar}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, showDateInTopBar: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Show Date in Top Bar</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.bannerEnabled}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, bannerEnabled: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Show Login Banner Message</span>
              </label>

              {config.bannerEnabled && (
                <div>
                  <label htmlFor="gdm-banner-text" className="sr-only">
                    Login banner message text
                  </label>
                  <input
                    id="gdm-banner-text"
                    type="text"
                    value={config.bannerText}
                    onChange={(e) => onChange((prev) => ({ ...prev, bannerText: e.target.value }))}
                    placeholder="Enter greeter banner text"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.disableUserList}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, disableUserList: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Disable User List (Privacy Mode)</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.tapToClick}
                  onChange={(e) => onChange((prev) => ({ ...prev, tapToClick: e.target.checked }))}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Touchpad Tap-to-Click</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.nightLightSchedule}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, nightLightSchedule: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Night Light on Greeter</span>
              </label>
            </div>
          </div>
        </section>

        {/* Center Column: Interactive GDM Preview */}
        <div className="order-1 xl:order-2 xl:col-span-5 space-y-4">
          {gdmIssues.length > 0 && (
            <div
              role="status"
              className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-900"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                {gdmIssues.map((issue) => (
                  <p key={issue.field + issue.message}>{issue.message}</p>
                ))}
              </div>
            </div>
          )}

          <section
            aria-label="Live GDM login screen preview"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>GDM Greeter Preview</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs text-slate-500">{selectedSession}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Open GDM preview in fullscreen"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fullscreen</span>
              </button>
            </div>

            {renderPreviewSurface(false)}
          </section>
        </div>

        {/* Right Column: Editable GDM CSS & dconf */}
        <div className="order-3 xl:order-3 xl:col-span-4">
          <ConfigEditorPane
            title="GDM Config Editor"
            tabs={[
              {
                id: 'gdm-css',
                label: 'gdm-override.css',
                value: overrides.gdmCss ?? generatedGdmCss,
                isEdited: overrides.gdmCss !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, gdmCss: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, gdmCss: undefined })),
              },
              {
                id: 'gdm-dconf',
                label: '/etc/dconf/db/gdm.d/01-3g-theme',
                value: overrides.gdmDconf ?? generatedGdmDconf,
                isEdited: overrides.gdmDconf !== undefined,
                onChange: (next) =>
                  onChangeOverrides((prev) => ({ ...prev, gdmDconf: next })),
                onReset: () =>
                  onChangeOverrides((prev) => ({ ...prev, gdmDconf: undefined })),
              },
            ]}
          />
        </div>
      </div>

      <FullscreenPreviewModal
        open={isFullscreen}
        title="GDM Login Screen Fullscreen Preview"
        onClose={() => setIsFullscreen(false)}
      >
        {renderPreviewSurface(true)}
      </FullscreenPreviewModal>
    </>
  );
}
