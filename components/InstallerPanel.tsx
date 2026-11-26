'use client';

import { useRef, useState } from 'react';
import { Archive, Download, FileJson, Terminal, Upload } from 'lucide-react';
import {
  generateDistroInstallScript,
  generateOneLineCommand,
} from '@/lib/generators';
import { DISTRO_SPECS } from '@/lib/presets';
import type {
  ConfigOverrides,
  DistroId,
  GdmConfig,
  GrubConfig,
  SplashConfig,
} from '@/lib/types';
import { CopyButton } from './CopyButton';

interface InstallerPanelProps {
  selectedDistro: DistroId;
  onSelectDistro: (distro: DistroId) => void;
  includeGrub: boolean;
  onToggleGrub: (val: boolean) => void;
  includeGdm: boolean;
  onToggleGdm: (val: boolean) => void;
  includeSplash: boolean;
  onToggleSplash: (val: boolean) => void;
  grubConfig: GrubConfig;
  gdmConfig: GdmConfig;
  splashConfig: SplashConfig;
  overrides: ConfigOverrides;
  onDownloadScript: () => void;
  onExportZip: () => void;
  exportingZip?: boolean;
  onImportConfig: (
    grub: Partial<GrubConfig>,
    gdm: Partial<GdmConfig>,
    splash?: Partial<SplashConfig>,
  ) => void;
}

const DISTRO_ORDER: DistroId[] = ['auto', 'debian', 'fedora', 'arch', 'opensuse'];

const CLI_FLAGS = [
  { flag: '--dry-run', purpose: 'Preview every command and file write without modifying your system' },
  { flag: '--uninstall', purpose: 'Restore the latest backup from /var/backups/3g and revert GRUB, GDM & Plymouth' },
  { flag: '--grub-only', purpose: 'Install and update only GRUB2 theme and /etc/default/grub settings' },
  { flag: '--gdm-only', purpose: 'Install and compile only GDM dconf rules and login styling' },
  { flag: '--splash-only', purpose: 'Install only the Plymouth boot splash and rebuild initramfs' },
  { flag: '--distro=NAME', purpose: 'Override OS auto-detection (debian, fedora, arch, opensuse)' },
];

