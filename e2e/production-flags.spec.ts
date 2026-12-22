import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

// Runs only against the production static export (dist/), never the dev server:
//   pnpm export:web && node scripts/serve-dist.mjs &
//   E2E_BASE_URL=http://127.0.0.1:8081 E2E_PRODUCTION=1 npx playwright test e2e/production-flags.spec.ts --workers=1
test.skip(process.env.E2E_PRODUCTION !== '1', 'requires the production static build');

async function onboard(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Keep it private')).toBeVisible();
  // Terms and medical disclaimer are shown during onboarding.
  await expect(page.getByText('Wellness only, not medical care')).toBeVisible();
  await expect(page.getByTestId('onboarding-terms')).toBeVisible();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('production build hides unfinished modules and labels draft health text', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  await onboard(page);

    // Today: the M1 loop is on (recipe card, garden nudge, daily quiz, My Time) with the draft label.
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await expect(page.getByTestId('today-recipe-card')).toBeVisible();
  await expect(page.getByTestId('garden-card')).toBeVisible();
  await expect(page.getByTestId('loop-card-quiz')).toBeVisible();
  await expect(page.getByTestId('mytime-card')).toBeVisible();
  await expect(page.getByTestId('winddown-card')).toBeVisible();
  await expect(page.getByTestId('checkin-save')).toBeVisible();

  // Explore hub is a tab and lists the M1 modules.
  await expect(page.getByTestId('tab-explore')).toBeVisible();
  await page.getByTestId('tab-explore').click();
  await expect(page.getByTestId('explore-garden')).toBeVisible();
  await expect(page.getByTestId('explore-kitchen')).toBeVisible();
  await expect(page.getByTestId('explore-games')).toBeVisible();

  // More shows the stable core, games and kitchen, and hides the unreviewed extras.
  await page.goto('/more');
  for (const id of ['open-learn', 'open-report', 'open-warning-signs', 'open-share-signal', 'open-reminders', 'open-games', 'open-kitchen', 'open-backup', 'open-sync', 'open-privacy', 'open-about', 'open-profiles']) {
    await expect(page.getByTestId(id), id).toBeVisible();
  }
  for (const id of ['open-trackers', 'open-planner', 'open-tools', 'open-office', 'open-community', 'disguise-switch']) {
    await expect(page.getByTestId(id), id).toHaveCount(0);
  }

  // Games and Recipe Kitchen are on in production and still show the draft label.
  await page.goto('/games');
  await expect(page.getByText('Games for you')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await expect(page.getByTestId('game-daily-quiz')).toBeVisible();
  await page.goto('/kitchen');
  await expect(page.getByTestId('kitchen-results')).toContainText('132 recipes', { timeout: 30_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();

  // Care & Calm is on in production and shows the draft health label.
  await page.goto('/care');
  await expect(page.getByTestId('care-tab-ritu')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();

  // Disabled module routes are not reachable: they show Soon.
  for (const route of ['/community', '/office', '/trackers', '/planner', '/tools', '/tool/remedies', '/health-import']) {
    await page.goto(route);
    await expect(page.getByTestId('coming-soon'), route).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('This part is not ready for release yet.'), route).toBeVisible();
  }

  // Learn shows draft label and no voice button (voice is not device-tested).
  await page.goto('/learn');
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await page.getByTestId('learn-card-cycle').click();
  await expect(page.getByTestId('learn-body-cycle')).toBeVisible();
  await expect(page.getByTestId('learn-listen-cycle')).toHaveCount(0);

  // Warning signs use "consider talking to a doctor" and show a draft label.
  await page.goto('/warning-signs');
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await expect(page.getByText('Consider talking to a doctor if you notice')).toBeVisible();

  // About shows the medical disclaimer, terms and support links.
  await page.goto('/about');
  await expect(page.getByText('Wellness only, not medical care')).toBeVisible();
  await expect(page.getByTestId('about-terms')).toBeVisible();
  await expect(page.getByTestId('about-support')).toBeVisible();
  await expect(page.getByTestId('about-privacy-policy')).toBeVisible();

  expect(errors, errors.join('\n')).toEqual([]);
});
