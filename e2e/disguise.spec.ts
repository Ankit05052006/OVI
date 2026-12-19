import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function enterPin(page: Page, pin: string) {
  for (const digit of pin) {
    await page.getByTestId(`pin-key-${digit}`).first().click();
  }
}

test('disguise mode: decoy PIN opens recipes only, real PIN opens the app, quick exit locks', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('privacy-pin').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Create your PIN')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Enter the PIN again')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });

  // Turn on disguise mode and set the decoy PIN.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('disguise-switch').click();
  await expect(page.getByText('Create a decoy PIN')).toBeVisible();
  await enterPin(page, '5678');
  await expect(page.getByText('Enter the PIN again')).toBeVisible();
  await enterPin(page, '5678');
  await expect(page.getByText('Create a decoy PIN')).toBeHidden();
  await expect(page.getByTestId('quick-exit')).toBeVisible();

  // Quick exit locks the app.
  await page.getByTestId('quick-exit').click();
  await expect(page.getByText('Enter your PIN')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/32-pin-lock.png' });

  // Decoy PIN opens the recipe-only view with no health data.
  await enterPin(page, '5678');
  await expect(page.getByTestId('decoy-screen')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Recipes', { exact: true })).toBeVisible();
  await expect(page.getByText('Hello', { exact: true })).toHaveCount(0);
  await page.screenshot({ path: 'docs/screenshots/33-decoy-screen.png' });

  // Exiting the decoy view locks again; the real PIN opens More.
  await page.getByTestId('decoy-exit').click();
  await expect(page.getByText('Enter your PIN')).toBeVisible();
  await enterPin(page, '1234');
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('decoy-screen')).toHaveCount(0);
});
