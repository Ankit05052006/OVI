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
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('recipe kitchen: daily card, filters, pantry match and cooking mode', async ({ page }) => {
  await onboard(page);

  // Today has the daily recipe card.
  await expect(page.getByTestId('today-recipe-card')).toBeVisible();
  await page.getByTestId('today-recipe-open').click();
  await expect(page.getByTestId('recipe-cook-mode')).toBeVisible();

  // Go to the Kitchen through More.
  await page.goto('/kitchen');
  await expect(page.getByText('Recipe Kitchen')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('kitchen-results')).toContainText('120 recipes');

  // Filter to fish recipes.
  await page.getByTestId('kitchen-filter-fish').click();
  await expect(page.getByTestId('kitchen-results')).not.toContainText('120 recipes');

  // Find Shukto and open cooking mode.
  await page.getByTestId('kitchen-filter-all').first().click();
  await page.getByTestId('kitchen-search').fill('Shukto');
  await page.getByTestId('recipe-card-wb-shukto').click();
  await expect(page.getByTestId('recipe-cook-mode')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('recipe-cook-mode').click();
  await expect(page.getByTestId('cook-step-count')).toHaveText('Step 1 of 4');
  await page.getByTestId('cook-next').click();
  await expect(page.getByTestId('cook-step-count')).toHaveText('Step 2 of 4');
  await page.getByTestId('cook-next').click();
  await expect(page.getByTestId('cook-step-count')).toHaveText('Step 3 of 4');
  await expect(page.getByTestId('cook-timer')).toBeVisible();
  await page.getByTestId('cook-timer-toggle').click();
  await expect(page.getByTestId('cook-timer-toggle')).toContainText('Pause');
  await page.screenshot({ path: 'docs/screenshots/26-cooking-mode.png' });
  await page.getByTestId('cook-exit').click();

  // Pantry: pick ingredients and get ranked matches.
  await page.goto('/kitchen');
  await page.getByTestId('kitchen-tab-pantry').click();
  await page.getByTestId('pantry-potato').click();
  await page.getByTestId('pantry-chickpea').click();
  await page.getByTestId('pantry-coconut').click();
  await page.getByTestId('pantry-find').click();
  await expect(page.getByText('Best matches for your kitchen')).toBeVisible();
  await expect(page.locator('[data-testid^="pantry-missing-"]').first()).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/27-pantry-match.png' });
});
