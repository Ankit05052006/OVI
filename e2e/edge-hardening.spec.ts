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
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('server down during sync shows a friendly error and keeps local data', async ({ page }) => {
  let failedRequests = 0;
  await page.route('**/v1/sync/**', (route) => {
    failedRequests += 1;
    return route.abort('failed');
  });
  await onboard(page);

  // Save a check-in before trying sync.
  await page.getByTestId('checkin-mood-3').click();
  await page.getByTestId('checkin-note').fill('Saved while server is down');
  await page.getByTestId('checkin-save').click();
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-sync').click();
  await page.getByTestId('sync-create').click();
  // Server unreachable or offline: an error message is shown, not a crash.
  await expect(page.getByTestId('sync-status')).toContainText(/server|internet|offline|connection|problem/i, {
    timeout: 30_000,
  });
  expect(failedRequests).toBeGreaterThan(0);
  await expect(page.getByTestId('sync-create')).toBeEnabled();

  // Local check-in is still intact after the failed sync.
  await page.getByTestId('back-row').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('checkin-note')).toHaveValue('Saved while server is down');
});

test('notification permission denied keeps reminders off and explains why', async ({ page }) => {
  await page.addInitScript(() => {
    class DeniedNotification {
      static permission = 'denied';
      static requestPermission = async () => 'denied';
      constructor() {}
    }
    Object.defineProperty(window, 'Notification', { value: DeniedNotification, configurable: true });
  });
  await onboard(page);
  await page.goto('/reminders');
  const toggle = page.getByTestId('reminders-daily-switch');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.getByTestId('reminders-status')).toHaveText(
    'Notifications are blocked. Allow them in your browser or phone settings.',
  );
  await expect(toggle.locator('input')).not.toBeChecked();
  // Reload: the denied toggle did not save as on.
  await page.reload();
  await expect(page.getByTestId('reminders-daily-switch').locator('input')).not.toBeChecked();
});
