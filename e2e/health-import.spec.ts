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

test('M9: health import screen — manual entry, encrypted save, reload, invalid value and delete', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await onboard(page);

  // Explore card opens the health import screen; the draft label is visible.
  await page.goto('/explore');
  await expect(page.getByTestId('explore-health-import')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('explore-health-import').click();
  await expect(page.getByTestId('health-import-manual')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await expect(page.getByTestId('health-empty')).toBeVisible();

  // In the web preview the device button shows an honest note.
  await page.getByTestId('health-import-connect').click();
  await expect(page.getByTestId('health-import-result')).toContainText('not available in the web preview');

  // Add steps by hand.
  await page.getByTestId('health-metric-steps').click();
  await page.getByTestId('health-value-input').fill('5000');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-import-result')).toContainText('Reading saved on this phone.');
  await expect(page.getByTestId('health-summary')).toContainText('Steps total: 5000');
  await expect(page.getByTestId('health-readings')).toContainText('5000');

  // Reload: the reading is read back from encrypted local storage.
  await page.reload();
  await expect(page.getByTestId('health-summary')).toContainText('Steps total: 5000', { timeout: 60_000 });

  // Add sleep: 450 minutes shows as 7h 30m.
  await page.getByTestId('health-metric-sleep').click();
  await page.getByTestId('health-value-input').fill('450');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-sum-sleep')).toContainText('7h 30m');

  // Heart rate 999 is outside the safe range and is not saved.
  await page.getByTestId('health-metric-heartRate').click();
  await page.getByTestId('health-value-input').fill('999');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-import-result')).toContainText('between 20 and 260');
  await expect(page.getByTestId('health-sum-heart')).toContainText('—');
  await page.screenshot({ path: 'docs/screenshots/40-health-import.png' });

  // Delete all readings and check that the empty state comes back after reload.
  await page.getByTestId('health-clear').click();
  await expect(page.getByTestId('health-import-result')).toContainText('All readings were deleted from this phone.');
  await expect(page.getByTestId('health-empty')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('health-empty')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('health-summary')).not.toContainText('Steps total: 5000');

  expect(errors, errors.join('\n')).toEqual([]);
});
