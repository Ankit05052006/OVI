import { describe, expect, it } from 'vitest';

import {
  cacheKeyFor,
  loadContentPack,
  parseManifest,
  sha256Hex,
  type ContentPackEntry,
  type PackCache,
} from '../src/features/content/pack';
import { validateRecipe, validateRecipePack } from '../src/features/content/recipe-schema';
import { enabledFlags, isFeatureEnabled } from '../src/features/flags';
import { getStringMeta } from '../src/i18n/meta';

function memoryCache(): PackCache & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async getItem(key) {
      return map.get(key) ?? null;
    },
    async setItem(key, value) {
      map.set(key, value);
    },
  };
}

const text = JSON.stringify({ hello: 'world' });
const entry: ContentPackEntry = {
  id: 'sample',
  kind: 'recipes',
  version: 1,
  language: 'multi',
  region: 'west-bengal',
  file: 'content/sample.json',
  sha256: sha256Hex(text),
};

describe('feature flags', () => {
  it('enables only the stable core by default', () => {
    for (const flag of ['sharedProfiles', 'learnCards', 'warningSigns', 'cloudSync', 'encryptedBackup', 'reminders', 'doctorReport', 'games', 'recipeKitchen', 'wellnessGarden', 'dailyLoop'] as const) {
      expect(isFeatureEnabled(flag), flag).toBe(true);
      expect(enabledFlags()).toContain(flag);
    }
  });

  it('keeps unfinished, unreviewed and voice modules off in production', () => {
    for (const flag of ['office', 'community', 'lifeTrackers', 'moreTools', 'disguiseMode', 'audioLessons'] as const) {
      expect(isFeatureEnabled(flag), flag).toBe(false);
      expect(enabledFlags()).not.toContain(flag);
    }
  });

  it('allows an override for a flag', () => {
    expect(isFeatureEnabled('office', { office: true })).toBe(true);
    expect(isFeatureEnabled('learnCards', { learnCards: false })).toBe(false);
  });

  it('enables every module for a preview build only', () => {
    process.env.EXPO_PUBLIC_PREVIEW_FEATURES = '1';
    try {
      expect(isFeatureEnabled('recipeKitchen')).toBe(true);
      expect(isFeatureEnabled('office')).toBe(true);
      expect(isFeatureEnabled('audioLessons')).toBe(true);
      expect(isFeatureEnabled('office', { office: false })).toBe(false);
    } finally {
      delete process.env.EXPO_PUBLIC_PREVIEW_FEATURES;
    }
    expect(isFeatureEnabled('office')).toBe(false);
  });
});

describe('content pack loader', () => {
  it('checks the manifest shape', () => {
    expect(parseManifest({ schema: 'nope', packs: [] })).toBeNull();
    expect(
      parseManifest({
        schema: 'ovisphere.content-manifest.v1',
        packs: [entry],
      })?.packs,
    ).toHaveLength(1);
    expect(
      parseManifest({ schema: 'ovisphere.content-manifest.v1', packs: [{ ...entry, sha256: 'abc' }] }),
    ).toBeNull();
  });

  it('rejects a pack whose hash does not match', async () => {
    const result = await loadContentPack(entry, '{"tampered":true}', memoryCache());
    expect(result).toEqual({ ok: false, error: 'HASH_MISMATCH' });
  });

  it('verifies, uses and caches a bundled pack', async () => {
    const cache = memoryCache();
    const first = await loadContentPack<{ hello: string }>(entry, text, cache);
    expect(first).toEqual({ ok: true, data: { hello: 'world' }, source: 'bundled' });
    expect(cache.map.has(cacheKeyFor(entry))).toBe(true);

    const second = await loadContentPack<{ hello: string }>(entry, null, cache);
    expect(second).toEqual({ ok: true, data: { hello: 'world' }, source: 'cache' });
  });

  it('ignores a corrupted cache entry', async () => {
    const cache = memoryCache();
    cache.map.set(cacheKeyFor(entry), JSON.stringify({ sha256: entry.sha256, text: '{"bad":1}' }));
    const result = await loadContentPack<{ hello: string }>(entry, text, cache);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.source).toBe('bundled');
  });

  it('reports missing bundled text', async () => {
    expect(await loadContentPack(entry, null)).toEqual({ ok: false, error: 'MISSING_CONTENT' });
  });
});

const validRecipe = {
  id: 'shukto',
  title: { en: 'Shukto', bn: 'শুক্তো', hi: 'शुक्तो' },
  cuisine: 'bengali',
  region: 'west-bengal',
  course: 'main',
  diet_tags: ['veg'],
  allergens: ['milk'],
  time_minutes: 35,
  budget_level: 1,
  serves: 4,
  ingredients: [{ name_key: 'bitter-gourd', qty: 1, unit: 'pcs' }],
  steps: [{ text: { en: 'Cook gently.', bn: 'আস্তে রান্না করুন।', hi: 'धीरे पकाएँ।' }, timer_seconds: 300 }],
  nutrition_tags: [
    {
      tag: 'fibre',
      why: { en: 'Vegetables add fibre.', bn: 'সবজিতে ফাইবার থাকে।', hi: 'सब्ज़ियों में फ़ाइबर होता है।' },
      reviewed_by: null,
      reviewed_on: null,
    },
  ],
  life_stage_fit: ['woman', 'homemaker'],
  cycle_phase_fit: ['any'],
  safety_flags: [{ flag: 'contains-milk', reviewed_by: null, reviewed_on: null }],
  season: ['winter'],
  festival: [],
  reviewed_by: null,
  reviewed_on: null,
  needs_review: true,
};

describe('recipe schema', () => {
  it('accepts a complete recipe', () => {
    expect(validateRecipe(validRecipe)).toEqual([]);
  });

  it('rejects missing translations and unknown tags', () => {
    const errors = validateRecipe({
      ...validRecipe,
      title: { en: 'Shukto', bn: '', hi: 'शुक्तो' },
      diet_tags: ['meat-lover'],
      nutrition_tags: [{ tag: 'sugar', why: {}, reviewed_by: null }],
      safety_flags: [{ flag: '' }],
    });
    expect(errors.some((e) => e.includes('title.bn'))).toBe(true);
    expect(errors.some((e) => e.includes('diet_tags'))).toBe(true);
    expect(errors.some((e) => e.includes('nutrition_tags[0].tag'))).toBe(true);
    expect(errors.some((e) => e.includes('reviewed_on'))).toBe(true);
  });

  it('rejects duplicate ids in a pack', () => {
    const errors = validateRecipePack({
      schema: 'ovisphere.recipe-pack.v1',
      pack_id: 'test',
      version: 1,
      region: 'west-bengal',
      cuisine: 'bengali',
      generated_on: '2026-12-19',
      needs_review: true,
      recipes: [validRecipe, validRecipe],
    });
    expect(errors).toContain('recipes[1].id: duplicate id "shukto"');
  });
});

describe('translation review metadata', () => {
  it('marks non-English strings as needs review', () => {
    expect(getStringMeta('en', 'today.greeting').needsReview).toBe(false);
    expect(getStringMeta('bn', 'today.greeting').needsReview).toBe(true);
    expect(getStringMeta('hi', 'today.greeting').needsReview).toBe(true);
  });
});
