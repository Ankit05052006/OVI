import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('helper tools and extra games work in the browser', async ({ page }) => {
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

  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-tools').click();
  await expect(page.getByTestId('tool-remedies')).toBeVisible({ timeout: 30_000 });

  await page.getByTestId('tool-remedies').click();
  await expect(page.getByTestId('remedies-list')).toBeVisible();
  await expect(page.getByText('Warm compress').first()).toBeVisible();
  await page.getByTestId('back-row').last().click();

  await page.getByTestId('tool-bazaar').click();
  await expect(page.getByTestId('budget-covered')).toBeVisible();
  await page.getByTestId('budget-input').fill('80');
  await expect(page.getByTestId('budget-total')).toContainText('₹');
  await page.getByTestId('back-row').last().click();

  await page.getByTestId('tool-savings').click();
  await page.getByTestId('savings-create').click();
  await page.getByTestId('savings-add-month').click();
  await expect(page.getByText(/Saved so far: ₹300/)).toBeVisible();
  await page.getByTestId('back-row').last().click();

  await page.getByTestId('tool-products').click();
  await expect(page.getByTestId('product-recommended')).toHaveText('Washable cloth pad');
  await page.getByTestId('back-row').last().click();

  await page.getByTestId('tool-routines').click();
  await expect(page.getByText('Pelvic floor lift').first()).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/36-tools-routines.png' });

  // Extra games and learn listen control.
  await page.goto('/games');
  await page.getByTestId('game-proverb').click();
  await expect(page.getByTestId('proverb-quiz')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('proverb-quiz-option-0').click();
  await expect(page.getByTestId('proverb-quiz-next')).toBeVisible();

  await page.goto('/learn');
  await page.getByTestId('learn-card-cycle').click();
  await expect(page.getByTestId('learn-listen-cycle')).toBeVisible();
});
