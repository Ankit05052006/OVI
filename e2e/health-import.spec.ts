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
  await page.getByTestId('life-stage-woman').click();
  await page.getByTestId('life-stage-homemaker').click();
  await page.getByTestId('onboarding-continue').click();
  await expect(page.getByText('Hello', { exact: true })).toBeVisible({ timeout: 60_000 });
}

test('M9: health import screen — manual entry, encrypted save, reload, invalid value and delete', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    // The scan-off check below asks for a 503 on purpose; the browser logs every failed request.
    if (message.text().includes('503 (Service Unavailable)')) return;
    errors.push(`console: ${message.text()}`);
  });

  await onboard(page);

  // Explore card opens the health import screen; the draft label is visible.
  await page.goto('/explore');
  await expect(page.getByTestId('explore-health-import')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('explore-health-import').click();
  await expect(page.getByTestId('health-import-manual')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('draft-label')).toBeVisible();
  await expect(page.getByTestId('health-empty')).toBeVisible();

  // In the web preview the device button shows an honest note.
  await page.getByTestId('health-import-connect').click();
  await expect(page.getByTestId('health-import-result')).toContainText('not available in the web preview');

  // Lab scan: the photo goes to the scan endpoint and the draft values are shown for checking.
  const scanReply = {
    engine: 'fake-ocr',
    requiresConfirmation: true,
    warnings: ['Draft only.'],
    values: [
      { testId: 'hemoglobin', name: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceRange: '12.0-15.0', lowConfidence: false, confidence: 0.96 },
      { testId: 'platelets', name: 'Platelet count', value: 250, unit: 'x10^3/uL', referenceRange: null, lowConfidence: true, confidence: 0.58 },
    ],
  };
  let scanStatus = 200;
  let scanBody: unknown = null;
  await page.route('**/v1/labs/scan', async (route) => {
    scanBody = route.request().postDataJSON();
    await route.fulfill({ status: scanStatus, contentType: 'application/json', body: JSON.stringify(scanReply) });
  });
  const png = Buffer.from('89504e470d0a1a0a' + '30'.repeat(32), 'hex');
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByTestId('lab-scan-choose').click(),
  ]);
  await chooser.setFiles({ name: 'report.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByTestId('lab-scan-result')).toBeVisible();
  await expect(page.getByTestId('lab-scan-value-hemoglobin')).toContainText('Hemoglobin: 9.8 g/dL');
  await expect(page.getByTestId('lab-scan-value-hemoglobin')).toContainText('Reference: 12.0-15.0');
  await expect(page.getByTestId('lab-scan-value-platelets')).toContainText('Check carefully (low confidence)');
  await expect(page.getByTestId('lab-scan-draft-note')).toContainText('not saved');
  expect(scanBody).toEqual({ imageBase64: expect.any(String), mimeType: 'image/png' });
  expect(JSON.stringify(scanBody)).not.toContain('report.png');
  await page.screenshot({ path: 'docs/screenshots/41-lab-scan.png' });

  // When OCR is off at the server, the screen says so and drops the old draft.
  scanStatus = 503;
  const [chooser2] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByTestId('lab-scan-choose').click(),
  ]);
  await chooser2.setFiles({ name: 'report.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByTestId('lab-scan-error')).toContainText('not switched on at the server');
  await expect(page.getByTestId('lab-scan-result')).toHaveCount(0);
  await page.unroute('**/v1/labs/scan');

  // Add steps by hand.
  await page.getByTestId('health-metric-steps').click();
  await page.getByTestId('health-value-input').fill('5000');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-import-result')).toContainText('Reading saved on this phone.');
  await expect(page.getByTestId('health-summary')).toContainText('Steps total: 5000');
  await expect(page.getByTestId('health-readings')).toContainText('5000');

  // Reload: the reading is read back from encrypted local storage.
  await page.reload();
  await expect(page.getByTestId('health-summary')).toContainText('Steps total: 5000', { timeout: 60_000 });

  // Add sleep: 450 minutes shows as 7h 30m.
  await page.getByTestId('health-metric-sleep').click();
  await page.getByTestId('health-value-input').fill('450');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-sum-sleep')).toContainText('7h 30m');

  // Heart rate 999 is outside the safe range and is not saved.
  await page.getByTestId('health-metric-heartRate').click();
  await page.getByTestId('health-value-input').fill('999');
  await page.getByTestId('health-add').click();
  await expect(page.getByTestId('health-import-result')).toContainText('between 20 and 260');
  await expect(page.getByTestId('health-sum-heart')).toContainText('—');
  await page.screenshot({ path: 'docs/screenshots/40-health-import.png' });

  // Delete all readings and check that the empty state comes back after reload.
  await page.getByTestId('health-clear').click();
  await expect(page.getByTestId('health-import-result')).toContainText('All readings were deleted from this phone.');
  await expect(page.getByTestId('health-empty')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('health-empty')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('health-summary')).not.toContainText('Steps total: 5000');

  expect(errors, errors.join('\n')).toEqual([]);
});
