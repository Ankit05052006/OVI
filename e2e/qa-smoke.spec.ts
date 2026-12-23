import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function stubBackend(page: Page) {
  await page.route('**/v1/community/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ posts: [], preModerated: true }) }),
  );
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function onboard(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Keep it private')).toBeVisible();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

const ROUTES: { path: string; testId?: string; text?: string }[] = [
  { path: '/today', text: 'Hello' },
  { path: '/calendar', text: 'Your months, at a glance.' },
  { path: '/more', testId: 'easy-mode-switch' },
  { path: '/kitchen', text: 'Recipe Kitchen' },
  { path: '/games', text: 'Games for you' },
  { path: '/trackers', text: 'My health trackers' },
  { path: '/planner', text: 'Weekly planner' },
  { path: '/tools', text: 'More tools' },
  { path: '/tool/remedies', text: 'Remedy checker' },
  { path: '/tool/bazaar', text: 'Bazaar and budget' },
  { path: '/tool/schemes', text: 'Scheme finder' },
  { path: '/tool/savings', text: 'Sakhi Savings' },
  { path: '/tool/passport', text: 'Health passport' },
  { path: '/tool/products', text: 'Period product guide' },
  { path: '/tool/routines', text: 'Micro routines' },
  { path: '/office', text: 'Work and wellbeing' },
  { path: '/community', testId: 'community-circles' },
  { path: '/profiles', text: 'Shared phone profiles' },
  { path: '/backup', text: 'Backup and restore' },
  { path: '/sync', text: 'Sync and recovery code' },
  { path: '/reminders', text: 'Reminders' },
  { path: '/report', text: 'Doctor report' },
  { path: '/warning-signs', text: 'Warning signs' },
  { path: '/share-signal', text: 'Share a signal' },
  { path: '/learn', testId: 'learn-card-cycle' },
  { path: '/privacy', text: 'Privacy' },
  { path: '/about', text: 'About Ovisphere' },
  { path: '/recipe/wb-shukto', testId: 'recipe-cook-mode' },
];

test('smoke: every route opens directly with no error, overflow or crash', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  for (const route of ROUTES) {
    await page.goto(route.path);
    if (route.testId) {
      await expect(page.getByTestId(route.testId).first(), route.path).toBeVisible({ timeout: 60_000 });
    } else if (route.text) {
      await expect(page.getByText(route.text, { exact: true }).first(), route.path).toBeVisible({ timeout: 60_000 });
    }
    expect(new URL(page.url()).pathname, route.path).toBe(route.path);
    await expect(page.getByText('Unmatched Route')).toHaveCount(0);
    await expectNoSidewaysScroll(page);
  }

  // Back navigation from Privacy returns to More.
  await page.goto('/more');
  await page.getByTestId('open-privacy').click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByTestId('back-row').first().click();
  await expect(page).toHaveURL(/\/more$/);
  await expect(page.getByTestId('easy-mode-switch')).toBeVisible();

  expect(errors, errors.join('\n')).toEqual([]);
});

test('localization: key routes render in Bengali and Hindi without overflow', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  const keyRoutes = ['/today', '/calendar', '/more', '/kitchen', '/games', '/trackers', '/planner', '/tools', '/office', '/community', '/profiles', '/backup', '/sync', '/reminders', '/report', '/warning-signs', '/share-signal', '/learn', '/privacy', '/about'];

  for (const lang of ['bn', 'hi'] as const) {
    await page.goto('/more');
    await page.getByTestId('open-language').click();
    await page.getByTestId(`language-${lang}`).click();
    await page.getByTestId('language-done').click();
    await expect(page.getByTestId('easy-mode-switch')).toBeVisible({ timeout: 30_000 });

    for (const path of keyRoutes) {
      await page.goto(path);
      await expect
        .poll(
          () =>
            page
              .locator('body')
              .innerText()
              .then((text) => {
                const trimmed = text.trim();
                return !trimmed.includes('Bundling...') && trimmed.length > 20;
              }),
          path,
        )
        .toBe(true);
      await expectNoSidewaysScroll(page);
    }

    const text = await page.locator('body').innerText();
    if (lang === 'bn') expect(text).toMatch(/[\u0980-\u09FF]/);
    else expect(text).toMatch(/[\u0900-\u097F]/);
  }

  expect(errors, errors.join('\n')).toEqual([]);
});

test('all six Learn cards open in English, Bengali and Hindi', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  const cards = ['cycle', 'products', 'cramps', 'iron', 'sleep', 'doctor'];
  for (const lang of ['en', 'bn', 'hi'] as const) {
    await page.goto('/more');
    await page.getByTestId('open-language').click();
    await page.getByTestId(`language-${lang}`).click();
    await page.getByTestId('language-done').click();
    await page.goto('/learn');
    for (const card of cards) {
      await page.getByTestId(`learn-card-${card}`).click();
      const body = page.getByTestId(`learn-body-${card}`);
      await expect(body).toBeVisible();
      const text = (await body.innerText()).trim();
      expect(text.length, `${lang} ${card}`).toBeGreaterThan(20);
      if (lang === 'bn') expect(text, `bn ${card}`).toMatch(/[\u0980-\u09FF]/);
      if (lang === 'hi') expect(text, `hi ${card}`).toMatch(/[\u0900-\u097F]/);
      await expectNoSidewaysScroll(page);
      await page.getByTestId(`learn-card-${card}`).click();
    }
  }

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Easy mode and dark mode keep key screens usable', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  const rootBackground = () =>
    page.getByText('Hello', { exact: true }).evaluate((el) => {
      let node: Element | null = el;
      while (node) {
        const color = getComputedStyle(node).backgroundColor;
        if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') return color;
        node = node.parentElement;
      }
      return '';
    });

  const lightBackground = await rootBackground();

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  const darkBackground = await rootBackground();
  expect(darkBackground).not.toBe(lightBackground);
  await page.screenshot({ path: 'docs/screenshots/qa-dark-today.png' });

  for (const path of ['/today', '/calendar', '/more', '/kitchen', '/games', '/trackers', '/planner', '/tools', '/community', '/profiles']) {
    await page.goto(path);
    await expect.poll(() => page.locator('body').innerText().then((text) => text.trim().length), path).toBeGreaterThan(20);
    await expectNoSidewaysScroll(page);
  }

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/more');
  const label = page.getByText('Easy mode', { exact: true });
  const before = await label.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await page.getByTestId('easy-mode-switch').click();
  await page.waitForTimeout(300);
  const after = await label.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(after).toBeGreaterThan(before);
  for (const path of ['/today', '/calendar', '/more', '/kitchen', '/games', '/community', '/profiles']) {
    await page.goto(path);
    await expect.poll(() => page.locator('body').innerText().then((text) => text.trim().length), path).toBeGreaterThan(20);
    await expectNoSidewaysScroll(page);
  }
  await page.goto('/today');
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  await page.screenshot({ path: 'docs/screenshots/qa-easy-today.png' });

  expect(errors, errors.join('\n')).toEqual([]);
});
