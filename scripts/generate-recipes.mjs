// Generates the recipe and ingredient content packs and the content manifest.
// Run: node scripts/generate-recipes.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildRecipe, ING } from './recipe-gen/catalog.mjs';
import { BENGALI } from './recipe-gen/data-bengali.mjs';
import { INDIA } from './recipe-gen/data-india.mjs';
import { WORLD } from './recipe-gen/data-world.mjs';

const rooot = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = join(rooot, 'content');

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

const packs = [];
function writePack(relPath, entry, data) {
  const text = JSON.stringify(data, null, 2) + '\n';
  const full = join(contentDir, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text, 'utf8');
  const hash = sha256(text);
  packs.push({ ...entry, file: `content/${relPath}`, sha256: hash, bytes: Buffer.byteLength(text, 'utf8') });
}

function seedToRecipe(seed, pack) {
  return buildRecipe(
    { id: seed[0], title: seed[1], course: seed[2], method: seed[3], time: seed[4], budget: seed[5], ing: seed[6].split(' '), ...(seed[7] ?? {}) },
    pack,
  );
}

// Ingredients catalog
const ingredients = {};
const aliases = {};
for (const [key, meta] of Object.entries(ING)) {
  ingredients[key] = { en: meta[0], bn: meta[1], hi: meta[2], tags: meta[4] ? meta[4].split(' ') : [], unit: meta[6] };
  aliases[key] = [...new Set([meta[0].toLowerCase(), key, ...meta[3].split(' ').filter(Boolean)])];
}
writePack('ingredients/catalog.json', { id: 'ingredients-core', kind: 'ingredients', version: 1, language: 'multi', region: 'global' }, {
  schema: 'ovisphere.ingredients.v1',
  pack_id: 'ingredients-core',
  version: 1,
  language: 'multi',
  ingredients,
  aliases,
});

// Recipe packs
const bengaliPack = { pack_id: 'recipes-bengali', region: 'west-bengal', cuisine: 'bengali' };
writePack(
  'recipes/bengali.json',
  { id: 'recipes-bengali', kind: 'recipes', version: 1, language: 'multi', region: 'west-bengal' },
  {
    schema: 'ovisphere.recipe-pack.v1',
    pack_id: bengaliPack.pack_id,
    version: 1,
    region: bengaliPack.region,
    cuisine: bengaliPack.cuisine,
    generated_on: '2026-12-19',
    needs_review: true,
    recipes: BENGALI.map((seed) => seedToRecipe(seed, bengaliPack)),
  },
);

for (const [state, pack] of Object.entries(INDIA)) {
  writePack(
    `recipes/${state}.json`,
    { id: pack.pack_id, kind: 'recipes', version: 1, language: 'multi', region: pack.region },
    {
      schema: 'ovisphere.recipe-pack.v1',
      pack_id: pack.pack_id,
      version: 1,
      region: pack.region,
      cuisine: pack.cuisine,
      generated_on: '2026-12-19',
      needs_review: true,
      recipes: pack.seeds.map((seed) => seedToRecipe(seed, pack)),
    },
  );
}

for (const [cuisine, pack] of Object.entries(WORLD)) {
  writePack(
    `recipes/${pack.pack_id.replace('recipes-', '')}.json`,
    { id: pack.pack_id, kind: 'recipes', version: 1, language: 'multi', region: pack.region },
    {
      schema: 'ovisphere.recipe-pack.v1',
      pack_id: pack.pack_id,
      version: 1,
      region: pack.region,
      cuisine: pack.cuisine,
      generated_on: '2026-12-19',
      needs_review: true,
      recipes: pack.seeds.map((seed) => seedToRecipe(seed, pack)),
    },
  );
}

const manifest = { schema: 'ovisphere.content-manifest.v1', generated_on: '2026-12-19', packs };
writeFileSync(join(contentDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Wrote ${packs.length} packs.`);
for (const p of packs) console.log(`${p.id}: ${p.bytes} bytes`);
