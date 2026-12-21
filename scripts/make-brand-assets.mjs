#!/usr/bin/env node
// Generates the Ovisphere brand icons and splash from the app mark.
// Usage: node scripts/make-brand-assets.mjs
// Writes: assets/images/{icon,android-icon-foreground,android-icon-background,
//         android-icon-monochrome,splash-icon,favicon}.png and docs/play-assets/icon-512.png

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = (name) => path.join(root, 'assets', 'images', name);

const CREAM = '#FBF5EE';
const PINK_SOFT = '#F6DEE6';
const PLUM = '#8C2F55';
const TEAL = '#1E7A70';

// The mark drawn in a 0..1024 square. `shift` moves it up for optical centering.
function markSvg({ circle = true, whiteOnly = false } = {}) {
  const fillCircle = whiteOnly ? '#FFFFFF' : PINK_SOFT;
  const fillBody = whiteOnly ? '#FFFFFF' : PLUM;
  const fillDot = whiteOnly ? '#FFFFFF' : TEAL;
  return `
    ${circle ? `<circle cx="512" cy="512" r="330" fill="${fillCircle}"/>` : ''}
    <ellipse cx="512" cy="528" rx="158" ry="202" fill="${fillBody}"/>
    ${whiteOnly ? '' : `<ellipse cx="448" cy="442" rx="45" ry="62" fill="${CREAM}" opacity="0.55"/>`}
    <circle cx="676" cy="366" r="56" fill="${fillDot}"/>`;
}

async function render(page, { size, width, height, background, svg }) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;width:${width}px;height:${height}px;
    overflow:hidden;background:${background ?? 'transparent'}">
    <svg width="${width}" height="${height}" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">${svg}</svg>
  </body></html>`);
  return page.screenshot({
    type: 'png',
    omitBackground: background === undefined,
    clip: { x: 0, y: 0, width, height },
  });
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  // 1. Main app icon: 1024 x 1024, opaque cream.
  fs.writeFileSync(img('icon.png'), await render(page, { size: 1024, width: 1024, height: 1024, background: CREAM, svg: markSvg() }));

  // 2. Android adaptive icon foreground: 1024 x 1024, transparent, mark inside the safe zone.
  fs.writeFileSync(
    img('android-icon-foreground.png'),
    await render(page, {
      size: 1024,
      width: 1024,
      height: 1024,
      background: undefined,
      svg: `<g transform="translate(512 512) scale(0.86) translate(-512 -512)">${markSvg()}</g>`,
    }),
  );

  // 3. Android adaptive icon background: 1024 x 1024, solid cream.
  fs.writeFileSync(img('android-icon-background.png'), await render(page, { size: 1024, width: 1024, height: 1024, background: CREAM, svg: '' }));

  // 4. Android monochrome icon: white silhouette, transparent background.
  fs.writeFileSync(
    img('android-icon-monochrome.png'),
    await render(page, {
      size: 1024,
      width: 1024,
      height: 1024,
      background: undefined,
      svg: `<g transform="translate(512 512) scale(0.86) translate(-512 -512)">${markSvg({ circle: false, whiteOnly: true })}</g>`,
    }),
  );

  // 5. Splash icon: 512 x 512, transparent.
  fs.writeFileSync(
    img('splash-icon.png'),
    await render(page, { size: 512, width: 512, height: 512, background: undefined, svg: markSvg() }),
  );

  // 6. Favicon: 64 x 64, opaque cream.
  fs.writeFileSync(img('favicon.png'), await render(page, { size: 64, width: 64, height: 64, background: CREAM, svg: markSvg() }));

  // 7. Play icon: 512 x 512, opaque cream.
  const playDir = path.join(root, 'docs', 'play-assets');
  fs.mkdirSync(playDir, { recursive: true });
  fs.writeFileSync(path.join(playDir, 'icon-512.png'), await render(page, { size: 512, width: 512, height: 512, background: CREAM, svg: markSvg() }));
} finally {
  await browser.close();
}

for (const f of ['icon.png', 'android-icon-foreground.png', 'android-icon-background.png', 'android-icon-monochrome.png', 'splash-icon.png', 'favicon.png']) {
  const b = fs.readFileSync(img(f));
  console.log(f, `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, b.length, 'bytes');
}
console.log('icon-512.png', fs.readFileSync(path.join(root, 'docs', 'play-assets', 'icon-512.png')).length, 'bytes');
