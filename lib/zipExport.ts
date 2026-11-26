import JSZip from 'jszip';
import {
  generateDistroInstallScript,
  generateGdmCss,
  generateGdmDconf,
  generateGrubDefaultConfig,
  generateGrubThemeTxt,
  generatePlymouthManifest,
  generatePlymouthScript,
  getWallpaperById,
  sanitizeSlug,
} from './generators';
import type {
  ConfigOverrides,
  DistroId,
  GdmConfig,
  GrubConfig,
  SplashConfig,
} from './types';

export interface ZipExportParams {
  distro: DistroId;
  grub: GrubConfig;
  gdm: GdmConfig;
  splash: SplashConfig;
  includeGrub: boolean;
  includeGdm: boolean;
  includeSplash: boolean;
  overrides: ConfigOverrides;
  wallpaperBlobs?: Record<string, Uint8Array>;
}

export async function create3gZipBlob(params: ZipExportParams): Promise<Blob> {
  const zip = new JSZip();
  const {
    distro,
    grub,
    gdm,
    splash,
    includeGrub,
    includeGdm,
    includeSplash,
    overrides,
    wallpaperBlobs = {},
  } = params;

  const splashSlug = sanitizeSlug(splash.themeName, '3g-splash');
  const scriptContent = generateDistroInstallScript(distro, grub, gdm, {
    includeGrub,
    includeGdm,
    includeSplash,
    splash,
    overrides,
  });

  zip.file('3g-install.sh', scriptContent, { unixPermissions: '0755' });

  const readme = [
    '3G — Linux GRUB2, GDM & Plymouth Splash Customization Bundle',
    'Author: AwaizAzam (https://github.com/awaizazam0/3g)',
    '============================================================',
    '',
    'Contents:',
    '  - 3g-install.sh                Automated installer & uninstaller',
    '  - 3g-profile.json              Portable 3G preset profile',
    '  - grub/theme.txt               GRUB2 theme definition',
    '  - grub/99-3g.cfg               /etc/default/grub drop-in config',
    '  - gdm/gdm-override.css         GNOME Shell login CSS rules',
    '  - gdm/01-3g-theme              GDM dconf configuration',
    `  - splash/${splashSlug}.plymouth   Plymouth manifest`,
    `  - splash/${splashSlug}.script     Plymouth boot script`,
    '  - wallpapers/*.jpg             Bundled wallpaper assets',
    '',
    'Quick Install (Linux Terminal):',
    '  1. Extract this archive and open a terminal inside the folder.',
    '  2. Preview changes safely:   sudo bash 3g-install.sh --dry-run',
    '  3. Apply customization:      sudo bash 3g-install.sh',
    '  4. Revert anytime:           sudo bash 3g-install.sh --uninstall',
    '',
  ].join('\n');

  zip.file('README.txt', readme);
  zip.file(
    '3g-profile.json',
    JSON.stringify(
      {
        generator: '3G by AwaizAzam',
        repository: 'https://github.com/awaizazam0/3g',
        exportedAt: new Date().toISOString(),
        grub,
        gdm,
        splash,
      },
      null,
      2,
    ),
  );

  zip.file('grub/theme.txt', overrides.grubThemeTxt ?? generateGrubThemeTxt(grub));
  zip.file('grub/99-3g.cfg', overrides.grubDefaultCfg ?? generateGrubDefaultConfig(grub));
  zip.file('gdm/gdm-override.css', overrides.gdmCss ?? generateGdmCss(gdm));
  zip.file('gdm/01-3g-theme', overrides.gdmDconf ?? generateGdmDconf(gdm));
  zip.file(
    `splash/${splashSlug}.plymouth`,
    overrides.splashPlymouth ?? generatePlymouthManifest(splash),
  );
  zip.file(
    `splash/${splashSlug}.script`,
    overrides.splashScript ?? generatePlymouthScript(splash),
  );

  for (const [id, bytes] of Object.entries(wallpaperBlobs)) {
    zip.file(`wallpapers/${id}.jpg`, bytes);
  }

  return zip.generateAsync({ type: 'blob' });
}

export async function fetchSelectedWallpaperBytes(
  grub: GrubConfig,
  gdm: GdmConfig,
  splash: SplashConfig,
): Promise<Record<string, Uint8Array>> {
  const uniqueIds = Array.from(
    new Set([
      ...(grub.backgroundMode === 'wallpaper' ? [grub.wallpaperId] : []),
      ...(gdm.backgroundMode === 'wallpaper' ? [gdm.wallpaperId] : []),
      ...(splash.backgroundMode === 'wallpaper' ? [splash.wallpaperId] : []),
    ]),
  );

  const result: Record<string, Uint8Array> = {};
  await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        const wp = getWallpaperById(id);
        const res = await fetch(wp.src);
        if (res.ok) {
          const buf = await res.arrayBuffer();
          result[wp.id] = new Uint8Array(buf);
        }
      } catch {
        // Skip unreachable wallpaper in test/offline contexts
      }
    }),
  );

  return result;
}
