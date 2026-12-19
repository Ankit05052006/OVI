import { useColorScheme } from 'react-native';

import type { Language } from '@/i18n/languages';
import { useSettings } from '@/state/settings';
import { layout, palettes, type FontWeightToken, type Palette } from './tokens';

export type AppTheme = {
  colors: Palette;
  isDark: boolean;
  language: Language;
  easyMode: boolean;
  minTap: number;
  fontFor: (weight: FontWeightToken) => string;
};

const FONT_MAPS: Record<Language, Record<FontWeightToken, string>> = {
  en: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  bn: {
    regular: 'NotoSansBengali_400Regular',
    medium: 'NotoSansBengali_400Regular',
    semibold: 'NotoSansBengali_600SemiBold',
    bold: 'NotoSansBengali_700Bold',
  },
  hi: {
    regular: 'NotoSansDevanagari_400Regular',
    medium: 'NotoSansDevanagari_400Regular',
    semibold: 'NotoSansDevanagari_600SemiBold',
    bold: 'NotoSansDevanagari_700Bold',
  },
};

export function useTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const { settings } = useSettings();
  const isDark = systemScheme === 'dark';
  const language = settings.language;
  return {
    colors: palettes[isDark ? 'dark' : 'light'],
    isDark,
    language,
    easyMode: settings.easyMode || settings.lowLiteracy,
    minTap: settings.easyMode || settings.lowLiteracy ? layout.easyMinTap : layout.minTap,
    fontFor: (weight) => FONT_MAPS[language][weight],
  };
}
