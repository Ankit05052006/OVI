import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function onboardVillage(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Keep it private')).toBeVisible();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  // Village / low-literacy stage is offered with the other stages.
  await expect(page.getByTestId('life-stage-village')).toBeVisible();
  await page.getByTestId('life-stage-village').click();
  await page.getByTestId('life-stage-homemaker').click();
  await page.screenshot({ path: 'docs/screenshots/33-onboarding-village-stage.png' });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('M1: Explore hub, garden, Ovi, daily loop cards and reminder budget', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await onboardVillage(page);

  // Life stage is saved and can be changed in More.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-life-stage').click();
  await expect(page.getByTestId('life-stage-village')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('life-stage-done').click();

  // Explore tab is reachable and lists module cards ordered for the picked stages.
  await expect(page.getByTestId('tab-explore')).toBeVisible();
  await page.getByTestId('tab-explore').click();
  await expect(page.getByText('Every part of Ovisphere in one place.', { exact: false })).toBeVisible();
  for (const id of ['garden', 'kitchen', 'games', 'learn', 'reminders']) {
    await expect(page.getByTestId(`explore-${id}`), id).toBeVisible();
  }
  await page.screenshot({ path: 'docs/screenshots/34-explore-hub.png' });

  // Wellness Garden screen: water, stretch, rest, no wilting, plants unlock through use.
  await page.getByTestId('explore-garden').click();
  await expect(page.getByText('Wellness Garden').filter({ visible: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('garden-next-plant')).toBeVisible();
  await expect(page.getByTestId('garden-plant-sprout')).toBeVisible();
  await page.getByTestId('garden-screen-water').click();
  await expect(page.getByTestId('garden-message')).toBeVisible();
  await page.getByTestId('garden-screen-stretch').click();
  await page.getByTestId('garden-screen-rest').click();
  await expect(page.getByTestId('garden-rest-blooms')).toContainText('1 rest blooms');
  await page.getByTestId('garden-screen-water').click();
  await expect(page.getByTestId('garden-water-count')).toContainText('2 of 8');
  await page.screenshot({ path: 'docs/screenshots/35-wellness-garden.png' });
  await page.getByTestId('back-row').click();

  // Today has the daily loop stack: check-in, cook, nudge, quiz, My Time, wind-down.
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('ovi-guide')).toBeVisible();
  await expect(page.getByText("Today's gentle loop")).toBeVisible();
  await expect(page.getByTestId('loop-card-checkin')).toBeVisible();
  await expect(page.getByTestId('today-recipe-card')).toBeVisible();
  await expect(page.getByTestId('garden-card')).toBeVisible();
  await expect(page.getByTestId('loop-card-quiz')).toBeVisible();
  await expect(page.getByTestId('mytime-card')).toBeVisible();
  await expect(page.getByTestId('winddown-card')).toBeVisible();
  await expect(page.getByTestId('draft-label')).toBeVisible();

  // Ovi voice button appears when the browser has text to speech.
  const hasSpeech = await page.evaluate(() => typeof window.speechSynthesis !== 'undefined');
  if (hasSpeech) {
    await expect(page.getByTestId('ovi-guide-listen')).toBeVisible();
  }

  // Daily 3-question quiz on Today.
  for (let i = 0; i < 3; i += 1) {
    await page.getByTestId('today-quiz-option-0').click();
    await expect(page.getByTestId('today-quiz-why')).toBeVisible();
    await page.getByTestId('today-quiz-next').click();
  }
  await expect(page.getByTestId('today-quiz-result')).toBeVisible();
  await expect(page.getByTestId('today-quiz-saved')).toBeVisible();

  // Evening "My Time" timer starts and resets.
  await expect(page.getByTestId('mytime-clock')).toHaveText('15:00');
  await page.getByTestId('mytime-toggle').click();
  await expect(page.getByTestId('mytime-toggle')).toContainText('Pause');
  await page.getByTestId('mytime-reset').click();
  await expect(page.getByTestId('mytime-clock')).toHaveText('15:00');

  // Night wind-down can be marked done.
  await page.getByTestId('winddown-done').click();
  await expect(page.getByTestId('winddown-done-note')).toBeVisible();

  // Skip a card: it hides for today and stays hidden after a reload.
  await page.getByTestId('loop-skip-checkin').click();
  await expect(page.getByTestId('loop-card-checkin')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('loop-card-quiz')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('loop-card-checkin')).toHaveCount(0);
  await page.getByTestId('loop-skip-cook').click();
  await expect(page.getByTestId('today-recipe-card')).toHaveCount(0);

  // Recipe cooked adds a garden step.
  await page.goto('/kitchen');
  await expect(page.getByTestId('draft-label')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('recipe-card-wb-shukto').click();
  await expect(page.getByTestId('recipe-cooked')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('recipe-cooked').click();
  await expect(page.getByTestId('recipe-cooked-note')).toBeVisible();

  // Reminders allow up to 3 user-chosen times a day.
  await page.goto('/reminders');
  await expect(page.getByTestId('reminders-budget-note')).toContainText('At most 3 reminders a day');
  await page.getByTestId('reminder-time-12:00').click();
  await page.getByTestId('reminder-time-20:00').click();
  await expect(page.getByTestId('reminder-time-20:00')).toHaveAttribute('aria-checked', 'true');
  // A fourth time is not added; the first three stay selected.
  await page.getByTestId('reminder-time-21:00').click();
  await expect(page.getByTestId('reminder-time-21:00')).toHaveAttribute('aria-checked', 'false');
  await page.screenshot({ path: 'docs/screenshots/36-reminder-times.png' });

  expect(errors, errors.join('\n')).toEqual([]);
});
