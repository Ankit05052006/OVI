import { describe, expect, it } from 'vitest';

import bn from '../src/i18n/locales/bn.json';
import en from '../src/i18n/locales/en.json';
import hi from '../src/i18n/locales/hi.json';

const enKeys = Object.keys(en).sort();
const placeholders = (text: string) => (text.match(/\{[a-z]+\}/g) ?? []).sort();

describe('i18next resources', () => {
  it('has the same keys in English, Bengali and Hindi', () => {
    expect(Object.keys(bn).sort()).toEqual(enKeys);
    expect(Object.keys(hi).sort()).toEqual(enKeys);
  });

  it('has no empty strings', () => {
    for (const dict of [en, bn, hi]) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim().length, key).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the same {placeholders} in every language', () => {
    for (const key of enKeys as (keyof typeof en)[]) {
      expect(placeholders(bn[key]), `bn ${key}`).toEqual(placeholders(en[key]));
      expect(placeholders(hi[key]), `hi ${key}`).toEqual(placeholders(en[key]));
    }
  });
});
