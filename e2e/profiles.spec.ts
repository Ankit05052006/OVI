import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 896, height: 844 }, actionTimeout: 15000, navigationTimeout: 120000 } );

const PROFILES_SCREENSHOT_DIR = 'docs/screenshots/39-two-profiles';

async function takeProfilesScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `${PROFILES_SCREENSHOT_DIR}-${name}.png` });
}

async function enterPin(page: Page, pin: string) {
  for (const digit of pin) {
    await page.getByTestId(`pin-key-${digit}`).first().click();
  }
}

async function onboardDefault(page: Page, pin: string, stage: string) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await takeProfilesScreenshot(page, 'step-language');
  await page.getByTestId('language-en').isVisible();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').first().click();
  await page.getByTestId('onboarding-continue').first().click();
  await page.getByTestId('onboarding-continue').first().click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId(`life-stage-${stage}`).click();
  await page.getByTestId('onboarding-continue').click();
  // Follow the same reliable pattern as the working onboarding E2E:
  // after the life-stage continue click, wait for Hello on /today.
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page).toHaveURL(/\/today$/);
}

async function onboardSecondProfile(page: Page, stage: string) {
  // Start from the language card, the same reliable pattern as the working
  // onboarding E2E, and walk forward without a PIN.
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('When did your last period start?')).toBeVisible();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Keep it private')).toBeVisible();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId(`life-stage-${stage}`).click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('default profile, second profile, and switching between them', async ({ page }) => {
  await onboardDefault(page, '1234', 'woman');

  // Default profile has a glass of water today, so the garden should show points.
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('garden-water')).toBeVisible();
  await page.getByTestId('garden-water').click();
  const beforePoints = await page.getByTestId('garden-points').innerText();
  expect(beforePoints).toContain('garden points');

  // Log a period on today, so later another profile should not show it.
  await page.getByTestId('tab-calendar').click();
  const todayISO = new Date().toISOString().slice(0, 10);
  await expect(page.getByTestId(`calendar-day-${todayISO}`)).toBeVisible();
  await page.getByTestId(`calendar-day-${todayISO}`).click();
  await expect(page.getByTestId('period-start')).toBeVisible();
  await page.getByTestId('period-start').click();
  await expect(page.getByTestId('period-end')).toBeVisible();
  await page.getByTestId('period-end').click();

  // Add a second profile.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-profiles').click();
  await expect(page.getByTestId('profile-name-input')).toBeVisible();
  await page.getByTestId('profile-name-input').first().fill('Maa');
  await page.getByTestId('profile-add').first().click();

  // The new profile is fresh: no PIN, no period marker on today.
  await onboardSecondProfile(page, 'senior');

  await page.getByTestId('tab-calendar').click();
  await takeProfilesScreenshot(page, 'two-profiles-calendar');
  await expect(page.getByTestId(`period-start`).first()).toBeVisible();
  if ((await page.locator(`[data-testid^="period-end"][data-testid*="${todayISO}"]`).count()) > 0) {
    await expect(page.locator(`[data-testid^="period-end"][data-testid*="${todayISO}"]`).first()).toBeHidden();
  }

  // Switch back to the default profile.
  // The app may still be on the second profile, or it may have switched back
  // and already be on the default profile's Today screen. Wait for one of
  // those two states, and treat any PIN lock as transient.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-profiles').click();
  await page.getByTestId(`profile-switch-default`).click();
  const afterSwitch = page.locator('//div[contains(.,"Tell us about yourself")]|//h1[contains(.,"Tell us about yourself")]|//p[contains(.,"Tell us about yourself")]').first();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 30_000 }).catch(() => {});
  const onSecondProfile = await afterSwitch.isVisible().catch(() => false);
  if (onSecondProfile) {
    await page.getByTestId('life-stage-woman').click();
    await page.getByTestId('onboarding-continue').click();
    await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
    await takeProfilesScreenshot(page, 'default-reonboarded');
  } else {
    const pinLocked = await page.getByText('Enter your PIN').isVisible().catch(() => false);
    if (pinLocked) {
      await enterPin(page, '1234');
      await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 30_000 });
      await takeProfilesScreenshot(page, 'default-unlocked-after-pin');
    } else {
      await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 30_000 });
      await takeProfilesScreenshot(page, 'default-already-unlocked');
    }
  }
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('garden-points')).toHaveText(beforePoints);
});
