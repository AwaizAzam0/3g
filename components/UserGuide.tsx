'use client';

import { useState } from 'react';
import { Archive, BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import { CopyButton } from './CopyButton';

interface UserGuideProps {
  onExportZip: () => void;
  exportingZip?: boolean;
}

const DISTRO_GUIDES = [
  {
    id: 'debian',
    title: 'Debian, Ubuntu, Linux Mint & Pop!_OS',
    commands: `unzip 3g-customization-bundle.zip -d 3g-bundle\ncd 3g-bundle\nsudo bash 3g-install.sh --dry-run\nsudo bash 3g-install.sh --distro=debian`,
    details: [
      'Installs grub2-common, os-prober, dconf-cli, plymouth, libglib2.0-dev-bin, and imagemagick via apt-get.',
      'Writes your custom GRUB theme into /boot/grub/themes/ and adds a clean drop-in file at /etc/default/grub.d/99-3g.cfg.',
      'Runs update-grub, compiles GDM dconf rules, and rebuilds initramfs for your Plymouth splash screen.',
    ],
  },
  {
    id: 'fedora',
    title: 'Fedora Workstation, Nobara & RHEL-based',
    commands: `unzip 3g-customization-bundle.zip -d 3g-bundle\ncd 3g-bundle\nsudo bash 3g-install.sh --dry-run\nsudo bash 3g-install.sh --distro=fedora`,
    details: [
      'Installs grub2-tools, os-prober, dconf, plymouth, glib2-devel, and ImageMagick via dnf.',
      'Targets Fedora’s unified /boot/grub2/grub.cfg location and runs grub2-mkconfig -o /boot/grub2/grub.cfg.',
      'Automatically executes restorecon -Rv on /boot/grub2, /usr/share/plymouth, and /etc/dconf/db/gdm.d for SELinux compatibility.',
    ],
  },
  {
    id: 'arch',
    title: 'Arch Linux, EndeavourOS, Manjaro & CachyOS',
    commands: `unzip 3g-customization-bundle.zip -d 3g-bundle\ncd 3g-bundle\nsudo bash 3g-install.sh --dry-run\nsudo bash 3g-install.sh --distro=arch`,
    details: [
      'Installs grub, os-prober, dconf, plymouth, glib2, and imagemagick via pacman -S --needed.',
      'Places GRUB themes in /boot/grub/themes/ and updates the bootloader via grub-mkconfig -o /boot/grub/grub.cfg.',
      'For Plymouth splash on Arch, verify plymouth is listed in /etc/mkinitcpio.conf HOOKS before running mkinitcpio -P.',
    ],
  },
  {
    id: 'opensuse',
    title: 'openSUSE Tumbleweed & Leap',
    commands: `unzip 3g-customization-bundle.zip -d 3g-bundle\ncd 3g-bundle\nsudo bash 3g-install.sh --dry-run\nsudo bash 3g-install.sh --distro=opensuse`,
    details: [
      'Installs grub2, dconf, plymouth, glib2-tools, and ImageMagick via zypper.',
      'Preserves openSUSE Btrfs snapshot entries when running grub2-mkconfig -o /boot/grub2/grub.cfg.',
    ],
  },
];

export function UserGuide({ onExportZip, exportingZip = false }: UserGuideProps) {
  const [selectedGuide, setSelectedGuide] = useState('debian');
  const activeGuide = DISTRO_GUIDES.find((g) => g.id === selectedGuide) ?? DISTRO_GUIDES[0];

  const restoreCommands = `sudo bash 3g-install.sh --uninstall`;

  return (
    <div className="space-y-6">
      {/* Intro & Safety Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              3G User Guide &amp; Safe Installation Walkthrough
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Follow these steps to customize GRUB2, GDM, and Plymouth boot splash safely on your Linux desktop without risking boot failures.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportZip}
            disabled={exportingZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 w-fit"
          >
            <Archive className="w-4 h-4" aria-hidden="true" />
            <span>{exportingZip ? 'Packing .zip...' : 'Export .zip Bundle'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              01. Customize &amp; Fine-Tune
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Adjust visual controls, test fullscreen previews, and optionally edit raw <span className="font-mono text-xs text-slate-800">theme.txt</span>, <span className="font-mono text-xs text-slate-800">99-3g.cfg</span>, or Plymouth scripts directly in the right-hand editor.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              02. Export .zip &amp; Dry-Run
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Export the <span className="font-mono text-xs text-slate-800">.zip</span> archive containing <span className="font-mono text-xs text-slate-800">3g-install.sh</span>, configs, and wallpapers, then run <span className="font-mono text-xs text-slate-800">--dry-run</span> first.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Apply &amp; Auto-Backup
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              3G snapshots your existing <span className="font-mono text-xs text-slate-800">/etc/default/grub</span> and GDM resources into <span className="font-mono text-xs text-slate-800">/var/backups/3g/</span> before making changes.
            </p>
          </div>
        </div>
      </section>

      {/* Distro-by-Distro Instructions */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">
              Step-by-Step Guide by Distribution
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {DISTRO_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => setSelectedGuide(guide.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                  selectedGuide === guide.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {guide.id === 'opensuse' ? 'openSUSE' : guide.id}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">{activeGuide.title}</h4>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
              {activeGuide.details.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                Terminal Commands
              </span>
              <CopyButton text={activeGuide.commands} label="Copy Commands" />
            </div>
            <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto">
              <code>{activeGuide.commands}</code>
            </pre>
            <p className="text-xs text-slate-500">
              Because wallpapers are bundled inside <span className="font-mono text-slate-700">wallpapers/</span> inside the .zip archive, <span className="font-mono text-slate-700">3g-install.sh</span> picks them up automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Recovery & Author Credits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <h3 className="text-base font-semibold">
              Instant Revert &amp; TTY Recovery
            </h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            If GDM or Plymouth ever fails to display cleanly or you want your stock bootloader back, switch to a Linux TTY console using <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">Ctrl + Alt + F3</span>, sign in, and run:
          </p>
          <div className="flex items-center justify-between gap-3 p-3 bg-slate-950 text-slate-100 rounded-lg font-mono text-xs">
            <code>{restoreCommands}</code>
            <CopyButton text={restoreCommands} label="Copy" />
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            This restores your original <span className="font-mono text-slate-700">/etc/default/grub</span> and <span className="font-mono text-slate-700">gnome-shell-theme.gresource</span> from <span className="font-mono text-slate-700">/var/backups/3g/</span>, runs <span className="font-mono text-slate-700">dconf update</span>, and rebuilds GRUB and initramfs.
          </p>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-slate-900">
              About 3G
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Created by <span className="font-semibold text-slate-900">AwaizAzam</span> to make Linux bootloader, splash screen, and display manager customization approachable across Debian, Fedora, Arch, and openSUSE distributions.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500 font-mono">
              github.com/awaizazam0/3g
            </span>
            <a
              href="https://github.com/awaizazam0/3g"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Repository</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
