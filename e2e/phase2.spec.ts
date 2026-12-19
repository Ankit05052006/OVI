import fs from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

function iso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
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
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible();
}

test('period logging, prediction, check-in, encrypted backup and restore', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  const today = new Date();
  const todayISO = iso(today);
  const firstStart = addDays(today, -40);
  const firstEnd = addDays(today, -36);
  const monthsBack =
    (today.getFullYear() - firstStart.getFullYear()) * 12 + (today.getMonth() - firstStart.getMonth());

  await onboard(page);
  await expect(page.getByTestId('learning-progress')).toContainText('0 of 2 periods logged');

  // Calendar: log an older, closed period.
  await page.getByTestId('tab-calendar').click();
  await expect(page.getByText('Your months, at a glance.')).toBeVisible();
  for (let i = 0; i < monthsBack; i += 1) await page.getByTestId('calendar-prev').click();
  await page.getByTestId(`calendar-day-${iso(firstStart)}`).click();
  await page.getByTestId('period-start').click();
  await expect(page.getByTestId('period-end')).toBeVisible();
  await page.getByTestId(`calendar-day-${iso(firstEnd)}`).click();
  await page.getByTestId('period-end').click();
  await expect(page.getByTestId('history-card')).toContainText('5 days');

  // Back to the current month: start a period today.
  for (let i = 0; i < monthsBack; i += 1) await page.getByTestId('calendar-next').click();
  await page.getByTestId(`calendar-day-${todayISO}`).click();
  await page.getByTestId('period-start').click();
  await expect(page.getByTestId('period-end')).toBeVisible();
  await expect(page.getByTestId('history-card')).toContainText('Ongoing');
  await page.screenshot({ path: 'docs/screenshots/12-calendar-logged.png' });

  // Today: prediction is ready after two periods.
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('next-period-range')).toBeVisible();
  const range = (await page.getByTestId('next-period-range').innerText()).trim();
  expect(range.length).toBeGreaterThan(3);
  await page.screenshot({ path: 'docs/screenshots/13-today-prediction.png' });

  // Today: check-in.
  await page.getByTestId('checkin-flow-3').click();
  await page.getByTestId('checkin-cramps-1').click();
  await page.getByTestId('checkin-mood-3').click();
  await page.getByTestId('checkin-energy-3').click();
  await page.getByTestId('checkin-sleep-3').click();
  await page.getByTestId('checkin-note').fill('Felt fine today');
  await page.getByTestId('checkin-save').click();
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');
  await page.screenshot({ path: 'docs/screenshots/14-today-checkin.png' });

  // Reload: data comes back from IndexedDB.
  await page.reload();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('next-period-range')).toBeVisible();
  await expect(page.getByTestId('checkin-note')).toHaveValue('Felt fine today');
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  // Backup: create an encrypted file.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-backup').click();
  await expect(page.getByTestId('backup-passphrase')).toBeVisible();
  await page.getByTestId('backup-passphrase').fill('correct horse battery');
  await page.getByTestId('backup-confirm').fill('correct horse battery');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('backup-create').click(),
  ]);
  const downloadPath = await download.path();
  const backupText = fs.readFileSync(downloadPath, 'utf8');
  expect(backupText).toContain('"format": "ovisphere-backup"');
  expect(backupText).not.toContain('Felt fine today');
  expect(backupText).not.toContain('cycle-');
  await expect(page.getByTestId('backup-created')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/15-backup.png' });

  // Change data: remove today's period, so prediction goes back to learning.
  await page.getByTestId('back-row').click();
  await page.getByTestId('tab-calendar').click();
  await page.getByTestId('period-remove').click();
  await page.getByTestId('period-remove').click();
  await expect(page.getByTestId('period-start')).toBeVisible();
  await page.getByTestId('tab-today').click();
  await expect(page.getByText('Still learning your cycle')).toBeVisible();

  // Restore: load the file, try a wrong passphrase, then the right one.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-backup').click();
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByTestId('backup-pick').click(),
  ]);
  await chooser.setFiles({
    name: 'ovisphere-backup.ovibackup',
    mimeType: 'application/json',
    buffer: Buffer.from(backupText, 'utf8'),
  });
  await expect(page.getByTestId('backup-text')).toHaveValue(/ovisphere-backup/);
  await page.getByTestId('backup-passphrase-restore').fill('wrong passphrase');
  await page.getByTestId('backup-restore').click();
  await expect(page.getByTestId('backup-restore-error')).toContainText('Could not open the backup');
  await page.getByTestId('backup-passphrase-restore').fill('correct horse battery');
  await page.getByTestId('backup-restore').click();
  await expect(page.getByTestId('backup-restore-message')).toContainText('Backup restored: 2 periods and 1 check-ins.');
  await page.screenshot({ path: 'docs/screenshots/16-backup-restored.png' });

  // Restored data is back on Today.
  await page.getByTestId('back-row').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('next-period-range')).toBeVisible();
  await expect(page.getByTestId('checkin-note')).toHaveValue('Felt fine today');
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  expect(errors, errors.join('\n')).toEqual([]);
});
