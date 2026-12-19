import type { Recipe } from '@/features/content/recipe-schema';
import { filterRecipes } from '@/features/kitchen/filters';
import { addDays, fromISODate, toISODate } from '@/lib/dates';
import type { LifeStage } from '@/lib/settings';

export type PlannedDay = { dateISO: string; recipeId: string | null };

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

/** A 7-day plan from the recipe list. Prefers affordable everyday meals and avoids repeats. */
export function buildWeeklyPlan(
  recipes: ReadonlyArray<Recipe>,
  startISO: string,
  lifeStages: ReadonlyArray<LifeStage> = [],
  days = 7,
): PlannedDay[] {
  let pool = recipes.filter((r) => r.budget_level <= 2);
  if (lifeStages.length > 0) {
    const fit = pool.filter((r) => lifeStages.some((s) => r.life_stage_fit.includes(s)));
    if (fit.length > 0) pool = fit;
  }
  if (pool.length === 0) pool = [...recipes];
  const start = fromISODate(startISO);
  const used = new Set<string>();
  const plan: PlannedDay[] = [];
  for (let i = 0; i < days; i += 1) {
    const dateISO = toISODate(addDays(start, i));
    const fresh = pool.filter((r) => !used.has(r.id));
    const candidates = fresh.length > 0 ? fresh : pool;
    const pick = candidates[hashString(`${dateISO}|${lifeStages.join(',')}`) % candidates.length];
    used.add(pick.id);
    plan.push({ dateISO, recipeId: pick.id });
  }
  return plan;
}

export type ShoppingItem = { name_key: string; qty: number; unit: string; recipes: number };

/** Combine ingredients from the planned recipes into one shopping list. */
export function buildShoppingList(
  plan: ReadonlyArray<PlannedDay>,
  recipes: ReadonlyArray<Recipe>,
): ShoppingItem[] {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const totals = new Map<string, ShoppingItem>();
  for (const day of plan) {
    if (!day.recipeId) continue;
    const recipe = byId.get(day.recipeId);
    if (!recipe) continue;
    for (const item of recipe.ingredients) {
      const key = `${item.name_key}::${item.unit}`;
      const existing = totals.get(key);
      if (existing) {
        existing.qty = Math.round((existing.qty + item.qty) * 10) / 10;
        existing.recipes += 1;
      } else {
        totals.set(key, {
          name_key: item.name_key,
          qty: Math.round(item.qty * 10) / 10,
          unit: item.unit,
          recipes: 1,
        });
      }
    }
  }
  return [...totals.values()].sort(
    (a, b) => b.recipes - a.recipes || a.name_key.localeCompare(b.name_key),
  );
}

/** Swap suggestion for her own plate: a cheap iron or calcium add-on on cycle days. */
export function quietPlateSwap(cyclePhase: string | 'any'): string | null {
  if (cyclePhase === 'menstrual') return 'lemon';
  if (cyclePhase === 'luteal') return 'til';
  return null;
}

export function recipesForPhase(recipes: ReadonlyArray<Recipe>, phase: string): Recipe[] {
  if (phase === 'any' || !phase) return [...recipes];
  return filterRecipes(recipes, { cyclePhase: phase });
}
