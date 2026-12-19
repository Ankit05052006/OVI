// Recipe content schema for Ovisphere Kitchen. Used by the app and the schema checker.

export type LocalizedText = { en: string; bn: string; hi: string };

export type IngredientLine = {
  name_key: string;
  qty: number;
  unit: string;
  notes?: string;
};

export type RecipeStep = {
  text: LocalizedText;
  timer_seconds?: number;
};

export type NutritionTag = {
  tag: 'iron' | 'calcium' | 'folate' | 'fibre' | 'protein';
  why: LocalizedText;
  reviewed_by: string | null;
  reviewed_on: string | null;
};

export type SafetyFlag = {
  flag: string;
  reviewed_by: string | null;
  reviewed_on: string | null;
};

export type DietTag = 'veg' | 'egg' | 'fish' | 'vegan' | 'jain';

export type Recipe = {
  id: string;
  title: LocalizedText;
  cuisine: string;
  region: string;
  course: string;
  diet_tags: DietTag[];
  allergens: string[];
  time_minutes: number;
  budget_level: 1 | 2 | 3;
  serves: number;
  ingredients: IngredientLine[];
  steps: RecipeStep[];
  nutrition_tags: NutritionTag[];
  life_stage_fit: string[];
  cycle_phase_fit: string[];
  safety_flags: SafetyFlag[];
  season: string[];
  festival: string[];
  image_ref?: string;
  reviewed_by: string | null;
  reviewed_on: string | null;
  needs_review: boolean;
};

export type RecipePack = {
  schema: 'ovisphere.recipe-pack.v1';
  pack_id: string;
  version: number;
  region: string;
  cuisine: string;
  generated_on: string;
  needs_review: boolean;
  recipes: Recipe[];
};

