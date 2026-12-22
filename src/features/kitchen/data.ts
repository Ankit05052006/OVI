import bengaliRecipes from '../../../content/recipes/bengali.json';
import odishaRecipes from '../../../content/recipes/odisha.json';
import assamRecipes from '../../../content/recipes/assam.json';
import keralaRecipes from '../../../content/recipes/kerala.json';
import maharashtraRecipes from '../../../content/recipes/maharashtra.json';
import mediterraneanRecipes from '../../../content/recipes/mediterranean.json';
import japaneseRecipes from '../../../content/recipes/japanese.json';
import middleEasternRecipes from '../../../content/recipes/middle-eastern.json';
import gujaratRecipes from '../../../content/recipes/gujarat.json';
import punjabRecipes from '../../../content/recipes/punjab.json';
import ingredientCatalog from '../../../content/ingredients/catalog.json';
import type { Recipe, RecipePack } from '@/features/content/recipe-schema';

export const RECIPE_PACKS: ReadonlyArray<RecipePack> = [
  bengaliRecipes,
  odishaRecipes,
  assamRecipes,
  keralaRecipes,
  maharashtraRecipes,
  mediterraneanRecipes,
  japaneseRecipes,
  middleEasternRecipes,
  gujaratRecipes,
  punjabRecipes,
] as unknown as RecipePack[];

export const ALL_RECIPES: ReadonlyArray<Recipe> = RECIPE_PACKS.flatMap((pack) => pack.recipes);

export function findRecipe(id: string): Recipe | undefined {
  return ALL_RECIPES.find((recipe) => recipe.id === id);
}

type CatalogEntry = {
  en: string;
  bn: string;
  hi: string;
  tags: string[];
  unit: string;
};

export const INGREDIENTS: Readonly<Record<string, CatalogEntry>> = ingredientCatalog.ingredients as Record<
  string,
  CatalogEntry
>;

export const INGREDIENT_ALIASES: Readonly<Record<string, string[]>> =
  ingredientCatalog.aliases as Record<string, string[]>;

export function ingredientName(key: string, language: 'en' | 'bn' | 'hi'): string {
  return INGREDIENTS[key]?.[language] ?? key.replace(/-/g, ' ');
}

/** Resolve a typed word (in any language) to an ingredient key. */
export function findIngredientKey(word: string): string | null {
  const needle = word.trim().toLowerCase();
  if (!needle) return null;
  for (const [key, names] of Object.entries(INGREDIENT_ALIASES)) {
    if (key === needle || names.some((name) => name.toLowerCase() === needle)) return key;
  }
  return null;
}

/** Ingredient keys used by the pantry picker (only common whole foods). */
export const PANTRY_OPTIONS: ReadonlyArray<string> = Object.keys(INGREDIENTS).filter((key) =>
  [
    'rice', 'moong', 'masoor', 'chana', 'potato', 'tomato', 'onion', 'lauki', 'pumpkin', 'brinjal',
    'puishaak', 'spinach', 'kochu', 'banana', 'papaya', 'carrot', 'peas', 'beans', 'capsicum',
    'fish', 'shrimp', 'egg', 'paneer', 'milk', 'curd', 'chickpea', 'tofu', 'noodles', 'cucumber',
    'lemon', 'coconut', 'muri', 'chire',
  ].includes(key),
);
