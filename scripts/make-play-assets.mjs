#!/usr/bin/env node
// Builds Google Play ready assets from the PRODUCTION web export (dist/).
// Output: docs/play-assets/icon-512.png, feature-graphic-1024x500.png, screenshots/*.png
//
// Usage: node scripts/make-play-assets.mjs

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'play-assets');
const shotsDir = path.join(outDir, 'screenshots');
const PORT = 8099;
const BASE = `http://127.0.0.1:${PORT}`;

fs.mkdirSync(shotsDir, { recursive: true });

if (!fs.existsSync(path.join(root, 'dist', 'index.html'))) {
  console.error('dist/index.html is missing. Run: pnpm export:web');
  process.exit(1);
}

function dataUrl(file, mime) {
  return `data:${mime};base64,${fs.readFileSync(path.join(root, file)).toString('base64')}`;
}

function waitForServer(url, tries = 60) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      http
        .get(url, (res) => {
          res.resume();
          if (res.statusCode === 200) resolve();
          else if (left > 0) setTimeout(() => attempt(left - 1), 250);
          else reject(new Error(`Server returned ${res.statusCode}`));
        })
        .on('error', () => {
          if (left > 0) setTimeout(() => attempt(left - 1), 250);
          else reject(new Error('Server did not start'));
        });
    };
    attempt(tries);
  });
}

const server = spawn(process.execPath, ['scripts/serve-dist.mjs'], {
  cwd: root,
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});

let browser;
try {
  await waitForServer(`${BASE}/`);
  browser = await chromium.launch();

  // 1. Play icon: 512 x 512 PNG.
  const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  const iconSrc = dataUrl('assets/images/icon.png', 'image/png');
  await iconPage.setContent(
    `<style>html,body{margin:0;width:512px;height:512px;overflow:hidden;background:#FBF5EE}
     img{display:block;width:512px;height:512px;object-fit:cover}</style><img src="${iconSrc}">`,
  );
  await iconPage.locator('img').evaluate((img) => img.decode());
  await iconPage.screenshot({ path: path.join(outDir, 'icon-512.png'), type: 'png' });
  await iconPage.close();

  // 2. Feature graphic: 1024 x 500 PNG.
  const interBold = dataUrl(
    'node_modules/.pnpm/@expo-google-fonts+inter@0.4.3/node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
    'font/ttf',
  );
  const interSemi = dataUrl(
    'node_modules/.pnpm/@expo-google-fonts+inter@0.4.3/node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf',
    'font/ttf',
  );
  const interRegular = dataUrl(
    'node_modules/.pnpm/@expo-google-fonts+inter@0.4.3/node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf',
    'font/ttf',
  );
  const featurePage = await browser.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  await featurePage.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:Inter;font-weight:700;src:url(${interBold})}
    @font-face{font-family:Inter;font-weight:600;src:url(${interSemi})}
    @font-face{font-family:Inter;font-weight:400;src:url(${interRegular})}
    *{box-sizing:border-box;margin:0;padding:0}
    body{width:1024px;height:500px;overflow:hidden;font-family:Inter,sans-serif;
      background:linear-gradient(125deg,#FBF5EE 0%,#F6DEE6 58%,#FBE9D9 100%);
      color:#2B1626;display:flex;align-items:center;padding:0 74px;gap:56px;position:relative}
    .blob{position:absolute;border-radius:50%;opacity:.55}
    .b1{width:340px;height:340px;background:#F6DEE6;right:-80px;top:-120px}
    .b2{width:220px;height:220px;background:#D8EFEA;right:130px;bottom:-110px;opacity:.7}
    .mark{width:212px;height:212px;flex:none;filter:drop-shadow(0 18px 28px rgba(140,47,85,.16))}
    .copy{position:relative;z-index:1}
    h1{font-size:92px;font-weight:700;letter-spacing:-2.5px;color:#8C2F55;line-height:1}
    .tag{font-size:34px;font-weight:600;margin-top:18px;color:#2B1626}
    .chips{display:flex;gap:12px;margin-top:30px}
    .chip{font-size:19px;font-weight:600;color:#5A1B36;background:#FFFFFF;border:1.5px solid #E8D8CC;
      border-radius:999px;padding:11px 18px;box-shadow:0 6px 16px rgba(140,47,85,.07)}
    .chip.green{color:#0F4A44;background:#EAF7F4;border-color:#BFE5DF}
  </style></head><body>
    <div class="blob b1"></div><div class="blob b2"></div>
    <svg class="mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#FFFFFF"/>
      <ellipse cx="24" cy="25" rx="11" ry="14" fill="#8C2F55"/>
      <ellipse cx="19.5" cy="19" rx="3.2" ry="4.4" fill="#FBF5EE" opacity="0.55"/>
      <circle cx="35" cy="13" r="4" fill="#1E7A70"/>
    </svg>
    <div class="copy">
      <h1>Ovisphere</h1>
      <div class="tag">Your cycle. Your space.</div>
      <div class="chips">
        <div class="chip">Private by design</div>
        <div class="chip">No ads. No tracking.</div>
        <div class="chip green">Works offline</div>
      </div>
    </div>
  </body></html>`);
  await featurePage.evaluate(() => document.fonts.ready);
  await featurePage.screenshot({ path: path.join(outDir, 'feature-graphic-1024x500.png'), type: 'png' });
  await featurePage.close();

  // 3. Phone screenshots from the production build (360x800 CSS px at 3x = 1080x2400).
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: 'en-US',
  });
  const page = await context.newPage();
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(shotsDir, name), fullPage: false });
    console.log('wrote', path.relative(root, path.join(shotsDir, name)));
  };

  await page.goto(`${BASE}/`);
  await page.getByText('Choose your language').waitFor({ timeout: 90_000 });
  await shot('01-onboarding-language.png');

  await page.getByTestId('onboarding-continue').click();
  await page.getByText('When did your last period start?').waitFor();
  await page.getByTestId('period-today').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByText('Keep it private').waitFor();
  await shot('02-onboarding-privacy.png');

  await page.getByTestId('onboarding-continue').click();
  await page.getByText('Tell us about yourself').waitFor();
  await page.getByText('Working woman', { exact: true }).click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByText('How do you feel today?').waitFor({ timeout: 60_000 });
  await shot('03-today.png');

  for (const [route, waitText, file] of [
    ['/calendar', 'Calendar', '04-calendar.png'],
    ['/more', 'Care', '05-more.png'],
    ['/learn', 'Learn', '06-learn.png'],
    ['/warning-signs', 'Warning signs', '07-warning-signs.png'],
    ['/report', 'Doctor report', '08-doctor-report.png'],
  ]) {
    await page.goto(`${BASE}${route}`);
    await page.getByText(waitText).first().waitFor({ timeout: 60_000 });
    await shot(file);
  }
  await context.close();
} finally {
  if (browser) await browser.close();
  server.kill();
}

console.log(`Play assets are in ${path.relative(root, outDir)}/`);
