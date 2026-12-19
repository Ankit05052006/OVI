import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function onboard(page: import('@playwright/test').Page, stage: string) {
  await page.goto('/');
  await expect(page.getByText('Choose your language')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('period-skip').click();
  await page.getByTestId('onboarding-continue').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Tell us about yourself')).toBeVisible();
  await page.getByTestId(`life-stage-${stage}`).click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('community: circles screen posts, directory, pad bank and ASHA notes', async ({ page }) => {
  await onboard(page, 'woman');
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-community').click();
  await expect(page.getByTestId('community-circles')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('circle-new-mothers').click();

  // A phone number is blocked before sending.
  await page.getByTestId('circle-post-input').fill('Call me on 98765 43210 for tablets');
  await page.getByTestId('circle-post-send').click();
  await expect(page.getByTestId('circle-post-status')).toContainText('Please remove phone numbers');

  // A clean post passes the local screen, then reports the server is not set.
  await page.getByTestId('circle-post-input').fill('Your stories helped me feel less alone today.');
  await page.getByTestId('circle-post-send').click();
  await expect(page.getByTestId('circle-post-status')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/38-community-circles.png' });

  await page.getByTestId('community-tab-directory').click();
  await page.getByTestId('directory-women-only').click();
  await expect(page.getByTestId('directory-gov-hospital')).toBeVisible();
  await expect(page.getByTestId('directory-local-ngo')).toHaveCount(0);

  await page.getByTestId('community-tab-padbank').click();
  await page.getByTestId('pad-plus').click();
  await expect(page.getByTestId('pad-stock')).toHaveText('5');

  await page.getByTestId('community-tab-asha').click();
  await page.getByTestId('visit-note').fill('Checked BP, no names');
  await page.getByTestId('visit-follow-up').fill('2020-01-01');
  await page.getByTestId('visit-add').click();
  await expect(page.getByTestId('visits-due')).toBeVisible();
});

test('community is closed for minors', async ({ page }) => {
  await onboard(page, 'girl');
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-community').click();
  await expect(page.getByTestId('community-minor-block')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('community-circles')).toHaveCount(0);
});
