import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { sha256Hex } from '../src/features/content/pack';
import { validateRecipePack } from '../src/features/content/recipe-schema';
import { filterRecipes, matchByPantry, pickDailyRecipe } from '../src/features/kitchen/filters';
import { convertToMetric, describeMeasure } from '../src/features/kitchen/units';

const root = join(__dirname, '..');
const readJson = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'));

const manifest = readJson('content/manifest.json');
const packs = manifest.packs.filter((p: { kind: string }) => p.kind === 'recipes');
const allRecipes = packs.flatMap((pack: { file: string }) => readJson(pack.file).recipes);

describe('recipe content packs', () => {
  it('has the required seed counts', () => {
    const byId = Object.fromEntries(
      packs.map((p: { id: string; file: string }) => [p.id, readJson(p.file).recipes.length]),
    );
    expect(byId['recipes-bengali']).toBeGreaterThanOrEqual(50);
    expect(byId['recipes-odisha']).toBe(10);
    expect(byId['recipes-assam']).toBe(10);
    expect(byId['recipes-kerala']).toBe(10);
    expect(byId['recipes-maharashtra']).toBe(10);
    expect(byId['recipes-mediterranean']).toBe(10);
    expect(byId['recipes-japanese']).toBe(10);
    expect(byId['recipes-middle-eastern']).toBe(10);
    expect(byId['recipes-gujarat']).toBe(6);
    expect(byId['recipes-punjab']).toBe(6);
    expect(allRecipes.length).toBe(132);
  });

  it('validates every recipe against the schema', () => {
    for (const pack of packs) {
      const data = readJson(pack.file);
      expect(validateRecipePack(data), pack.id).toEqual([]);
      expect(data.needs_review).toBe(true);
      expect(data.recipes.every((r: { needs_review: boolean }) => r.needs_review)).toBe(true);
    }
  });

  it('matches every manifest hash and keeps each pack under 2 MB', () => {
    for (const pack of manifest.packs) {
      const text = readFileSync(join(root, pack.file), 'utf8');
      expect(sha256Hex(text), pack.id).toBe(pack.sha256);
      expect(Buffer.byteLength(text, 'utf8'), pack.id).toBeLessThan(2 * 1024 * 1024);
    }
  });

  it('has unique recipe ids and bilingual titles', () => {
    const ids = new Set(allRecipes.map((r: { id: string }) => r.id));
    expect(ids.size).toBe(allRecipes.length);
    for (const recipe of allRecipes.slice(0, 20)) {
      expect(recipe.title.bn.length).toBeGreaterThan(0);
      expect(recipe.title.hi.length).toBeGreaterThan(0);
    }
  });
});

describe('recipe filters', () => {
  const recipe = allRecipes.find((r: { id: string }) => r.id === 'wb-macher-jhol');
  const vegRecipe = allRecipes.find((r: { id: string }) => r.id === 'wb-aloo-posto');

  it('filters by diet, budget, time, season and query', () => {
    expect(filterRecipes(allRecipes, { diet: 'fish' }).every((r) => r.diet_tags.includes('fish'))).toBe(true);
    expect(filterRecipes([recipe], { diet: 'veg' })).toHaveLength(0);
    expect(filterRecipes([vegRecipe], { diet: 'veg' })).toHaveLength(1);
    expect(filterRecipes([vegRecipe], { maxBudget: 1, maxTime: 30 })).toHaveLength(1);
    expect(filterRecipes([vegRecipe], { maxBudget: 1, maxTime: 10 })).toHaveLength(0);
    expect(filterRecipes([recipe], { query: 'fish' })).toHaveLength(1);
    expect(filterRecipes([recipe], { query: 'zzzz' })).toHaveLength(0);
  });

  it('filters by life stage and season', () => {
    expect(filterRecipes(allRecipes, { lifeStage: 'senior' })).toHaveLength(allRecipes.length);
    expect(filterRecipes(allRecipes, { season: 'winter' }).every((r) => r.season.includes('winter') || r.season.includes('all-season'))).toBe(true);
  });

  it('filters out allergens', () => {
    const fishFree = filterRecipes([recipe, vegRecipe], { avoidAllergens: ['contains-fish'] });
    expect(fishFree.map((r) => r.id)).toEqual(['wb-aloo-posto']);
  });
});

describe('what is in my kitchen', () => {
  it('ranks full matches above partial matches', () => {
    const matches = matchByPantry(allRecipes, ['potato', 'chana', 'chickpea']);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].matched.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < matches.length; i += 1) {
      expect(matches[i - 1].score).toBeGreaterThanOrEqual(matches[i].score);
    }
  });

  it('returns nothing when no ingredients are picked', () => {
    expect(matchByPantry(allRecipes, [])).toEqual([]);
  });

  it('lists missing ingredients', () => {
    const matches = matchByPantry(allRecipes, ['potato']);
    const top = matches[0];
    expect(top.missing.length).toBeGreaterThan(0);
    expect(top.matched).toContain('potato');
  });
});

describe('daily recipe pick', () => {
  it('is stable for the same date and life stage', () => {
    const a = pickDailyRecipe(allRecipes, '2026-12-19', ['woman']);
    const b = pickDailyRecipe(allRecipes, '2026-12-19', ['woman']);
    expect(a?.id).toBe(b?.id);
    expect(a).not.toBeNull();
  });

  it('returns an affordable recipe and changes with the date', () => {
    const picks = new Set<string>();
    for (let day = 1; day <= 10; day += 1) {
      const pick = pickDailyRecipe(allRecipes, `2026-12-${String(day).padStart(2, '0')}`, ['homemaker']);
      expect(pick?.budget_level).toBeLessThanOrEqual(2);
      picks.add(pick!.id);
    }
    expect(picks.size).toBeGreaterThan(1);
  });
});

describe('kitchen units', () => {
  it('converts Indian measures to metric', () => {
    expect(convertToMetric(2, 'bati')).toEqual({ qty: 300, unit: 'ml' });
    expect(convertToMetric(1, 'mutthi')).toEqual({ qty: 40, unit: 'g' });
    expect(convertToMetric(2, 'chamoch')).toEqual({ qty: 30, unit: 'ml' });
    expect(convertToMetric(1, 'kg')).toEqual({ qty: 1000, unit: 'g' });
    expect(convertToMetric(1, 'mystery')).toBeNull();
  });

  it('describes a measure with both values', () => {
    expect(describeMeasure(2, 'bati')).toBe('2 bati (300 ml)');
    expect(describeMeasure(100, 'g')).toBe('100 g');
  });
});
