export type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  onPrimarySoft: string;
  accent: string;
  accentSoft: string;
  onAccentSoft: string;
  danger: string;
  dangerSoft: string;
};

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    bg: '#FBF5EE',
    surface: '#FFFFFF',
    surfaceAlt: '#F5EADE',
    text: '#2B1626',
    textMuted: '#6A5464',
    border: '#E8D8CC',
    primary: '#8C2F55',
    onPrimary: '#FFFFFF',
    primarySoft: '#F6DEE6',
    onPrimarySoft: '#5A1B36',
    accent: '#1E7A70',
    accentSoft: '#D8EFEA',
    onAccentSoft: '#0F4A44',
    danger: '#A6251D',
    dangerSoft: '#FBE3E0',
  },
  dark: {
    bg: '#1A1118',
    surface: '#251A23',
    surfaceAlt: '#31222E',
    text: '#FBEFF2',
    textMuted: '#CBB3C1',
    border: '#41303C',
    primary: '#F4A9C2',
    onPrimary: '#3A1024',
    primarySoft: '#4A2438',
    onPrimarySoft: '#FBD9E5',
    accent: '#7FD6C9',
    accentSoft: '#1E403C',
    onAccentSoft: '#C9F2EA',
    danger: '#F2A7A0',
    dangerSoft: '#43201E',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  pill: 999,
} as const;

export type FontWeightToken = 'regular' | 'medium' | 'semibold' | 'bold';

export type TypeVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'smallStrong'
  | 'button';

export const typeScale: Record<TypeVariant, { size: number; line: number; weight: FontWeightToken }> = {
  display: { size: 34, line: 40, weight: 'bold' },
  title: { size: 26, line: 34, weight: 'bold' },
  heading: { size: 21, line: 28, weight: 'semibold' },
  body: { size: 18, line: 27, weight: 'regular' },
  bodyStrong: { size: 18, line: 27, weight: 'semibold' },
  small: { size: 16, line: 24, weight: 'regular' },
  smallStrong: { size: 16, line: 24, weight: 'semibold' },
  button: { size: 18, line: 24, weight: 'semibold' },
};

export const EASY_SCALE = 1.18;

export function scaledSize(size: number, easyMode: boolean): number {
  return easyMode ? Math.round(size * EASY_SCALE) : size;
}

export const layout = {
  maxWidth: 720,
  railWidth: 252,
  railBreakpoint: 920,
  minTap: 48,
  easyMinTap: 56,
  screenPad: 20,
} as const;
