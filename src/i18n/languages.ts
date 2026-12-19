export type Language = 'en' | 'bn' | 'hi';

export type LanguageOption = {
  code: Language;
  nativeName: string;
  englishName: string;
};

export const LANGUAGES: ReadonlyArray<LanguageOption> = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
];

export const DEFAULT_LANGUAGE: Language = 'en';

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'bn' || value === 'hi';
}
