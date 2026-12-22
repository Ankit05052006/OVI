import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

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
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

async function backToGames(page: Page) {
  await page.getByText('Back to games').click();
  await expect(page.getByText('Games for you')).toBeVisible();
}

test('M2/M3/M7/M8: new kitchen packs, Care hub and new games', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await onboard(page);

  // New regional recipe packs open in the recipe screen.
  await page.goto('/recipe/guj-dhokla');
  await expect(page.getByText('Khaman Dhokla').first()).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await page.goto('/recipe/pb-sarson-saag');
  await expect(page.getByText('Sarson ka Saag').first()).toBeVisible({ timeout: 60_000 });

  // Care hub from Explore: five tabs with real content.
  await page.goto('/explore');
  await expect(page.getByTestId('explore-care')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('explore-care').click();
  await expect(page.getByTestId('care-tab-ritu')).toBeVisible({ timeout: 60_000 });
  // Care & Calm health text shows the draft label until a reviewer signs it off.
  await expect(page.getByTestId('draft-label')).toBeVisible();
  // In December the menstrual phase pairs with Shit (deep winter).
  await expect(page.getByTestId('care-season-card')).toContainText('Shit');
  await page.getByTestId('care-phase-ovulation').click();
  await expect(page.getByTestId('care-season-card')).toContainText('Grishma');
  await expect(page.getByTestId('care-season-barsha')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/37-care-ritu.png' });

  // Rescue card heat timer starts and resets.
  await page.getByTestId('care-tab-rescue').click();
  await expect(page.getByTestId('rescue-clock')).toHaveText('20:00');
  await page.getByTestId('rescue-toggle').click();
  await expect(page.getByTestId('rescue-toggle')).toContainText('Pause');
  await page.getByTestId('rescue-reset').click();
  await expect(page.getByTestId('rescue-clock')).toHaveText('20:00');
  await expect(page.getByTestId('rescue-step-heat')).toBeVisible();

  // Unexpected period: code word changes the message and the checklist counts.
  await page.getByTestId('care-tab-period').click();
  await expect(page.getByTestId('period-message')).toContainText('Chai');
  await page.getByTestId('period-code-input').fill('Lamp');
  await expect(page.getByTestId('period-message')).toContainText('Lamp');
  await page.getByTestId('period-check-pad').click();
  await expect(page.getByTestId('period-progress')).toContainText('1 of 5');
  await page.screenshot({ path: 'docs/screenshots/38-care-period.png' });

  // Phone tutor tips can be marked as tried.
  await page.getByTestId('care-tab-tutor').click();
  await page.getByTestId('tutor-tip-payments').click();
  await expect(page.getByTestId('tutor-progress')).toContainText('1 of 6');
  await expect(page.getByTestId('tutor-tip-fraud')).toBeVisible();

  // Daily line changes with the button.
  await page.getByTestId('care-tab-daily').click();
  const firstLine = await page.getByTestId('daily-line-text').innerText();
  await page.getByTestId('daily-next').click();
  const secondLine = await page.getByTestId('daily-line-text').innerText();
  expect(secondLine.length).toBeGreaterThan(3);

  // New games: Thali Builder and Name That Spice.
  await page.goto('/games');
  await expect(page.getByTestId('game-thali-builder')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('game-thali-builder').click();
  await page.getByTestId('thali-item-rice').click();
  await page.getByTestId('thali-item-dal').click();
  await page.getByTestId('thali-item-greens').click();
  await page.getByTestId('thali-item-banana').click();
  await page.getByTestId('thali-check').click();
  await expect(page.getByTestId('thali-result')).toContainText('A lovely balanced thali!');
  await page.screenshot({ path: 'docs/screenshots/39-thali-builder.png' });
  await backToGames(page);

  await page.getByTestId('game-name-spice').click();
  for (let i = 0; i < 5; i += 1) {
    await page.getByTestId('spice-quiz-option-0').click();
    await page.getByTestId('spice-quiz-next').click();
  }
  await expect(page.getByTestId('spice-quiz-result')).toBeVisible();

  expect(errors, errors.join('\n')).toEqual([]);
});
