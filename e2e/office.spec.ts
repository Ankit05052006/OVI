import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('office phase: breaks, rights, leave note and anonymous pulse', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });

  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-office').click();
  await expect(page.getByTestId('office-breaks')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('burnout-1').click();
  await page.getByTestId('burnout-1').click();
  await page.getByTestId('burnout-2').click();
  await page.getByTestId('burnout-2').click();
  await expect(page.getByTestId('burnout-result')).toBeVisible();

  await page.getByTestId('office-tab-rights').click();
  await expect(page.getByText('Know your rights')).toBeVisible();
  await page.getByTestId('leave-days').fill('2');
  await page.getByTestId('leave-reason').fill('health check-up');
  await page.getByTestId('leave-create').click();
  await expect(page.getByTestId('leave-text')).toContainText('2 days');
  await expect(page.getByTestId('leave-copy')).toBeVisible();

  await page.getByTestId('office-tab-pulse').click();
  await page.getByTestId('pulse-org').fill('acme');
  await page.getByTestId('pulse-mood-4').click();
  await page.getByTestId('pulse-stress-2').click();
  await page.getByTestId('pulse-send').click();
  await expect(page.getByTestId('pulse-status')).toBeVisible();
  await page.getByTestId('pulse-average').click();
  await expect(page.getByTestId('pulse-average-note')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/37-office-pulse.png' });
});
