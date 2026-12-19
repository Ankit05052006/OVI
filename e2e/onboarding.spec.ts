import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function enterPin(page: Page, pin: string) {
  for (const digit of pin) {
    await page.getByTestId(`pin-key-${digit}`).first().click();
  }
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test('onboarding, tabs, languages, easy mode and PIN lock', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  // Onboarding: language
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: 'docs/screenshots/01-onboarding-language.png' });

  await page.getByTestId('language-bn').click();
  await expect(page.getByText('আপনার ভাষা বেছে নিন')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/02-onboarding-bengali.png' });
  await page.getByTestId('language-en').click();
  await expect(page.getByText('Choose your language')).toBeVisible();

  // Step 2: last period
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-today').click();
  await page.getByTestId('onboarding-continue').click();

  // Step 3: privacy, choose PIN
  await expect(page.getByText('Keep it private')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/03-onboarding-privacy.png' });
  await page.getByTestId('privacy-pin').click();
  await page.getByTestId('onboarding-continue').click();

  // Step 4: life stages
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('onboarding-continue').click();

  // Step 5: PIN create + confirm
  await expect(page.getByText('Create your PIN')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Enter the PIN again')).toBeVisible();
  await enterPin(page, '1234');

  // Today
  await expect(page.getByText('Hello', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByText('Still learning your cycle')).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: 'docs/screenshots/04-today-phone.png' });

  // Calendar
  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  await expect(page.getByText('Your months, at a glance.')).toBeVisible();
  const monthBefore = await page.getByTestId('calendar-next').locator('xpath=..').innerText();
  await page.getByTestId('calendar-next').click();
  const monthAfter = await page.getByTestId('calendar-next').locator('xpath=..').innerText();
  expect(monthAfter).not.toBe(monthBefore);
  const dayCells = await page.locator('[data-testid^="calendar-day-"]').count();
  expect(dayCells).toBeGreaterThanOrEqual(28);
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: 'docs/screenshots/05-calendar-phone.png' });

  // More
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await expect(page.getByText('Your space, your settings.')).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: 'docs/screenshots/06-more-phone.png' });

  // Easy mode grows text
  const easyRow = page.getByTestId('easy-mode-switch');
  const sizeBefore = await page.getByText('Easy mode', { exact: true }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await easyRow.click();
  await page.waitForTimeout(300);
  const sizeAfter = await page.getByText('Easy mode', { exact: true }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(sizeAfter).toBeGreaterThan(sizeBefore);
  await page.screenshot({ path: 'docs/screenshots/07-more-easy-mode.png' });
  await easyRow.click();

  // Language switch to Hindi from More
  await page.getByTestId('open-language').click();
  await expect(page.getByText('Choose the language for the app.')).toBeVisible();
  await page.getByTestId('language-hi').click();
  await page.getByTestId('language-done').click();
  await expect(page.getByText('Choose the language for the app.')).toBeHidden();
  await expect(page.getByText('आपकी जगह, आपकी सेटिंग।')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/08-more-hindi.png' });

  // Privacy page and back
  await page.getByTestId('open-privacy').click();
  await expect(page.getByText('Ovisphere आपकी सेहत की बातें इसी फोन में रखता है।')).toBeVisible();
  await page.getByTestId('back-row').click();
  await expect(page.getByText('आपकी जगह, आपकी सेटिंग।')).toBeVisible();

  // Back to English
  await page.getByTestId('open-language').click();
  await page.getByTestId('language-en').click();
  await page.getByTestId('language-done').click();
  await expect(page.getByText('Your space, your settings.')).toBeVisible();

  // Lock now, wrong PIN, right PIN
  await page.getByTestId('lock-now').click();
  await expect(page.getByText('Enter your PIN')).toBeVisible();
  await enterPin(page, '0000');
  await expect(page.getByTestId('pin-error')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/09-pin-lock.png' });
  await enterPin(page, '1234');
  await expect(page.getByText('Your space, your settings.')).toBeVisible();

  // Reload on Today: still locked, then unlocks
  await page.goto('/today');
  await expect(page.getByText('Enter your PIN')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Hello', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/today$/);

  // Desktop layout: side rail. A reload locks the app again.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  await expect(page.getByText('Enter your PIN')).toBeVisible({ timeout: 60_000 });
  await enterPin(page, '1234');
  await expect(page.getByText('Enter your PIN')).toBeHidden();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/10-today-desktop.png' });
  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  await expect(page.getByText('Your months, at a glance.')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/11-calendar-desktop.png' });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('life stages save from onboarding and can be edited in More', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Keep it private')).toBeVisible();
  await page.getByTestId('onboarding-continue').click();

  // Life-stage step: pick two stages and continue without a PIN.
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('life-stage-mother').click();
  await page.screenshot({ path: 'docs/screenshots/24-onboarding-life-stages.png' });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page).toHaveURL(/\/today$/);

  // More shows the saved choice and lets the user change it.
  await page.getByTestId('tab-more').click();
  await expect(page.getByTestId('open-life-stage')).toBeVisible();
  await page.getByTestId('open-life-stage').click();
  await page.screenshot({ path: 'docs/screenshots/25-more-life-stages.png' });
  await expect(page.getByTestId('life-stage-woman')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('life-stage-mother')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('life-stage-girl')).toHaveAttribute('aria-checked', 'false');
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('life-stage-mother').click();
  await page.getByTestId('life-stage-done').click();

  // The new choice survives a reload.
  await page.reload();
  await page.getByTestId('open-life-stage').click({ timeout: 60_000 });
  await expect(page.getByTestId('life-stage-woman')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('life-stage-homemaker')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('life-stage-mother')).toHaveAttribute('aria-checked', 'false');
});
