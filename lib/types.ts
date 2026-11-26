export type ActiveTab = 'grub' | 'gdm' | 'splash' | 'installer' | 'guide';

export type DistroId = 'auto' | 'debian' | 'fedora' | 'arch' | 'opensuse';

export type BackgroundMode = 'wallpaper' | 'solid' | 'gradient';

export type GrubResolution = 'auto' | '1920x1080' | '2560x1440' | '1280x720';

export type GrubAlign = 'left' | 'center';

export type GdmClockFormat = '24h' | '12h';

export type GdmAvatarShape = 'circle' | 'rounded';

export type SplashStyle = 'spinner' | 'progress-bar' | 'pulse-ring' | 'boot-logs';

export interface WallpaperAsset {
  id: string;
  name: string;
  src: string;
  palette: string;
  authorNote: string;
}

export interface GrubConfig {
  themeName: string;
  presetId: string;
  backgroundMode: BackgroundMode;
  wallpaperId: string;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  accentColor: string;
  textColor: string;
  mutedTextColor: string;
  panelOpacity: number; // 0 - 95
  fontSize: number; // 14 - 24
  menuAlign: GrubAlign;
  timeoutSeconds: number; // 0 - 30
  defaultEntryIndex: number; // 0 - 3
  resolution: GrubResolution;
  enableOsProber: boolean;
  quietSplash: boolean;
  showHeaderTitle: boolean;
  headerTitle: string;
  showProgressBar: boolean;
  showDistroIcons: boolean;
  bootChime: boolean;
}

export interface GdmConfig {
  presetId: string;
  backgroundMode: BackgroundMode;
  wallpaperId: string;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  blurStrength: number; // 0 - 24 px
  backgroundDim: number; // 0 - 70 %
  accentColor: string;
  cardOpacity: number; // 30 - 95 %
  cardBlur: boolean;
  panelOpacity: number; // 0 - 90 %
  clockFormat: GdmClockFormat;
  showDateInTopBar: boolean;
  avatarShape: GdmAvatarShape;
  usernameLabel: string;
  bannerEnabled: boolean;
  bannerText: string;
  disableUserList: boolean;
  tapToClick: boolean;
  nightLightSchedule: boolean;
}

export interface SplashConfig {
  themeName: string;
  presetId: string;
  style: SplashStyle;
  backgroundMode: BackgroundMode;
  wallpaperId: string;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  backgroundDim: number; // 0 - 85 %
  accentColor: string;
  textColor: string;
  titleText: string;
  subtitleText: string;
  showPercentage: boolean;
  showLuksPrompt: boolean;
  animationSpeed: 'slow' | 'normal' | 'fast';
}

export interface ConfigOverrides {
  grubThemeTxt?: string;
  grubDefaultCfg?: string;
  gdmCss?: string;
  gdmDconf?: string;
  splashPlymouth?: string;
  splashScript?: string;
}

export interface StudioPreset {
  id: string;
  name: string;
  summary: string;
  grub: Partial<GrubConfig>;
  gdm: Partial<GdmConfig>;
  splash: Partial<SplashConfig>;
}

export interface DistroSpec {
  id: DistroId;
  name: string;
  familyLabel: string;
  derivatives: string;
  packageManager: string;
  installCmd: string;
  packages: string[];
  grubUpdateCmd: string;
  initramfsCmd: string;
  grubDefaultPath: string;
  grubThemeDir: string;
  gdmResourcePath: string;
  gdmDconfDir: string;
  splashThemeDir: string;
  notes: string[];
}

export interface ValidationIssue {
  field: string;
  severity: 'error' | 'warning';
  message: string;
}
