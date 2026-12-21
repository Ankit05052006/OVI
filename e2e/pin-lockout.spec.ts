import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function enterPin(page: Page, pin: string) {
  for (const digit of pin) {
    await page.getByTestId(`pin-key-${digit}`).first().click();
  }
}

test('PIN lockout after 5 wrong tries blocks the pad, survives reload and clears on success', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  // Onboarding with PIN 1234.
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('privacy-pin').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Create your PIN')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Enter the PIN again')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });

  // Lock the app from More.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('lock-now').click();
  await expect(page.getByText('Enter your PIN')).toBeVisible();

  // Four wrong tries show the normal error and do not lock yet.
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    await enterPin(page, '0000');
    await expect(page.getByTestId('pin-error')).toBeVisible();
    await expect(page.getByTestId('pin-locked')).toHaveCount(0);
  }

  // Fifth wrong try locks the pad for about 30 seconds.
  await enterPin(page, '0000');
  const locked = page.getByTestId('pin-locked');
  await expect(locked).toBeVisible();
  await expect(locked).toContainText(/Too many wrong tries\. Try again in \d+ seconds\./);
  const firstText = await locked.innerText();
  const firstSeconds = Number(firstText.match(/(\d+) seconds/)?.[1]);
  expect(firstSeconds).toBeGreaterThan(0);
  expect(firstSeconds).toBeLessThanOrEqual(30);
  await expect(page.getByTestId('pin-key-0').first()).toBeDisabled();
  await page.screenshot({ path: 'docs/screenshots/34-pin-lockout.png' });

  // Pressing digits while locked does nothing.
  await page.getByTestId('pin-key-1').first().click({ force: true });
  await expect(page.getByTestId('pin-dots')).toHaveAttribute('aria-label', 'PIN, 0 of 4 digits');

  // The lock survives a reload, and the countdown still runs.
  await page.reload();
  await expect(page.getByText('Enter your PIN')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('pin-locked')).toBeVisible();
  await expect(page.getByTestId('pin-key-0').first()).toBeDisabled();

  // After the wait ends the pad works again and the right PIN opens More.
  await expect(page.getByTestId('pin-locked')).toBeHidden({ timeout: 45_000 });
  await expect(page.getByTestId('pin-key-0').first()).toBeEnabled();
  await enterPin(page, '1234');
  await expect(page.getByText('Your space, your settings.')).toBeVisible({ timeout: 30_000 });

  // A correct unlock cleared the counter: one wrong try shows only the normal error.
  await page.getByTestId('lock-now').click();
  await expect(page.getByText('Enter your PIN')).toBeVisible();
  await enterPin(page, '0000');
  await expect(page.getByTestId('pin-error')).toBeVisible();
  await expect(page.getByTestId('pin-locked')).toHaveCount(0);
  await enterPin(page, '1234');
  await expect(page.getByText('Your space, your settings.')).toBeVisible({ timeout: 30_000 });

  expect(errors, errors.join('\n')).toEqual([]);
});
