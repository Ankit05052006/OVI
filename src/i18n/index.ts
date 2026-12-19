import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LANGUAGE, LANGUAGES, isLanguage, type Language } from './languages';
import bn from './locales/bn.json';
import en from './locales/en.json';
import hi from './locales/hi.json';

export { LANGUAGES, DEFAULT_LANGUAGE, isLanguage, type Language };
export type TranslationKey = keyof typeof en;

export const resources = {
  en: { translation: en },
  bn: { translation: bn },
  hi: { translation: hi },
} as const;

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: 'en',
    supportedLngs: ['en', 'bn', 'hi'],
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false, prefix: '{', suffix: '}' },
    react: { useSuspense: false },
  });
}

export default i18n;
