import type { Language } from './languages';

// String metadata for translation review. Every machine-translated string is
// marked needsReview until a native speaker checks it and it is listed here.
export type StringMeta = {
  language: Language;
  needsReview: boolean;
};

export const REVIEWED_STRING_KEYS: ReadonlySet<string> = new Set<string>();

export function getStringMeta(language: Language, key: string): StringMeta {
  if (language === 'en') return { language, needsReview: false };
  return { language, needsReview: !REVIEWED_STRING_KEYS.has(key) };
}

export function isMachineTranslated(language: Language): boolean {
  return language !== 'en';
}

// Content safety label for recipes, lessons, health cards and other content.
export type ReviewInfo = {
  needs_review?: boolean;
  reviewed_by?: string | null;
  reviewed_on?: string | null;
};

export function isCommunityDraft(info: ReviewInfo): boolean {
  if (info.needs_review === true) return true;
  if (!info.reviewed_by) return true;
  return info.reviewed_by === 'community-draft';
}
