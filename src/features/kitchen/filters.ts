import type { Language } from '@/i18n/languages';
import type { LifeStage } from '@/lib/settings';
import type { DietTag, LocalizedText, Recipe } from '@/features/content/recipe-schema';

export type RecipeFilters = {
  query?: string;
  lifeStage?: LifeStage | 'all';
  diet?: DietTag | 'all';
  maxBudget?: 1 | 2 | 3;
  maxTime?: number | 'any';
  season?: string | 'all';
  cyclePhase?: string | 'all';
  avoidAllergens?: string[];
};

export function localize(text: LocalizedText, language: Language): string {
  return text[language] || text.en;
}

export function filterRecipes(recipes: ReadonlyArray<Recipe>, filters: RecipeFilters): Recipe[] {
  const query = (filters.query ?? '').trim().toLowerCase();
  const avoid = new Set(filters.avoidAllergens ?? []);
  return recipes.filter((recipe) => {
    if (filters.lifeStage && filters.lifeStage !== 'all') {
      if (!recipe.life_stage_fit.includes(filters.lifeStage)) return false;
    }
    if (filters.diet && filters.diet !== 'all') {
      if (!recipe.diet_tags.includes(filters.diet)) return false;
    }
    if (filters.maxBudget && recipe.budget_level > filters.maxBudget) return false;
    if (typeof filters.maxTime === 'number' && recipe.time_minutes > filters.maxTime) return false;
    if (filters.season && filters.season !== 'all') {
      if (!recipe.season.includes(filters.season) && !recipe.season.includes('all-season')) return false;
    }
    if (filters.cyclePhase && filters.cyclePhase !== 'all') {
      if (!recipe.cycle_phase_fit.includes(filters.cyclePhase) && !recipe.cycle_phase_fit.includes('any')) {
        return false;
      }
    }
    for (const allergen of recipe.allergens) {
      if (avoid.has(allergen)) return false;
    }
    if (query) {
      const haystack = [
        recipe.title.en,
        recipe.title.bn,
        recipe.title.hi,
        recipe.cuisine,
        recipe.region,
        ...recipe.ingredients.map((i) => i.name_key),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export type PantryMatch = {
  recipe: Recipe;
  matched: string[];
  missing: string[];
  score: number;
};

/**
 * Rank recipes by how well they match the ingredients on hand.
 * Score = matched share of the recipe (0..1) plus a small bonus for more matches.
 */
export function matchByPantry(
  recipes: ReadonlyArray<Recipe>,
  available: ReadonlyArray<string>,
): PantryMatch[] {
  const have = new Set(available);
  if (have.size === 0) return [];
  const matches: PantryMatch[] = [];
  for (const recipe of recipes) {
    const keys = [...new Set(recipe.ingredients.map((i) => i.name_key))];
    const matched = keys.filter((key) => have.has(key));
    if (matched.length === 0) continue;
    const missing = keys.filter((key) => !have.has(key));
    const score = matched.length / keys.length;
    matches.push({ recipe, matched, missing, score });
  }
  return matches.sort(
    (a, b) =>
      b.score - a.score ||
      b.matched.length - a.matched.length ||
      a.missing.length - b.missing.length ||
      a.recipe.time_minutes - b.recipe.time_minutes ||
      a.recipe.id.localeCompare(b.recipe.id),
  );
}

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Stable daily pick: same date and life stage always gives the same recipe. */
export function pickDailyRecipe(
  recipes: ReadonlyArray<Recipe>,
  dateISO: string,
  lifeStages: ReadonlyArray<LifeStage> = [],
): Recipe | null {
  if (recipes.length === 0) return null;
  const stageKey = [...lifeStages].sort().join(',');
  let pool = recipes;
  if (lifeStages.length > 0) {
    const fit = recipes.filter((recipe) =>
      lifeStages.some((stage) => recipe.life_stage_fit.includes(stage)),
    );
    if (fit.length > 0) pool = fit;
  }
  // Prefer affordable everyday recipes for the daily card.
  const everyday = pool.filter((recipe) => recipe.budget_level <= 2);
  const finalPool = everyday.length > 0 ? everyday : pool;
  const index = hashString(`${dateISO}|${stageKey}`) % finalPool.length;
  return finalPool[index];
}
