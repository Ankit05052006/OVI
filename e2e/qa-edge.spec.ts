import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function stubBackend(page: Page) {
  await page.route('**/v1/community/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ posts: [], preModerated: true }) }),
  );
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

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
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('check-in: 500-character limit, 501st blocked, emoji and Indian text saved', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  const note = page.getByTestId('checkin-note');
  await note.fill('a'.repeat(500));
  await expect.poll(() => note.inputValue().then((value) => value.length)).toBe(500);
  await note.focus();
  await page.keyboard.press('a');
  await expect.poll(() => note.inputValue().then((value) => value.length)).toBe(500);

  const indianText = '😊 অসুস্থ লাগছে, बेहतर हूँ';
  await note.fill(indianText);
  await expect(note).toHaveValue(indianText);
  await page.getByTestId('checkin-flow-2').click();
  await page.getByTestId('checkin-save').dblclick();
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  await page.reload();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('checkin-note')).toHaveValue(indianText);
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('calendar: year boundary, leap day, log and two-tap remove', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);
  await page.goto('/calendar');
  await expect(page.getByText('Your months, at a glance.')).toBeVisible({ timeout: 60_000 });

  // Move back from the current month to February 2024 (a past leap month),
  // across year boundaries. Future days are disabled, so the past leap day is used.
  const now = new Date();
  const monthsBack = (now.getFullYear() - 2024) * 12 + (now.getMonth() - 1);
  for (let i = 0; i < monthsBack; i += 1) await page.getByTestId('calendar-prev').click();
  await expect(page.getByText('February 2024')).toBeVisible();
  await expect(page.getByTestId('calendar-day-2024-02-29')).toBeEnabled();
  await page.getByTestId('calendar-day-2024-02-29').click();
  await page.getByTestId('period-start').click();
  await expect(page.getByTestId('history-card')).toContainText('29 Feb');
  await page.getByTestId('period-remove').click();
  await expect(page.getByTestId('period-remove')).toContainText('Tap again');
  await page.getByTestId('period-remove').click();
  await expect(page.getByTestId('period-start')).toBeVisible();
  await expect(page.getByTestId('history-card')).toHaveCount(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('backup restore rejects corrupted and truncated files without changing data', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await stubBackend(page);
  await onboard(page);

  await page.goto('/backup');
  await page.getByTestId('backup-text').fill('not a backup at all');
  await page.getByTestId('backup-passphrase-restore').fill('correct horse battery');
  await page.getByTestId('backup-restore').click();
  await expect(page.getByTestId('backup-restore-error')).toBeVisible();

  await page.getByTestId('backup-text').fill(
    '{"format":"ovisphere-backup","version":1,"kdf":"pbkdf2-sha256","cipher":"aes-256-gcm","iterations":100000,"salt":"c2FsdHNhbHRzYWx0c2FsdA==","iv":"aXZpdml2aXZpdg==","ciphertext":"Y2lwaGVydGV4dA',
  );
  await page.getByTestId('backup-restore').click();
  await expect(page.getByTestId('backup-restore-error')).toBeVisible();
  await expect(page.getByTestId('backup-restore-message')).toHaveCount(0);
  expect(errors, errors.join('\n')).toEqual([]);
});