const LANGUAGES = ['en', 'bn', 'hi'] as const;
const NUTRITION_TAGS = ['iron', 'calcium', 'folate', 'fibre', 'protein'];
const DIET_TAGS = ['veg', 'egg', 'fish', 'vegan', 'jain'];
const COURSES = ['breakfast', 'main', 'side', 'salad', 'snack', 'drink', 'sweet', 'bread', 'rice'];
const LIFE_STAGES = ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'];
const CYCLE_PHASES = ['menstrual', 'follicular', 'ovulation', 'luteal', 'any'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateLocalizedText(value: unknown, path: string, errors: string[]): void {
  if (!isRecord(value)) {
    errors.push(`${path}: must be an object with en, bn and hi`);
    return;
  }
  for (const lang of LANGUAGES) {
    if (!isNonEmptyString(value[lang])) errors.push(`${path}.${lang}: must be a non-empty string`);
  }
}

function validateReviewFields(value: Record<string, unknown>, path: string, errors: string[]): void {
  if (!('reviewed_by' in value)) errors.push(`${path}.reviewed_by: missing`);
  else if (value.reviewed_by !== null && typeof value.reviewed_by !== 'string') {
    errors.push(`${path}.reviewed_by: must be a string or null`);
  }
  if (!('reviewed_on' in value)) errors.push(`${path}.reviewed_on: missing`);
  else if (value.reviewed_on !== null && typeof value.reviewed_on !== 'string') {
    errors.push(`${path}.reviewed_on: must be a string or null`);
  }
}

export function validateRecipe(value: unknown, index = 0): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return [`recipes[${index}]: must be an object`];
  const path = `recipes[${index}]`;

  if (!isNonEmptyString(value.id)) errors.push(`${path}.id: must be a non-empty string`);
  if (value.id !== undefined && !/^[a-z0-9-]+$/.test(String(value.id))) {
    errors.push(`${path}.id: must use lowercase letters, digits and dashes`);
  }
  validateLocalizedText(value.title, `${path}.title`, errors);
  for (const field of ['cuisine', 'region', 'course']) {
    if (!isNonEmptyString(value[field])) errors.push(`${path}.${field}: must be a non-empty string`);
  }
  if (isNonEmptyString(value.course) && !COURSES.includes(value.course)) {
    errors.push(`${path}.course: unknown course "${value.course}"`);
  }

  if (!Array.isArray(value.diet_tags) || value.diet_tags.length === 0) {
    errors.push(`${path}.diet_tags: must be a non-empty array`);
  } else {
    for (const tag of value.diet_tags) {
      if (typeof tag !== 'string' || !DIET_TAGS.includes(tag)) {
        errors.push(`${path}.diet_tags: unknown tag "${String(tag)}"`);
      }
    }
  }
  if (!Array.isArray(value.allergens)) errors.push(`${path}.allergens: must be an array`);
  if (typeof value.time_minutes !== 'number' || !Number.isFinite(value.time_minutes) || value.time_minutes <= 0) {
    errors.push(`${path}.time_minutes: must be a positive number`);
  }
  if (![1, 2, 3].includes(value.budget_level as number)) {
    errors.push(`${path}.budget_level: must be 1, 2 or 3`);
  }
  if (typeof value.serves !== 'number' || !Number.isFinite(value.serves) || value.serves <= 0) {
    errors.push(`${path}.serves: must be a positive number`);
  }

  if (!Array.isArray(value.ingredients) || value.ingredients.length === 0) {
    errors.push(`${path}.ingredients: must be a non-empty array`);
  } else {
    value.ingredients.forEach((item, i) => {
      const ip = `${path}.ingredients[${i}]`;
      if (!isRecord(item)) {
        errors.push(`${ip}: must be an object`);
        return;
      }
      if (!isNonEmptyString(item.name_key)) errors.push(`${ip}.name_key: must be a non-empty string`);
      if (typeof item.qty !== 'number' || !Number.isFinite(item.qty) || item.qty <= 0) {
        errors.push(`${ip}.qty: must be a positive number`);
      }
      if (!isNonEmptyString(item.unit)) errors.push(`${ip}.unit: must be a non-empty string`);
    });
  }

  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    errors.push(`${path}.steps: must be a non-empty array`);
  } else {
    value.steps.forEach((step, i) => {
      const sp = `${path}.steps[${i}]`;
      if (!isRecord(step)) {
        errors.push(`${sp}: must be an object`);
        return;
      }
      validateLocalizedText(step.text, `${sp}.text`, errors);
      if (step.timer_seconds !== undefined) {
        if (typeof step.timer_seconds !== 'number' || step.timer_seconds <= 0) {
          errors.push(`${sp}.timer_seconds: must be a positive number when present`);
        }
      }
    });
  }

  if (!Array.isArray(value.nutrition_tags)) {
    errors.push(`${path}.nutrition_tags: must be an array`);
  } else {
    value.nutrition_tags.forEach((tag, i) => {
      const tp = `${path}.nutrition_tags[${i}]`;
      if (!isRecord(tag)) {
        errors.push(`${tp}: must be an object`);
        return;
      }
      if (typeof tag.tag !== 'string' || !NUTRITION_TAGS.includes(tag.tag)) {
        errors.push(`${tp}.tag: unknown nutrition tag "${String(tag.tag)}"`);
      }
      validateLocalizedText(tag.why, `${tp}.why`, errors);
      validateReviewFields(tag, tp, errors);
    });
  }

  if (!Array.isArray(value.life_stage_fit)) {
    errors.push(`${path}.life_stage_fit: must be an array`);
  } else {
    for (const stage of value.life_stage_fit) {
      if (typeof stage !== 'string' || !LIFE_STAGES.includes(stage)) {
        errors.push(`${path}.life_stage_fit: unknown stage "${String(stage)}"`);
      }
    }
  }

  if (!Array.isArray(value.cycle_phase_fit)) {
    errors.push(`${path}.cycle_phase_fit: must be an array`);
  } else {
    for (const phase of value.cycle_phase_fit) {
      if (typeof phase !== 'string' || !CYCLE_PHASES.includes(phase)) {
        errors.push(`${path}.cycle_phase_fit: unknown phase "${String(phase)}"`);
      }
    }
  }

  if (!Array.isArray(value.safety_flags)) {
    errors.push(`${path}.safety_flags: must be an array`);
  } else {
    value.safety_flags.forEach((flag, i) => {
      const fp = `${path}.safety_flags[${i}]`;
      if (!isRecord(flag)) {
        errors.push(`${fp}: must be an object`);
        return;
      }
      if (!isNonEmptyString(flag.flag)) errors.push(`${fp}.flag: must be a non-empty string`);
      validateReviewFields(flag, fp, errors);
    });
  }

  for (const field of ['season', 'festival'] as const) {
    if (!Array.isArray(value[field])) errors.push(`${path}.${field}: must be an array`);
  }
  if (value.image_ref !== undefined && typeof value.image_ref !== 'string') {
    errors.push(`${path}.image_ref: must be a string when present`);
  }
  validateReviewFields(value, path, errors);
  if (typeof value.needs_review !== 'boolean') errors.push(`${path}.needs_review: must be a boolean`);
  return errors;
}

export function validateRecipePack(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ['pack: must be an object'];
  if (value.schema !== 'ovisphere.recipe-pack.v1') errors.push('pack.schema: must be ovisphere.recipe-pack.v1');
  if (!isNonEmptyString(value.pack_id)) errors.push('pack.pack_id: must be a non-empty string');
  if (typeof value.version !== 'number' || !Number.isInteger(value.version) || value.version < 1) {
    errors.push('pack.version: must be a positive integer');
  }
  if (!isNonEmptyString(value.region)) errors.push('pack.region: must be a non-empty string');
  if (!isNonEmptyString(value.cuisine)) errors.push('pack.cuisine: must be a non-empty string');
  if (!isNonEmptyString(value.generated_on)) errors.push('pack.generated_on: must be a non-empty string');
  if (typeof value.needs_review !== 'boolean') errors.push('pack.needs_review: must be a boolean');
  if (!Array.isArray(value.recipes)) {
    errors.push('pack.recipes: must be an array');
    return errors;
  }
  const ids = new Set<string>();
  value.recipes.forEach((recipe, index) => {
    errors.push(...validateRecipe(recipe, index));
    if (isRecord(recipe) && typeof recipe.id === 'string') {
      if (ids.has(recipe.id)) errors.push(`recipes[${index}].id: duplicate id "${recipe.id}"`);
      ids.add(recipe.id);
    }
  });
  return errors;
}
