#!/usr/bin/env node
// Launch-day smoke test against the deployed web site and backend.
//
// Usage:
//   node scripts/smoke-live.mjs --web https://ovisphere.pages.dev --api https://<service>.onrender.com
//   node scripts/smoke-live.mjs --web ... --api ... --load 50
//
// It checks the public pages, /health, CORS, an encrypted-vault round trip and
// cleanup. It creates only fake ciphertext and deletes every test vault it makes.

const args = process.argv.slice(2);
function arg(name, fallback = '') {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const WEB = (arg('web', process.env.WEB_URL ?? 'https://ovisphere.pages.dev')).replace(/\/$/, '');
const API = (arg('api', process.env.API_URL ?? '')).replace(/\/$/, '');
const LOAD = Number(arg('load', '0')) || 0;
const failures = [];
const passes = [];

function check(ok, message) {
  if (ok) {
    passes.push(message);
    console.log(`PASS  ${message}`);
  } else {
    failures.push(message);
    console.error(`FAIL  ${message}`);
  }
}

async function get(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout ?? 60_000);
  try {
    return await fetch(url, { ...options, signal: controller.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

function fakeEnvelope(label) {
  return JSON.stringify({
    format: 'ovisphere-backup',
    version: 1,
    kdf: 'pbkdf2-sha256',
    cipher: 'aes-256-gcm',
    iterations: 100000,
    salt: Buffer.from(`smoke-salt-${label}`).toString('base64'),
    iv: Buffer.from(`smoke-iv-${label}`).toString('base64'),
    ciphertext: Buffer.from(`smoke-fake-ciphertext-${label}`).toString('base64'),
  });
}

async function webChecks() {
  console.log(`\nWeb checks: ${WEB}`);
  const home = await get(`${WEB}/`);
  const homeText = await home.text();
  check(home.status === 200, `GET / -> ${home.status}`);
  // The Expo web export is a client-rendered single-page app, so the raw
  // index.html is an empty shell. Check the brand in the linked JS bundles.
  const scriptSrcs = [...homeText.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
  let bundleText = '';
  for (const src of scriptSrcs) {
    const res = await get(new URL(src, `${WEB}/`).toString());
    if (res.status === 200) bundleText += await res.text();
  }
  check(scriptSrcs.length > 0 && /Ovisphere/i.test(bundleText), 'Home page bundle contains Ovisphere');

  const pages = [
    ['/privacy-policy.html', /privacy/i],
    ['/terms.html', /terms/i],
    ['/support.html', /support/i],
  ];
  for (const [path, needle] of pages) {
    const res = await get(`${WEB}${path}`);
    const text = await res.text();
    check(res.status === 200, `GET ${path} -> ${res.status}`);
    check(needle.test(text), `${path} has expected content`);
    check(!/placeholder/i.test(text), `${path} has no placeholder text`);
    check(/support@/i.test(text) || path === '/terms.html', `${path} shows a support contact`);
  }

  const headers = await get(`${WEB}/`);
  check(
    (headers.headers.get('x-content-type-options') ?? '').toLowerCase() === 'nosniff',
    'Security header x-content-type-options is present',
  );
}

async function apiChecks() {
  if (!API) {
    failures.push('No API URL given. Pass --api https://<service>.onrender.com');
    console.error('FAIL  No API URL given');
    return;
  }
  console.log(`\nAPI checks: ${API}`);
  const health = await get(`${API}/health`, { timeout: 90_000 });
  const healthBody = await health.json().catch(() => ({}));
  check(health.status === 200 && healthBody.status === 'ok', `GET /health -> ${health.status} ${JSON.stringify(healthBody)}`);

  const allowedOrigin = WEB;
  const preflight = await get(`${API}/v1/sync/register`, {
    method: 'OPTIONS',
    headers: {
      Origin: allowedOrigin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });
  check(preflight.status === 200, `CORS preflight from ${allowedOrigin} -> ${preflight.status}`);
  check(
    preflight.headers.get('access-control-allow-origin') === allowedOrigin,
    'CORS allows the production web origin',
  );

  const badOrigin = 'https://example.invalid';
  const blocked = await get(`${API}/v1/sync/register`, {
    method: 'OPTIONS',
    headers: { Origin: badOrigin, 'Access-Control-Request-Method': 'POST' },
  });
  check(
    blocked.headers.get('access-control-allow-origin') !== badOrigin &&
      blocked.headers.get('access-control-allow-origin') !== '*',
    'CORS does not allow an unknown origin or wildcard',
  );

  const token = (await import('node:crypto')).randomBytes(32).toString('hex');
  const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  let created = false;
  try {
    const reg = await get(`${API}/v1/sync/register`, { method: 'POST', headers: auth });
    const regBody = await reg.json().catch(() => ({}));
    check(reg.status === 200 && regBody.created === true, `Register test vault -> ${reg.status}`);
    created = true;

    const envelope = fakeEnvelope('first');
    const put = await get(`${API}/v1/sync/vault`, {
      method: 'PUT',
      headers: auth,
      body: JSON.stringify({ baseRevision: 0, ciphertext: envelope }),
    });
    check(put.status === 200, `Upload fake encrypted vault -> ${put.status}`);

    const pull = await get(`${API}/v1/sync/vault`, { headers: auth });
    const pullBody = await pull.json().catch(() => ({}));
    check(pull.status === 200 && pullBody.ciphertext === envelope, `Pull vault returns the same ciphertext -> ${pull.status}`);

    const del = await get(`${API}/v1/sync/vault`, { method: 'DELETE', headers: auth });
    check(del.status === 204, `Delete test vault -> ${del.status}`);
    created = false;

    const gone = await get(`${API}/v1/sync/vault`, { headers: auth });
    check(gone.status === 404, `Deleted vault is gone -> ${gone.status}`);
  } catch (error) {
    check(false, `Sync round trip error: ${error.message}`);
  } finally {
    if (created) {
      await get(`${API}/v1/sync/vault`, { method: 'DELETE', headers: auth }).catch(() => {});
    }
  }

  if (LOAD > 0) {
    console.log(`\nLoad test: ${LOAD} concurrent vaults (register + delete each)`);
    const crypto = await import('node:crypto');
    const tokens = Array.from({ length: LOAD }, () => crypto.randomBytes(32).toString('hex'));
    const started = Date.now();
    const results = await Promise.all(
      tokens.map(async (t) => {
        const headers = { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' };
        try {
          const reg = await fetch(`${API}/v1/sync/register`, { method: 'POST', headers });
          if (reg.status !== 200) return { ok: false, status: reg.status };
          const put = await fetch(`${API}/v1/sync/vault`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ baseRevision: 0, ciphertext: fakeEnvelope(t.slice(0, 8)) }),
          });
          const del = await fetch(`${API}/v1/sync/vault`, { method: 'DELETE', headers });
          return { ok: put.status === 200 && del.status === 204, status: put.status, del: del.status };
        } catch (error) {
          return { ok: false, error: error.message };
        }
      }),
    );
    const ms = Date.now() - started;
    const bad = results.filter((r) => !r.ok);
    check(bad.length === 0, `${LOAD} concurrent register/upload/delete in ${ms} ms; failures: ${bad.length}${bad.length ? ` ${JSON.stringify(bad.slice(0, 3))}` : ''}`);
    // Sweep any vault left behind by a failed delete.
    await Promise.all(
      tokens.map((t) =>
        fetch(`${API}/v1/sync/vault`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } }).catch(() => {}),
      ),
    );
  }
}

await webChecks();
await apiChecks();

console.log(`\n${passes.length} checks passed, ${failures.length} failed`);
if (failures.length > 0) {
  console.error('\nLaunch smoke FAILED:');
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}
console.log('Launch smoke passed.');
