import { describe, expect, it } from 'vitest';

import { requestsSyncScreen } from '../src/lib/sync-link-core';

describe('sync notification deep link', () => {
  it('opens Sync only for the sync payload type', () => {
    expect(requestsSyncScreen({ type: 'sync' })).toBe(true);
    expect(requestsSyncScreen({ type: 'other' })).toBe(false);
    expect(requestsSyncScreen({ type: 'sync', note: 'never health data' })).toBe(true);
  });

  it('rejects missing or malformed payload data', () => {
    expect(requestsSyncScreen(null)).toBe(false);
    expect(requestsSyncScreen(undefined)).toBe(false);
    expect(requestsSyncScreen('sync')).toBe(false);
    expect(requestsSyncScreen([])).toBe(false);
    expect(requestsSyncScreen({})).toBe(false);
  });
});
