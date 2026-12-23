import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function onboard(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('life-stage-senior').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

async function backToGames(page: Page) {
  await page.getByText('Back to games').click();
  await expect(page.getByText('Games for you')).toBeVisible();
}

test('games: one for each age group, daily quiz and garden reward', async ({ page }) => {
  await onboard(page);
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-games').click();
  await expect(page.getByText('Games for you')).toBeVisible({ timeout: 60_000 });

  // Ovi's pick for today is shown above the list.
  await expect(page.getByTestId('game-of-the-day')).toBeVisible();
  await expect(page.getByTestId('game-of-the-day')).toContainText("Ovi's pick for today");

  // All five games are visible for the picked stages.
  for (const id of ['daily-quiz', 'myth-buster', 'focus-sprint', 'alpona', 'memory-match']) {
    await expect(page.getByTestId(`game-${id}`)).toBeVisible();
  }

  // Daily quiz: 3 questions with Ovi, then a new set appears.
  await page.getByTestId('game-daily-quiz').click();
  await expect(page.getByTestId('quiz-listen')).toBeVisible();
  const firstSet = await page.getByTestId('quiz-question').innerText();
  for (let i = 0; i < 3; i += 1) {
    await page.getByTestId('quiz-option-0').click();
    await expect(page.getByTestId('quiz-why')).toBeVisible();
    await page.getByTestId('quiz-next').click();
  }
  await expect(page.getByTestId('quiz-result')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/28-daily-quiz.png' });
  await page.getByTestId('quiz-again').click();
  await expect(page.getByTestId('daily-quiz')).toBeVisible();
  await expect(page.getByTestId('quiz-question')).not.toHaveText(firstSet);
  // Finish the new set too, then go back to the game list.
  for (let i = 0; i < 3; i += 1) {
    await page.getByTestId('quiz-option-0').click();
    await page.getByTestId('quiz-next').click();
  }
  await expect(page.getByTestId('quiz-result')).toBeVisible();
  await backToGames(page);

  // Myth Buster (Girls / women): 5 statements per set.
  await page.getByTestId('game-myth-buster').click();
  await expect(page.getByTestId('myth-listen')).toBeVisible();
  for (let i = 0; i < 5; i += 1) {
    await page.getByTestId('myth-choice-fact').click();
    await expect(page.getByTestId('myth-why')).toBeVisible();
    await page.getByTestId('myth-next').click();
  }
  await expect(page.getByTestId('myth-result')).toBeVisible();
  await backToGames(page);

  // Focus Sprint (Working women).
  await page.getByTestId('game-focus-sprint').click();
  await expect(page.getByTestId('focus-clock')).toHaveText('25:00');
  await page.getByTestId('focus-toggle').click();
  await expect(page.getByTestId('focus-toggle')).toContainText('Pause');
  await page.getByTestId('focus-done').click();
  await expect(page.getByTestId('focus-break')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/29-focus-break.png' });
  await backToGames(page);

  // Alpona Designer (Homemakers): mirror painting, colour pick, undo and save.
  await page.getByTestId('game-alpona').click();
  await expect(page.getByTestId('alpona-mirror')).toContainText('Mirror: on');
  await page.getByTestId('alpona-color-2').click();
  await page.getByTestId('alpona-cell-0').click();
  await expect(page.getByTestId('alpona-painted')).toContainText('4 of 49');
  await page.getByTestId('alpona-undo').click();
  await expect(page.getByTestId('alpona-painted')).toContainText('0 of 49');
  await page.getByTestId('alpona-cell-0').click();
  await page.getByTestId('alpona-cell-24').click();
  await expect(page.getByTestId('alpona-painted')).toContainText('5 of 49');
  await page.getByTestId('alpona-mirror').click();
  await expect(page.getByTestId('alpona-mirror')).toContainText('Mirror: off');
  await page.getByTestId('alpona-save').click();
  await expect(page.getByTestId('alpona-saved')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/30-alpona.png' });
  await backToGames(page);

  // Memory Match (Seniors).
  await page.getByTestId('game-memory-match').click();
  await expect(page.getByTestId('memory-progress')).toContainText('Moves: 0');
  await page.getByTestId('memory-card-0').click();
  await page.getByTestId('memory-card-1').click();
  await expect(page.getByTestId('memory-progress')).toContainText('Moves: 1');
  await page.screenshot({ path: 'docs/screenshots/31-memory-match.png' });
});
