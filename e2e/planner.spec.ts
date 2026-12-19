import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('weekly planner, shopping list, vault, journeys and widgets', async ({ page }) => {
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
  await page.getByTestId('open-planner').click();
  await expect(page.getByText('Weekly planner', { exact: true })).toBeVisible();
  await expect(page.getByTestId('planner-shopping')).toBeVisible();
  expect(await page.locator('[data-testid^="planner-item-"]').count()).toBeGreaterThan(0);
  await page.screenshot({ path: 'docs/screenshots/34-planner-week.png' });

  await page.getByTestId('planner-tab-vault').click();
  await page.getByTestId('vault-title').fill('Ma er doi');
  await page.getByTestId('vault-by').fill('Maa');
  await page.getByTestId('vault-ingredients').fill('milk, curd');
  await page.getByTestId('vault-steps').fill('Boil and set.');
  await page.getByTestId('vault-save').click();
  await expect(page.getByText('Ma er doi', { exact: true })).toBeVisible();
  await expect(page.getByTestId('vault-export')).toBeVisible();

  await page.getByTestId('planner-tab-journeys').click();
  await page.getByTestId('journey-iron').click();
  await page.getByTestId('journey-done').click();
  await expect(page.getByText('1 of 30 days')).toBeVisible();

  await page.getByTestId('planner-tab-widgets').click();
  await expect(page.getByTestId('widget-next-period')).toBeVisible();
  await expect(page.getByTestId('widget-today-recipe')).toBeVisible();
});
