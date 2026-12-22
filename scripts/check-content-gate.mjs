#!/usr/bin/env node
// Content release gate for health text.
//
// Fails a production build when:
// - a health string has no review metadata for en, bn or hi;
// - review metadata is malformed (needs_review=false needs reviewer and date);
// - unreviewed health text is shown in production without <DraftNotice>;
// - a disabled health module is not gated by a feature flag;
// - English health text has a cure/treat/prevent claim;
// - warning signs do not say "consider talking to a doctor".
//
// Run with --report to also write CONTENT_REVIEW.md.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'bn', 'hi'];
const HEALTH_PREFIXES = [
  'learn.',
  'warning.',
  'checkin.',
  'today.',
  'report.',
  'signal.',
  'kitchen.',
  'trackers.',
  'tools.',
  'games.',
  'office.',
  'community.',
  'care.',
  'healthImport.',
];

const SURFACES = {
  learn: { routes: ['src/app/learn.tsx'], flag: 'learnCards' },
  warning: { routes: ['src/app/warning-signs.tsx'], flag: 'warningSigns' },
  today: { routes: ['src/app/today.tsx'], flag: null },
  checkin: { routes: ['src/app/today.tsx'], flag: null },
  report: { routes: ['src/app/report.tsx'], flag: 'doctorReport' },
  signal: { routes: ['src/app/share-signal.tsx'], flag: 'shareSignal' },
  kitchen: { routes: ['src/app/kitchen.tsx', 'src/app/recipe/[id].tsx'], flag: 'recipeKitchen' },
  games: { routes: ['src/app/games.tsx'], flag: 'games' },
  trackers: { routes: ['src/app/trackers.tsx'], flag: 'lifeTrackers' },
  tools: { routes: ['src/app/tools.tsx', 'src/app/tool/[section].tsx'], flag: 'moreTools' },
  office: { routes: ['src/app/office.tsx'], flag: 'office' },
  community: { routes: ['src/app/community.tsx'], flag: 'community' },
  care: { routes: ['src/app/care.tsx'], flag: 'careHub' },
  healthImport: { routes: ['src/app/health-import.tsx'], flag: 'healthImport' },
};

const PREFIX_TO_SURFACE = {
  learn: 'learn',
  warning: 'warning',
  checkin: 'checkin',
  today: 'today',
  report: 'report',
  signal: 'signal',
  kitchen: 'kitchen',
  trackers: 'trackers',
  tools: 'tools',
  games: 'games',
  office: 'office',
  community: 'community',
  care: 'care',
  healthImport: 'healthImport',
};

