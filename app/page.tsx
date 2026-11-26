'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GdmStudio } from '@/components/GdmStudio';
import { GrubStudio } from '@/components/GrubStudio';
import { InstallerPanel } from '@/components/InstallerPanel';
import { SplashStudio } from '@/components/SplashStudio';
import { StudioHero } from '@/components/StudioHero';
import { TopNav } from '@/components/TopNav';
import { UserGuide } from '@/components/UserGuide';
import { generateDistroInstallScript, validateConfig } from '@/lib/generators';
import {
  DEFAULT_GDM_CONFIG,
  DEFAULT_GRUB_CONFIG,
  DEFAULT_SPLASH_CONFIG,
  STUDIO_PRESETS,
} from '@/lib/presets';
import type {
  ActiveTab,
  ConfigOverrides,
  DistroId,
  GdmConfig,
  GrubConfig,
  SplashConfig,
} from '@/lib/types';
import { create3gZipBlob, fetchSelectedWallpaperBytes } from '@/lib/zipExport';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('grub');
  const [activePresetId, setActivePresetId] = useState<string>('nordic-slate');
  const [grubConfig, setGrubConfig] = useState<GrubConfig>(DEFAULT_GRUB_CONFIG);
  const [gdmConfig, setGdmConfig] = useState<GdmConfig>(DEFAULT_GDM_CONFIG);
  const [splashConfig, setSplashConfig] = useState<SplashConfig>(DEFAULT_SPLASH_CONFIG);
  const [overrides, setOverrides] = useState<ConfigOverrides>({});
  const [selectedDistro, setSelectedDistro] = useState<DistroId>('auto');
  const [includeGrub, setIncludeGrub] = useState(true);
  const [includeGdm, setIncludeGdm] = useState(true);
  const [includeSplash, setIncludeSplash] = useState(true);
  const [exportingZip, setExportingZip] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const issues = validateConfig(grubConfig, gdmConfig, splashConfig);

  const handleApplyPreset = (presetId: string) => {
    const preset = STUDIO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setGrubConfig((prev) => ({ ...prev, ...preset.grub, presetId: preset.id }));
    setGdmConfig((prev) => ({ ...prev, ...preset.gdm, presetId: preset.id }));
    setSplashConfig((prev) => ({ ...prev, ...preset.splash, presetId: preset.id }));
    setOverrides({});
  };

  const handleResetDefaults = () => {
    setActivePresetId('nordic-slate');
    setGrubConfig(DEFAULT_GRUB_CONFIG);
    setGdmConfig(DEFAULT_GDM_CONFIG);
    setSplashConfig(DEFAULT_SPLASH_CONFIG);
    setOverrides({});
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleDownloadScript = () => {
    const scriptContent = generateDistroInstallScript(selectedDistro, grubConfig, gdmConfig, {
      includeGrub,
      includeGdm,
      includeSplash,
      splash: splashConfig,
      overrides,
    });
    const blob = new Blob([scriptContent], { type: 'text/x-shellscript' });
    triggerDownload(blob, '3g-install.sh');

    setDownloadNotice(
      `Downloaded 3g-install.sh (${selectedDistro === 'auto' ? 'Universal Auto-Detect' : selectedDistro}). Run with: sudo bash 3g-install.sh --dry-run`,
    );
    window.setTimeout(() => setDownloadNotice(null), 5000);
  };

  const handleExportZip = async () => {
    if (exportingZip) return;
    setExportingZip(true);
    try {
      const wallpaperBlobs = await fetchSelectedWallpaperBytes(
        grubConfig,
        gdmConfig,
        splashConfig,
      );
      const zipBlob = await create3gZipBlob({
        distro: selectedDistro,
        grub: grubConfig,
        gdm: gdmConfig,
        splash: splashConfig,
        includeGrub,
        includeGdm,
        includeSplash,
        overrides,
        wallpaperBlobs,
      });
      const archiveName = `${grubConfig.themeName || '3g-bundle'}.zip`;
      triggerDownload(zipBlob, archiveName);

      setDownloadNotice(
        `Exported ${archiveName} with 3g-install.sh, configs, and bundled wallpapers.`,
      );
      window.setTimeout(() => setDownloadNotice(null), 5000);
    } finally {
      setExportingZip(false);
    }
  };

  const handleImportConfig = (
    grub: Partial<GrubConfig>,
    gdm: Partial<GdmConfig>,
    splash: Partial<SplashConfig> = {},
  ) => {
    setActivePresetId('custom');
    setGrubConfig((prev) => ({ ...prev, ...grub }));
    setGdmConfig((prev) => ({ ...prev, ...gdm }));
    setSplashConfig((prev) => ({ ...prev, ...splash }));
    setOverrides({});
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportZip={handleExportZip}
        exportingZip={exportingZip}
      />

      <StudioHero
        activePresetId={activePresetId}
        onApplyPreset={handleApplyPreset}
        onResetDefaults={handleResetDefaults}
      />

      {downloadNotice && (
        <div
          role="status"
          className="bg-blue-50 border-b border-blue-200 px-4 py-2.5 text-center text-xs sm:text-sm text-blue-900"
        >
          {downloadNotice}
        </div>
      )}

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'grub' && (
              <GrubStudio
                config={grubConfig}
                onChange={(updater) => {
                  setActivePresetId('custom');
                  setGrubConfig(updater);
                }}
                overrides={overrides}
                onChangeOverrides={setOverrides}
                issues={issues}
              />
            )}

            {activeTab === 'gdm' && (
              <GdmStudio
                config={gdmConfig}
                onChange={(updater) => {
                  setActivePresetId('custom');
                  setGdmConfig(updater);
                }}
                overrides={overrides}
                onChangeOverrides={setOverrides}
                issues={issues}
              />
            )}

            {activeTab === 'splash' && (
              <SplashStudio
                config={splashConfig}
                onChange={(updater) => {
                  setActivePresetId('custom');
                  setSplashConfig(updater);
                }}
                overrides={overrides}
                onChangeOverrides={setOverrides}
              />
            )}

            {activeTab === 'installer' && (
              <InstallerPanel
                selectedDistro={selectedDistro}
                onSelectDistro={setSelectedDistro}
                includeGrub={includeGrub}
                onToggleGrub={setIncludeGrub}
                includeGdm={includeGdm}
                onToggleGdm={setIncludeGdm}
                includeSplash={includeSplash}
                onToggleSplash={setIncludeSplash}
                grubConfig={grubConfig}
                gdmConfig={gdmConfig}
                splashConfig={splashConfig}
                overrides={overrides}
                onDownloadScript={handleDownloadScript}
                onExportZip={handleExportZip}
                exportingZip={exportingZip}
                onImportConfig={handleImportConfig}
              />
            )}

            {activeTab === 'guide' && (
              <UserGuide onExportZip={handleExportZip} exportingZip={exportingZip} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>3G by AwaizAzam · Linux GRUB2, GDM &amp; Plymouth Splash Studio</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('splash')}
              className="hover:text-slate-900 transition-colors"
            >
              Splash Screen
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('installer')}
              className="hover:text-slate-900 transition-colors"
            >
              Automated Installer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="hover:text-slate-900 transition-colors"
            >
              Recovery Guide
            </button>
            <a
              href="https://github.com/awaizazam0/3g"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              GitHub.com/awaizazam0/3g
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
