import fs from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  permissions: ['notifications', 'clipboard-read', 'clipboard-write'],
});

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

test('reminders, doctor report, warning signs, share a signal and learn cards', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  const today = new Date();
  const todayISO = iso(today);
  const firstStart = addDays(today, -40);
  const firstEnd = addDays(today, -32);
  const monthsBack =
    (today.getFullYear() - firstStart.getFullYear()) * 12 + (today.getMonth() - firstStart.getMonth());

  await onboard(page);

  // Log a 9-day period 40 days ago and a period today.
  await page.getByTestId('tab-calendar').click();
  for (let i = 0; i < monthsBack; i += 1) await page.getByTestId('calendar-prev').click();
  await page.getByTestId(`calendar-day-${iso(firstStart)}`).click();
  await page.getByTestId('period-start').click();
  await page.getByTestId(`calendar-day-${iso(firstEnd)}`).click();
  await page.getByTestId('period-end').click();
  for (let i = 0; i < monthsBack; i += 1) await page.getByTestId('calendar-next').click();
  await page.getByTestId(`calendar-day-${todayISO}`).click();
  await page.getByTestId('period-start').click();
  await expect(page.getByTestId('period-end')).toBeVisible();

  // Today: check-in with good mood and high energy, and a note.
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('next-period-range')).toBeVisible();
  await page.getByTestId('checkin-flow-2').click();
  await page.getByTestId('checkin-mood-3').click();
  await page.getByTestId('checkin-energy-3').click();
  await page.getByTestId('checkin-note').fill('Felt fine today');
  await page.getByTestId('checkin-save').click();
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  await page.getByTestId('tab-more').click();

  // Reminders.
  await page.getByTestId('open-reminders').click();
  await expect(page.getByText('Gentle local reminders on this phone. No account, no server.')).toBeVisible();
  await page.getByTestId('reminders-daily-switch').click();
  await expect(page.getByTestId('reminders-status')).toHaveText('Reminders updated.');
  await page.getByTestId('reminder-time-18:00').click();
  await page.getByTestId('reminders-period-switch').click();
  await expect(page.getByTestId('reminders-status')).toHaveText('Reminders updated.');
  await expect(page.getByTestId('reminders-web-note')).toContainText('only while Ovisphere is open');
  await page.screenshot({ path: 'docs/screenshots/17-reminders.png' });

  // Reminder settings survive a reload.
  await page.reload();
  await expect(page.getByTestId('reminders-daily-switch')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('reminder-time-18:00')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('reminder-time-18:00')).toBeVisible();
  await page.getByTestId('back-row').click();

  // Doctor report.
  await expect(page.getByTestId('open-report')).toBeVisible();
  await page.getByTestId('open-report').click();
  const preview = page.getByTestId('report-preview');
  await expect(preview).toContainText('Ovisphere health report');
  await expect(preview).toContainText('This report is not a diagnosis. Show it to a doctor.');
  await expect(preview).toContainText('Periods logged: 2');
  await expect(preview).toContainText('Felt fine today');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('report-share').click(),
  ]);
  const reportPath = await download.path();
  const reportText = fs.readFileSync(reportPath, 'utf8');
  const todayLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(today);
  expect(reportText).toContain('Periods logged: 2');
  expect(reportText).toContain(`- ${todayLabel}: Felt fine today`);
  await expect(page.getByTestId('report-status')).toHaveText('Report saved as a text file.');
  await page.screenshot({ path: 'docs/screenshots/18-doctor-report.png', fullPage: true });
  await page.getByTestId('back-row').click();

  // Warning signs: personal flag from the 9-day period.
  await page.getByTestId('open-warning-signs').click();
  await expect(page.getByTestId('warning-flag-longPeriod')).toContainText('longer than 7 days');
  await expect(page.getByText('Get help now')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/19-warning-signs.png' });
  await page.getByTestId('back-row').click();

  // Share a signal.
  await page.getByTestId('open-share-signal').click();
  await expect(page.getByTestId('signal-today')).toHaveText('Having a steadier week', { timeout: 60_000 });
  await page.getByTestId('signal-create').click();
  await expect(page.getByTestId('signal-error')).toHaveText('Add a name or nickname first.');
  await page.getByTestId('signal-recipient').fill('Maa');
  await page.getByTestId('signal-create').click();
  const grant = page.locator('[data-testid^="signal-grant-"]');
  await expect(grant).toHaveCount(1);
  await expect(grant).toContainText('Maa');
  await expect(grant).toContainText('Shared as a signal, not data.');
  await expect(grant).not.toContainText('Felt fine today');
  await page.locator('[data-testid^="signal-copy-"]').click();
  await expect(page.getByTestId('signal-status')).toHaveText('Message ready. Paste it in a chat.');
  await page.screenshot({ path: 'docs/screenshots/20-share-signal.png' });
  await page.locator('[data-testid^="signal-revoke-"]').click();
  await expect(page.getByTestId('signal-none')).toBeVisible();
  await expect(page.locator('[data-testid^="signal-past-"]')).toContainText('Revoked');

  // Signals are saved on this device.
  await page.reload();
  await expect(page.locator('[data-testid^="signal-past-"]')).toContainText('Revoked', { timeout: 60_000 });
  await page.getByTestId('back-row').click();

  // Learn cards open and close.
  await expect(page.getByTestId('open-learn')).toBeVisible();
  await page.getByTestId('open-learn').click();
  await expect(page.getByTestId('learn-body-cramps')).toHaveCount(0);
  await page.getByTestId('learn-card-cramps').click();
  await expect(page.getByTestId('learn-body-cramps')).toContainText('warm bottle');
  await page.screenshot({ path: 'docs/screenshots/21-learn.png' });
  await page.getByTestId('learn-card-cramps').click();
  await expect(page.getByTestId('learn-body-cramps')).toHaveCount(0);
  await page.getByTestId('back-row').click();
  await expect(page.getByTestId('open-learn')).toBeVisible();

  expect(errors, errors.join('\n')).toEqual([]);
});
