import { useTranslation } from 'react-i18next';

import type { TranslationKey } from './index';

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

export function useT(): Translate {
  const { t } = useTranslation();
  const translate = t as unknown as (key: string, params?: Record<string, unknown>) => string;
  return (key, params) => translate(key, params);
}
