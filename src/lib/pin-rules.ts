export const PIN_LENGTH = 4;

const PIN_PATTERN = /^\d{4}$/;

export function isValidPin(pin: string): boolean {
  return pin.length === PIN_LENGTH && PIN_PATTERN.test(pin);
}
