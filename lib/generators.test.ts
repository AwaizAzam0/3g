import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { DEFAULT_GDM_CONFIG, DEFAULT_GRUB_CONFIG, DEFAULT_SPLASH_CONFIG } from './presets';
import {
  generateDistroInstallScript,
  generateGdmCss,
  generateGdmDconf,
  generateGrubDefaultConfig,
  generateGrubThemeTxt,
  generateOneLineCommand,
  generatePlymouthManifest,
  generatePlymouthScript,
  sanitizeSlug,
  validateConfig,
} from './generators';
import { create3gZipBlob } from './zipExport';

test('sanitizeSlug normalizes theme names safely', () => {
  assert.equal(sanitizeSlug('Nordic Slate 2026!'), 'nordic-slate-2026');
  assert.equal(sanitizeSlug('   '), '3g-theme');
});

test('generateGrubDefaultConfig outputs valid GRUB2 directives', () => {
  const output = generateGrubDefaultConfig(
    {
      ...DEFAULT_GRUB_CONFIG,
      timeoutSeconds: 8,
      defaultEntryIndex: 1,
      enableOsProber: true,
      quietSplash: false,
      bootChime: true,
    },
    '/boot/grub/themes/custom-3g',
  );

  assert.match(output, /GRUB_DEFAULT=1/);
  assert.match(output, /GRUB_TIMEOUT=8/);
  assert.match(output, /GRUB_CMDLINE_LINUX_DEFAULT="loglevel=3"/);
  assert.match(output, /GRUB_DISABLE_OS_PROBER=false/);
  assert.match(output, /GRUB_THEME="\/boot\/grub\/themes\/custom-3g\/theme\.txt"/);
  assert.match(output, /GRUB_INIT_TUNE="480 440 1"/);
});

test('generateGrubThemeTxt strips unsafe quotes and respects alignment', () => {
  const output = generateGrubThemeTxt({
    ...DEFAULT_GRUB_CONFIG,
    headerTitle: 'Boot "Safe" $Menu',
    menuAlign: 'left',
    accentColor: '#10B981',
  });

  assert.match(output, /text = "Boot Safe Menu"/);
  assert.match(output, /left = 8%/);
  assert.match(output, /fg_color = "#10B981"/);
});

test('generateGdmCss and generateGdmDconf reflect accent and clock settings', () => {
  const css = generateGdmCss({
    ...DEFAULT_GDM_CONFIG,
    accentColor: '#E11D48',
    avatarShape: 'rounded',
    backgroundMode: 'solid',
    solidColor: '#18181B',
  });
  const dconf = generateGdmDconf({
    ...DEFAULT_GDM_CONFIG,
    clockFormat: '12h',
    bannerEnabled: true,
    bannerText: "Awaiz's Workstation",
  });

  assert.match(css, /background-color: #18181B;/);
  assert.match(css, /border-radius: 14px;/);
  assert.match(css, /background-color: #E11D48;/);
  assert.match(dconf, /clock-format='12h'/);
  assert.match(dconf, /banner-message-enable=true/);
  assert.match(dconf, /banner-message-text='Awaizs Workstation'/);
});

test('generatePlymouthManifest and generatePlymouthScript produce valid splash files', () => {
  const manifest = generatePlymouthManifest(DEFAULT_SPLASH_CONFIG);
  const script = generatePlymouthScript({
    ...DEFAULT_SPLASH_CONFIG,
    titleText: 'Fedora 42',
    showPercentage: true,
  });

  assert.match(manifest, /\[Plymouth Theme\]/);
  assert.match(manifest, /ModuleName=script/);
  assert.match(manifest, /3g-splash\.script/);
  assert.match(script, /Image\.Text\("Fedora 42"/);
  assert.match(script, /Plymouth\.SetBootProgressFunction/);
});

test('generateDistroInstallScript embeds custom overrides and splash support', () => {
  const fedoraScript = generateDistroInstallScript('fedora', DEFAULT_GRUB_CONFIG, DEFAULT_GDM_CONFIG, {
    includeGrub: true,
    includeGdm: true,
    includeSplash: true,
    splash: DEFAULT_SPLASH_CONFIG,
    overrides: {
      grubThemeTxt: '# custom edited theme.txt\ntitle-text: "Edited"\n',
    },
  });
  assert.match(fedoraScript, /dnf install -y grub2-tools/);
  assert.match(fedoraScript, /APPLY_SPLASH=true/);
  assert.match(fedoraScript, /--splash-only/);
  assert.match(fedoraScript, /# custom edited theme\.txt/);
  assert.match(fedoraScript, /dracut --regenerate-all --force/);
});

test('create3gZipBlob packages installer, configs, splash, and wallpapers into a valid zip', async () => {
  const blob = await create3gZipBlob({
    distro: 'arch',
    grub: DEFAULT_GRUB_CONFIG,
    gdm: DEFAULT_GDM_CONFIG,
    splash: DEFAULT_SPLASH_CONFIG,
    includeGrub: true,
    includeGdm: true,
    includeSplash: true,
    overrides: {
      grubThemeTxt: '# manual theme edit\n',
    },
    wallpaperBlobs: {
      'alpine-night': new Uint8Array([1, 2, 3, 4]),
    },
  });

  const buf = await blob.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);
  assert.ok(zip.file('3g-install.sh'));
  assert.ok(zip.file('README.txt'));
  assert.ok(zip.file('3g-profile.json'));
  assert.ok(zip.file('grub/theme.txt'));
  assert.ok(zip.file('grub/99-3g.cfg'));
  assert.ok(zip.file('gdm/gdm-override.css'));
  assert.ok(zip.file('gdm/01-3g-theme'));
  assert.ok(zip.file('splash/3g-splash.plymouth'));
  assert.ok(zip.file('splash/3g-splash.script'));
  assert.ok(zip.file('wallpapers/alpine-night.jpg'));

  const themeContent = await zip.file('grub/theme.txt')?.async('string');
  assert.equal(themeContent, '# manual theme edit\n');
});

test('generateOneLineCommand appends distro flag only when non-auto', () => {
  assert.equal(
    generateOneLineCommand('auto'),
    'curl -fsSL https://raw.githubusercontent.com/awaizazam0/3g/main/install.sh | sudo bash -s --',
  );
  assert.equal(
    generateOneLineCommand('arch'),
    'curl -fsSL https://raw.githubusercontent.com/awaizazam0/3g/main/install.sh | sudo bash -s -- --distro=arch',
  );
});

test('validateConfig catches invalid timeout and empty banner warnings', () => {
  const issues = validateConfig(
    { ...DEFAULT_GRUB_CONFIG, timeoutSeconds: 0 },
    { ...DEFAULT_GDM_CONFIG, bannerEnabled: true, bannerText: '   ' },
    DEFAULT_SPLASH_CONFIG,
  );
  assert.equal(issues.length, 2);
});