function fail(errors, message) {
  errors.push(message);
}

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function readText(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function productionFlags(errors) {
  const source = readText('src/config/flags.ts');
  const block = source.match(/export const FEATURE_FLAGS[\s\S]*?=\s*\{([\s\S]*?)\};/);
  if (!block) {
    fail(errors, 'Cannot read FEATURE_FLAGS from src/config/flags.ts');
    return {};
  }
  const flags = {};
  for (const match of block[1].matchAll(/^\s*(\w+):\s*(true|false),?/gm)) {
    flags[match[1]] = match[2] === 'true';
  }
  if (Object.keys(flags).length === 0) fail(errors, 'FEATURE_FLAGS is empty');
  return flags;
}

function main() {
  const errors = [];
  const locales = Object.fromEntries(LANGS.map((lang) => [lang, readJson(`src/i18n/locales/${lang}.json`)]));
  const metaPath = 'content/health-text.json';
  const metadata = readJson(metaPath);
  const flags = productionFlags(errors);

  const healthKeys = Object.keys(locales.en)
    .filter((key) => HEALTH_PREFIXES.some((prefix) => key.startsWith(prefix)))
    .sort();

  const entries = metadata.strings ?? {};
  for (const key of healthKeys) {
    const entry = entries[key];
    if (!entry) {
      fail(errors, `Missing review metadata for ${key}`);
      continue;
    }
    const surface = PREFIX_TO_SURFACE[key.split('.')[0]];
    if (!surface || entry.surface !== surface) {
      fail(errors, `Wrong or missing surface for ${key}`);
    }
    for (const lang of LANGS) {
      if (typeof locales[lang][key] !== 'string') {
        fail(errors, `Locale ${lang} is missing health key ${key}`);
      }
      const info = entry[lang];
      if (!info || typeof info !== 'object') {
        fail(errors, `Metadata for ${key} is missing ${lang}`);
        continue;
      }
      if (typeof info.needs_review !== 'boolean') {
        fail(errors, `Metadata for ${key}.${lang} needs boolean needs_review`);
      }
      if (!('reviewed_by' in info) || !('reviewed_on' in info)) {
        fail(errors, `Metadata for ${key}.${lang} needs reviewed_by and reviewed_on`);
      }
      if (info.needs_review === false) {
        if (typeof info.reviewed_by !== 'string' || info.reviewed_by.trim().length === 0) {
          fail(errors, `${key}.${lang} is marked reviewed but has no reviewed_by`);
        }
        if (typeof info.reviewed_on !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(info.reviewed_on)) {
          fail(errors, `${key}.${lang} is marked reviewed but has no valid reviewed_on date`);
        }
      }
    }
  }

  for (const key of Object.keys(entries)) {
    if (!healthKeys.includes(key)) {
      fail(errors, `Metadata lists unknown or non-health key ${key}`);
    }
  }

  // Visible unreviewed text needs a visible draft label; hidden modules need a gate.
  for (const [surface, config] of Object.entries(SURFACES)) {
    const surfaceKeys = healthKeys.filter((key) => PREFIX_TO_SURFACE[key.split('.')[0]] === surface);
    const needsReview = surfaceKeys.some((key) =>
      LANGS.some((lang) => entries[key]?.[lang]?.needs_review === true),
    );
    const visible = config.flag === null ? true : flags[config.flag] === true;
    for (const route of config.routes) {
      const source = readText(route);
      if (!visible) {
        const gated =
          source.includes(`withFeatureGate('${config.flag}'`) ||
          (source.includes('ComingSoonScreen') && source.includes(`isFeatureEnabled('${config.flag}')`));
        if (!gated) {
          fail(errors, `${surface}: ${route} is off in production but has no feature-flag gate`);
        }
      } else if (needsReview && !source.includes('<DraftNotice')) {
        fail(errors, `${surface}: ${route} shows unreviewed health text without <DraftNotice>`);
      }
    }
  }

  // No diagnosis or treatment claims in English health text.
  const claimPatterns = [
    /\b(?:cures?|heals?|treats?|prevents?)\s+(?:the\s+)?(?:disease|cancer|infection|illness|condition|symptoms?|cramps?|anemia|anaemia|pcod|pcos)\b/i,
    /\bwill\s+(?:cure|heal|treat|prevent)\b/i,
    /\bguaranteed?\b/i,
  ];
  for (const key of healthKeys) {
    const text = locales.en[key] ?? '';
    for (const pattern of claimPatterns) {
      if (pattern.test(text)) fail(errors, `Possible medical claim in ${key}: "${text}"`);
    }
  }
  for (const key of ['warning.longPeriod', 'warning.heavyFlow', 'warning.signsTitle']) {
    const text = (locales.en[key] ?? '').toLowerCase();
    if (!text.includes('consider talking to a doctor')) {
      fail(errors, `${key} must say "consider talking to a doctor"`);
    }
  }

  if (process.argv.includes('--report')) writeReport(healthKeys, entries, locales);

  const reviewed = healthKeys.filter((key) =>
    LANGS.every((lang) => entries[key]?.[lang]?.needs_review === false),
  ).length;
  const visibleKeys = healthKeys.filter((key) => {
    const config = SURFACES[PREFIX_TO_SURFACE[key.split('.')[0]]];
    return config.flag === null || flags[config.flag] === true;
  });

  if (errors.length > 0) {
    console.error(`Content release gate FAILED with ${errors.length} error(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }
  console.log(
    `Content release gate passed: ${healthKeys.length} health strings checked (${reviewed} fully reviewed), ` +
      `${visibleKeys.length} shown in production with draft labels, ` +
      `${healthKeys.length - visibleKeys.length} hidden by feature flags.`,
  );
}

function writeReport(healthKeys, entries, locales) {
  const lines = [
    '# Ovisphere Content Review',
    '',
    '- Generated: 2026-12-21 by `node scripts/check-content-gate.mjs --report`',
    '- Scope: health strings in English, Bengali and Hindi (prefixes: learn, warning, checkin, today, report, signal, kitchen, trackers, tools, games, office, community, care, healthImport).',
    '- Current state: **no health text has clinical or native-speaker review yet.** Every entry starts with `needs_review: true`, `reviewed_by: null`, `reviewed_on: null`.',
    '',
    '## Option chosen for unreviewed text',
    '',
    '1. Screens kept in the production core (Today, Learn, Warning signs, Doctor report, Share a signal) show English text plus a visible draft label: "Draft: not yet reviewed. This health text has not been checked by a doctor or a native speaker. Consider talking to a doctor." The label is translated for Bengali and Hindi, so the screen states that the translation is not yet reviewed.',
    '2. Screens that depend on unreviewed health content are either shown with the draft label (Today, Learn, Recipe Kitchen, Games, Care & Calm) or hidden behind feature flags (`src/config/flags.ts`) in production (Trackers, Tools, Office, Community, Health import, Disguise mode recipes). Opening a hidden route shows "Soon". Development and demo builds turn every flag on.',
    '3. A doctor/dietitian and native Bengali and Hindi speakers must review each string and update `content/health-text.json` with `reviewed_by`, `reviewed_on` and `needs_review: false` before the draft label and flags are removed.',
    '',
    '## Wording rules checked by the gate',
    '',
    '- No cure, treatment, prevention or guaranteed-result claims in English health text.',
    '- Warning signs use "Consider talking to a doctor".',
    '- All three languages must have every health key and complete review metadata.',
    '',
    '## How to mark a string reviewed',
    '',
    'Edit `content/health-text.json` for the language(s) reviewed, for example:',
    '',
    '```json',
    '"learn.cycle.body": {',
    '  "surface": "learn",',
    '  "en": { "needs_review": false, "reviewed_by": "Dr Name", "reviewed_on": "2026-12-31" },',
    '  "bn": { "needs_review": true, "reviewed_by": null, "reviewed_on": null },',
    '  "hi": { "needs_review": true, "reviewed_by": null, "reviewed_on": null }',
    '}',
    '```',
    '',
    'Then run `pnpm gate:content` and `pnpm content:review`.',
    '',
    '## All health strings',
    '',
    'Status values: `NEEDS REVIEW` (draft, not checked), `REVIEWED` (reviewer and date set).',
    '',
    '| Key | Surface | Shown in production? | English status | Reviewer / date | Bengali status | Reviewer / date | Hindi status | Reviewer / date |',
    '|---|---|---|---|---|---|---|---|---|',
  ];
  const flags = {};
  const source = readText('src/config/flags.ts');
  const block = source.match(/export const FEATURE_FLAGS[\s\S]*?=\s*\{([\s\S]*?)\};/);
  for (const match of block[1].matchAll(/^\s*(\w+):\s*(true|false),?/gm)) flags[match[1]] = match[2] === 'true';
  const cell = (info) =>
    info?.needs_review === false
      ? `REVIEWED (${info.reviewed_by} / ${info.reviewed_on})`
      : 'NEEDS REVIEW (draft label)';
  for (const key of healthKeys) {
    const surface = PREFIX_TO_SURFACE[key.split('.')[0]];
    const config = SURFACES[surface];
    const visible = config.flag === null || flags[config.flag] === true;
    const entry = entries[key] ?? {};
    lines.push(
      `| \`${key}\` | ${surface} | ${visible ? 'yes' : 'no (flag off)'} | ${cell(entry.en)} | ${cell(entry.bn)} | ${cell(entry.hi)} |`,
    );
  }
  lines.push('', `Total health strings: ${healthKeys.length}.`, '');
  fs.writeFileSync(path.join(root, 'CONTENT_REVIEW.md'), lines.join('\n'));
}

main();
