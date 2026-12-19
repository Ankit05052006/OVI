import { describe, expect, it } from 'vitest';

import { isValidPin } from '../src/lib/pin-rules';

describe('PIN rules', () => {
  it('accepts exactly four digits', () => {
    expect(isValidPin('0000')).toBe(true);
    expect(isValidPin('4821')).toBe(true);
  });

  it('rejects wrong length or letters', () => {
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('')).toBe(false);
  });
});
