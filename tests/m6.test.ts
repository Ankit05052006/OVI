import { describe, expect, it } from 'vitest';

import { ALL_RECIPES } from '../src/features/kitchen/data';
import {
  completeJourneyDay,
  createDefaultProgress,
  journeyTask,
  nextJourneyDay,
  sanitizeProgress,
} from '../src/features/journeys/journeys';
import {
  buildShoppingList,
  buildWeeklyPlan,
  quietPlateSwap,
  recipesForPhase,
} from '../src/features/planner/planner';
import {
  addVaultRecipe,
  createDefaultVault,
  removeVaultRecipe,
  sanitizeVault,
  vaultToCookbookHtml,
} from '../src/features/vault/vault';
import { buildWidgetData } from '../src/features/widgets/widget-data';

describe('weekly planner and shopping list', () => {
  it('builds a 7-day plan with no repeated recipes', () => {
    const plan = buildWeeklyPlan(ALL_RECIPES, '2026-12-21', ['homemaker']);
    expect(plan).toHaveLength(7);
    expect(plan[0].dateISO).toBe('2026-12-21');
    expect(plan[6].dateISO).toBe('2026-12-27');
    expect(new Set(plan.map((p) => p.recipeId)).size).toBe(7);
  });

  it('is stable for the same week and life stage', () => {
    const a = buildWeeklyPlan(ALL_RECIPES, '2026-12-21', ['woman']).map((p) => p.recipeId);
    const b = buildWeeklyPlan(ALL_RECIPES, '2026-12-21', ['woman']).map((p) => p.recipeId);
    expect(a).toEqual(b);
  });

  it('combines repeated ingredients into one shopping list', () => {
    const plan = [
      { dateISO: '2026-12-21', recipeId: 'wb-shukto' },
      { dateISO: '2026-12-22', recipeId: 'wb-shukto' },
    ];
    const list = buildShoppingList(plan, ALL_RECIPES);
    const potato = list.find((item) => item.name_key === 'potato');
    expect(potato).toBeDefined();
    expect(potato?.recipes).toBe(2);
    expect((potato?.qty ?? 0) % 2).toBe(0);
  });

  it('suggests a quiet plate swap and phase recipes', () => {
    expect(quietPlateSwap('menstrual')).toBe('lemon');
    expect(quietPlateSwap('luteal')).toBe('til');
    expect(quietPlateSwap('any')).toBeNull();
    const phaseRecipes = recipesForPhase(ALL_RECIPES, 'menstrual');
    expect(phaseRecipes.length).toBeGreaterThan(0);
    expect(phaseRecipes.every((r) => r.cycle_phase_fit.includes('menstrual') || r.cycle_phase_fit.includes('any'))).toBe(true);
  });
});

describe('recipe vault', () => {
  it('adds, cleans and removes recipes', () => {
    let state = createDefaultVault();
    state = addVaultRecipe(state, { title: 'Ma er doi', byWhom: 'Maa', ingredients: 'milk, curd', steps: 'Boil and set.' }, 'r1');
    expect(state.recipes).toHaveLength(1);
    expect(sanitizeVault(state).recipes[0].title).toBe('Ma er doi');
    state = removeVaultRecipe(state, 'r1');
    expect(state.recipes).toHaveLength(0);
  });

  it('escapes text in the cookbook export', () => {
    const state = addVaultRecipe(
      createDefaultVault(),
      { title: '<script>alert(1)</script>', ingredients: 'a < b', steps: 'cook' },
      'r2',
    );
    const html = vaultToCookbookHtml(state, 'Family Cookbook');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('Family Cookbook');
  });

  it('drops bad stored entries', () => {
    expect(sanitizeVault({ recipes: [{ id: 1 }, { id: 'ok', title: 'Dal' }] }).recipes).toHaveLength(1);
    expect(sanitizeVault(null).recipes).toEqual([]);
  });
});

describe('30-day journeys', () => {
  it('has the seven journeys', () => {
    expect(journeyTask(1).kind).toBe('recipe');
    expect(journeyTask(7).kind).toBe('rest');
    expect(journeyTask(8).kind).toBe('recipe');
  });

  it('tracks days and never resets on missed days', () => {
    let progress = createDefaultProgress();
    progress = completeJourneyDay(progress, 'iron', 1);
    progress = completeJourneyDay(progress, 'iron', 3);
    expect(progress.active.iron?.completedDays).toEqual([1, 3]);
    expect(nextJourneyDay(progress, 'iron')).toBe(2);
    progress = completeJourneyDay(progress, 'iron', 2);
    expect(nextJourneyDay(progress, 'iron')).toBe(4);
    expect(completeJourneyDay(progress, 'iron', 2)).toBe(progress);
  });

  it('sanitizes stored progress', () => {
    const cleaned = sanitizeProgress({ active: { iron: { completedDays: [1, 1, 99, 'x'] } } });
    expect(cleaned.active.iron?.completedDays).toEqual([1]);
    expect(sanitizeProgress(null).active).toEqual({});
  });
});

describe('widget data', () => {
  it('returns the three widgets', () => {
    const widgets = buildWidgetData({
      dateISO: '2026-12-19',
      lifeStages: ['woman'],
      recipes: ALL_RECIPES,
      nextPeriodLabel: '14–16 Jan',
      gardenPoints: 10,
      unlockedPlants: 2,
      language: 'en',
    });
    expect(widgets.map((w) => w.id)).toEqual(['next-period', 'today-recipe', 'garden']);
    expect(widgets[0].value).toBe('14–16 Jan');
    expect(widgets[1].value.length).toBeGreaterThan(1);
    expect(widgets[2].value).toBe('10 · 2');
  });
});
