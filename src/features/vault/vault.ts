// Grandmother's Recipe Vault: family recipes kept locally and encrypted.

export type VaultRecipe = {
  id: string;
  title: string;
  byWhom: string;
  ingredients: string;
  steps: string;
  createdAt: string;
};

export type VaultState = { version: 1; recipes: VaultRecipe[] };

export function createDefaultVault(): VaultState {
  return { version: 1, recipes: [] };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function addVaultRecipe(
  state: VaultState,
  input: { title: string; byWhom?: string; ingredients: string; steps: string },
  id: string,
  createdAt: string = new Date().toISOString(),
): VaultState {
  const recipe: VaultRecipe = {
    id,
    title: input.title.trim().slice(0, 120),
    byWhom: (input.byWhom ?? '').trim().slice(0, 80),
    ingredients: input.ingredients.trim().slice(0, 4000),
    steps: input.steps.trim().slice(0, 8000),
    createdAt,
  };
  return { ...state, recipes: [...state.recipes, recipe] };
}

export function removeVaultRecipe(state: VaultState, id: string): VaultState {
  return { ...state, recipes: state.recipes.filter((r) => r.id !== id) };
}

export function sanitizeVault(value: unknown): VaultState {
  if (!value || typeof value !== 'object') return createDefaultVault();
  const raw = value as Record<string, unknown>;
  if (!Array.isArray(raw.recipes)) return createDefaultVault();
  const recipes: VaultRecipe[] = [];
  for (const item of raw.recipes) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (typeof r.id !== 'string' || typeof r.title !== 'string' || !r.title.trim()) continue;
    recipes.push({
      id: r.id,
      title: r.title.slice(0, 120),
      byWhom: typeof r.byWhom === 'string' ? r.byWhom.slice(0, 80) : '',
      ingredients: typeof r.ingredients === 'string' ? r.ingredients.slice(0, 4000) : '',
      steps: typeof r.steps === 'string' ? r.steps.slice(0, 8000) : '',
      createdAt: typeof r.createdAt === 'string' ? r.createdAt : '',
    });
  }
  return { version: 1, recipes: recipes.slice(-500) };
}

/** Printable family cookbook. Texts are escaped so no HTML can be injected. */
export function vaultToCookbookHtml(state: VaultState, heading: string): string {
  const body = state.recipes
    .map(
      (r) =>
        `<article><h2>${escapeHtml(r.title)}</h2>` +
        (r.byWhom ? `<p class="by">${escapeHtml(r.byWhom)}</p>` : '') +
        `<h3>Ingredients</h3><pre>${escapeHtml(r.ingredients)}</pre>` +
        `<h3>Steps</h3><pre>${escapeHtml(r.steps)}</pre></article>`,
    )
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(heading)}</title>` +
    `<style>body{font-family:Georgia,serif;max-width:720px;margin:24px auto;padding:0 16px;line-height:1.5}` +
    `article{page-break-after:always;margin-bottom:32px}pre{white-space:pre-wrap;font-family:inherit}</style>` +
    `</head><body><h1>${escapeHtml(heading)}</h1>${body}</body></html>`;
}
