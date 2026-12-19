import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

type FakeSpace = { revision: number; ciphertext: string | null; devices: string[] };

// A small in-test sync server. It stores the encrypted text exactly as the real API does.
function createSyncServer() {
  const spaces = new Map<string, FakeSpace>();
  const uploads: string[] = [];

  const attach = async (page: Page) => {
    await page.route(/\/v1\/sync\//, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const token = (request.headers()['authorization'] ?? '').replace('Bearer ', '');
      const method = request.method();
      const json = (status: number, body: unknown) =>
        route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
      const space = spaces.get(token);

      if (url.pathname === '/v1/sync/register') {
        if (!space) {
          spaces.set(token, { revision: 0, ciphertext: null, devices: [] });
          return json(200, { created: true, revision: 0, hasVault: false });
        }
        return json(200, { created: false, revision: space.revision, hasVault: space.ciphertext !== null });
      }
      if (url.pathname === '/v1/sync/vault' && method === 'GET') {
        if (!space || space.ciphertext === null) return json(404, { detail: { code: 'NOT_FOUND' } });
        return json(200, {
          revision: space.revision,
          ciphertext: space.ciphertext,
          updatedAt: '2026-12-17T09:00:00.000Z',
        });
      }
      if (url.pathname === '/v1/sync/vault' && method === 'PUT') {
        const body = request.postDataJSON() as { baseRevision: number; ciphertext: string };
        if (!space) return json(404, { detail: { code: 'NOT_REGISTERED' } });
        if (body.baseRevision !== space.revision) {
          return json(409, { detail: { code: 'CONFLICT', revision: space.revision } });
        }
        uploads.push(body.ciphertext);
        space.revision += 1;
        space.ciphertext = body.ciphertext;
        return json(200, { revision: space.revision, updatedAt: '2026-12-17T09:00:00.000Z' });
      }
      if (url.pathname === '/v1/sync/vault' && method === 'DELETE') {
        spaces.delete(token);
        return route.fulfill({ status: 204, body: '' });
      }
      if (url.pathname === '/v1/sync/push-tokens' && method === 'PUT') {
        if (!space) return json(404, { detail: { code: 'NOT_REGISTERED' } });
        const body = request.postDataJSON() as { token: string };
        space.devices.push(body.token);
        return route.fulfill({ status: 204, body: '' });
      }
      return json(404, { detail: { code: 'NOT_FOUND' } });
    });
  };

  return { spaces, uploads, attach };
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

// The "no cloud copy" check below expects one 404 from the sync API.
// Chromium logs every 404 response as a console error, so that one line is allowed.
const EXPECTED_404 = 'Failed to load resource: the server responded with a status of 404 (Not Found)';

function watchErrors(page: Page, errors: string[]) {
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (message.text().includes(EXPECTED_404)) return;
    errors.push(`console: ${message.text()}`);
  });
}

test('encrypted sync with a recovery code, restore on a second phone and delete the cloud copy', async ({
  page,
  browser,
}) => {
  const errors: string[] = [];
  watchErrors(page, errors);

  const server = createSyncServer();
  await server.attach(page);

  await onboard(page);

  // One private check-in on the first phone.
  await page.getByTestId('checkin-mood-3').click();
  await page.getByTestId('checkin-energy-2').click();
  await page.getByTestId('checkin-note').fill('Private note for sync');
  await page.getByTestId('checkin-save').click();
  await expect(page.getByTestId('checkin-saved')).toHaveText('Saved for today');

  // First phone: create a recovery code and upload.
  await page.getByTestId('tab-more').click();
  await page.getByTestId('open-sync').click();
  await expect(page.getByText('Keep a private copy of your periods and check-ins in the cloud.')).toBeVisible();
  await page.getByTestId('sync-create').click();
  await expect(page.getByTestId('sync-code')).toHaveText(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const code = (await page.getByTestId('sync-code').innerText()).trim();
  await expect(page.getByTestId('sync-status')).toHaveText('Encrypted copy updated in the cloud.');
  expect(server.uploads.length).toBe(1);
  expect(server.uploads[0]).not.toContain('Private note for sync');
  expect(server.uploads[0]).not.toContain('cycle-');
  expect(JSON.parse(server.uploads[0]).format).toBe('ovisphere-backup');
  await page.screenshot({ path: 'docs/screenshots/22-sync.png', fullPage: true });

  // The phone wins: syncing again uploads a new revision.
  await page.getByTestId('sync-now').click();
  await expect(page.getByTestId('sync-status')).toHaveText('Encrypted copy updated in the cloud.');
  expect([...server.spaces.values()][0].revision).toBe(2);

  // The code survives a reload (it is saved in settings on this phone).
  await page.reload();
  await expect(page.getByTestId('sync-code')).toHaveText(code, { timeout: 60_000 });

  // Second phone: a fresh browser context with no local data.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const second = await context.newPage();
  watchErrors(second, errors);
  await server.attach(second);
  await onboard(second);
  await second.getByTestId('tab-more').click();
  await second.getByTestId('open-sync').click();

  await second.getByTestId('sync-input').fill('nonsense');
  await second.getByTestId('sync-restore').click();
  await expect(second.getByTestId('sync-status')).toHaveText('That code does not look right. Check the letters and try again.');

  await second.getByTestId('sync-input').fill('AAAA-BBBB-CCCC-DDDD');
  await second.getByTestId('sync-restore').click();
  await expect(second.getByTestId('sync-status')).toHaveText('No cloud copy found for that code.');

  await second.getByTestId('sync-input').fill(code.toLowerCase());
  await second.getByTestId('sync-restore').click();
  await expect(second.getByTestId('sync-status')).toHaveText('Cloud copy restored to this phone.');
  await expect(second.getByTestId('sync-code')).toHaveText(code);
  await second.getByTestId('back-row').click();
  await second.getByTestId('tab-today').click();
  await expect(second.getByTestId('checkin-note')).toHaveValue('Private note for sync');

  // Delete the cloud copy from the second phone: two taps.
  await second.getByTestId('tab-more').click();
  await second.getByTestId('open-sync').click();
  await second.getByTestId('sync-delete').click();
  await expect(second.getByTestId('sync-delete')).toContainText('Tap again to delete the cloud copy');
  await second.getByTestId('sync-delete').click();
  await expect(second.getByTestId('sync-status')).toHaveText('Cloud copy deleted.');
  await expect(second.getByTestId('sync-create')).toBeVisible();
  expect(server.spaces.size).toBe(0);
  await context.close();

  // First phone still has its code and can upload again.
  await page.getByTestId('sync-now').click();
  await expect(page.getByTestId('sync-status')).toHaveText('Encrypted copy updated in the cloud.');
  expect(server.spaces.size).toBe(1);

  expect(errors, errors.join('\n')).toEqual([]);
});
