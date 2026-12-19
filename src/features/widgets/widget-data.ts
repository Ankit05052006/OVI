import type { Recipe } from '@/features/content/recipe-schema';
import { pickDailyRecipe } from '@/features/kitchen/filters';
import type { LifeStage } from '@/lib/settings';

export type WidgetId = 'next-period' | 'today-recipe' | 'garden';

export type WidgetData = {
  id: WidgetId;
  titleKey: string;
  value: string;
};

/**
 * Data for home-screen widgets. Native widgets are not wired yet; the app shows
 * this data in a preview screen so a native shell can reuse the same values.
 */
export function buildWidgetData(input: {
  dateISO: string;
  lifeStages: ReadonlyArray<LifeStage>;
  recipes: ReadonlyArray<Recipe>;
  nextPeriodLabel: string | null;
  gardenPoints: number;
  unlockedPlants: number;
  language: 'en' | 'bn' | 'hi';
}): WidgetData[] {
  const recipe = pickDailyRecipe(input.recipes, input.dateISO, input.lifeStages);
  const recipeTitle = recipe ? recipe.title[input.language] || recipe.title.en : '—';
  return [
    {
      id: 'next-period',
      titleKey: 'widgets.nextPeriod',
      value: input.nextPeriodLabel ?? '—',
    },
    {
      id: 'today-recipe',
      titleKey: 'widgets.todayRecipe',
      value: recipeTitle,
    },
    {
      id: 'garden',
      titleKey: 'widgets.garden',
      value: `${input.gardenPoints} · ${input.unlockedPlants}`,
    },
  ];
}