export function InstallerPanel({
  selectedDistro,
  onSelectDistro,
  includeGrub,
  onToggleGrub,
  includeGdm,
  onToggleGdm,
  includeSplash,
  onToggleSplash,
  grubConfig,
  gdmConfig,
  splashConfig,
  overrides,
  onDownloadScript,
  onExportZip,
  exportingZip = false,
  onImportConfig,
}: InstallerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const spec = DISTRO_SPECS[selectedDistro] ?? DISTRO_SPECS.auto;
  const oneLiner = generateOneLineCommand(selectedDistro);
  const fullScript = generateDistroInstallScript(selectedDistro, grubConfig, gdmConfig, {
    includeGrub,
    includeGdm,
    includeSplash,
    splash: splashConfig,
    overrides,
  });

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        generator: '3G by AwaizAzam',
        repository: 'https://github.com/awaizazam0/3g',
        exportedAt: new Date().toISOString(),
        grub: grubConfig,
        gdm: gdmConfig,
        splash: splashConfig,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${grubConfig.themeName || '3g-profile'}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        grub?: Partial<GrubConfig>;
        gdm?: Partial<GdmConfig>;
        splash?: Partial<SplashConfig>;
      };
      if (!parsed || (!parsed.grub && !parsed.gdm && !parsed.splash)) {
        setImportStatus('Invalid 3G preset JSON: missing grub, gdm, or splash configuration.');
        return;
      }
      onImportConfig(parsed.grub ?? {}, parsed.gdm ?? {}, parsed.splash ?? {});
      setImportStatus(`Imported configuration from ${file.name}.`);
    } catch {
      setImportStatus('Could not parse JSON file. Please select a valid 3G profile.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const hasAtLeastTwo =
    [includeGrub, includeGdm, includeSplash].filter(Boolean).length > 1;

  return (
    <div className="space-y-6">
      {/* Distro Selection & Scope Bar */}
      <section
        aria-label="Target Linux distribution and modules"
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Distribution Installer &amp; Export Bundle
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Select your Linux family, inspect dependencies, and export a complete .zip bundle or standalone Bash installer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeGrub}
                onChange={(e) => {
                  if (!e.target.checked && !hasAtLeastTwo) return;
                  onToggleGrub(e.target.checked);
                }}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span className="font-medium">Include GRUB2</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeGdm}
                onChange={(e) => {
                  if (!e.target.checked && !hasAtLeastTwo) return;
                  onToggleGdm(e.target.checked);
                }}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span className="font-medium">Include GDM</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSplash}
                onChange={(e) => {
                  if (!e.target.checked && !hasAtLeastTwo) return;
                  onToggleSplash(e.target.checked);
                }}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span className="font-medium">Include Splash Screen</span>
            </label>
          </div>
        </div>

        {/* Distro Selector Tabs */}
        <div
          role="tablist"
          aria-label="Linux distribution family"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit"
        >
          {DISTRO_ORDER.map((id) => {
            const distro = DISTRO_SPECS[id];
            const active = selectedDistro === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDistro(id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {distro.name}
              </button>
            );
          })}
        </div>

        {/* Distro Spec Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1 border-t border-slate-100">
          <div className="pt-3">
            <span className="block text-xs font-medium text-slate-500">
              Supported Derivatives
            </span>
            <p className="mt-1 text-sm text-slate-900 leading-snug">{spec.derivatives}</p>
          </div>
          <div className="pt-3">
            <span className="block text-xs font-medium text-slate-500">
              Package Manager &amp; Dependencies
            </span>
            <p className="mt-1 text-xs font-mono text-slate-800 leading-relaxed">
              {spec.packages.join(' · ')}
            </p>
          </div>
          <div className="pt-3">
            <span className="block text-xs font-medium text-slate-500">
              Boot &amp; Initramfs Commands
            </span>
            <p className="mt-1 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 space-y-1">
              <span className="block">{spec.grubUpdateCmd}</span>
              <span className="block text-slate-600">{spec.initramfsCmd}</span>
            </p>
          </div>
          <div className="pt-3">
            <span className="block text-xs font-medium text-slate-500">
              GRUB, GDM &amp; Plymouth Paths
            </span>
            <p className="mt-1 text-xs font-mono text-slate-700 leading-relaxed break-all">
              {spec.grubThemeDir}
              <br />
              {spec.gdmDconfDir}
              <br />
              {spec.splashThemeDir}
            </p>
          </div>
        </div>

        {/* Distro Notes */}
        <div className="pt-3 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-500 mb-1.5">
            Distribution Notes ({spec.familyLabel})
          </span>
          <ul className="space-y-1 text-sm text-slate-700 list-disc pl-5">
            {spec.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* One-Line Quick Command + Profile Export/Import */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="Quick terminal install command"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Terminal className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Automated CLI One-Liner ({spec.name})</span>
            </div>
            <CopyButton text={oneLiner} label="Copy Command" />
          </div>
          <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs sm:text-sm overflow-x-auto">
            <code>{oneLiner}</code>
          </div>
          <p className="text-xs text-slate-500">
            Export the <span className="font-mono text-slate-700">.zip</span> bundle to get <span className="font-mono text-slate-700">3g-install.sh</span>, your edited configs, and wallpapers pre-packaged together.
          </p>
        </section>

        <section
          aria-label="Profile JSON import and export"
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Export Archive &amp; JSON Profile
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Download the complete .zip archive or share your preset as JSON.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportZip}
              disabled={exportingZip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Archive className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{exportingZip ? 'Packing...' : 'Export .zip'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Import 3G JSON profile"
            />
          </div>
          {importStatus && <p className="text-xs text-slate-700">{importStatus}</p>}
        </section>
      </div>

      {/* Full Generated Automated Script */}
      <section
        aria-label="Generated automated Bash installation script"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Generated Automated Installer Script (3g-install.sh)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes your live editor overrides, distro auto-detection, /var/backups/3g snapshots, SELinux relabeling, and --uninstall support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={fullScript} label="Copy Script" />
            <button
              type="button"
              onClick={onDownloadScript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .sh</span>
            </button>
            <button
              type="button"
              onClick={onExportZip}
              disabled={exportingZip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Archive className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{exportingZip ? 'Packing...' : 'Export .zip Bundle'}</span>
            </button>
          </div>
        </div>

        <pre
          data-testid="generated-install-script"
          className="p-5 text-xs font-mono leading-relaxed text-slate-100 bg-slate-950 overflow-x-auto max-h-[440px]"
        >
          <code>{fullScript}</code>
        </pre>

        {/* CLI Flags Table */}
        <div className="border-t border-slate-200 p-5">
          <h4 className="text-xs font-semibold text-slate-900 mb-3">
            Supported Script Flags
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4 font-medium">Flag</th>
                  <th className="py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CLI_FLAGS.map((row) => (
                  <tr key={row.flag} className="h-9">
                    <td className="py-2 pr-4 font-mono text-xs text-slate-900 whitespace-nowrap">
                      {row.flag}
                    </td>
                    <td className="py-2 text-xs text-slate-600">{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
