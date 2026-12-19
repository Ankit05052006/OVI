const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? bytes[i + 1] : 0;
    const b2 = hasB2 ? bytes[i + 2] : 0;
    out += ALPHABET[b0 >> 2];
    out += ALPHABET[((b0 & 3) << 4) | (b1 >> 4)];
    out += hasB1 ? ALPHABET[((b1 & 15) << 2) | (b2 >> 6)] : '=';
    out += hasB2 ? ALPHABET[b2 & 63] : '=';
  }
  return out;
}

export function base64ToBytes(text: string): Uint8Array {
  const clean = text.replace(/\s+/g, '');
  if (clean.length % 4 !== 0) throw new Error('Invalid base64');
  let length = clean.length;
  if (clean.endsWith('==')) length -= 2;
  else if (clean.endsWith('=')) length -= 1;

  const out = new Uint8Array((length * 3) >> 2);
  let buffer = 0;
  let bits = 0;
  let index = 0;
  for (const char of clean) {
    if (char === '=') break;
    const value = ALPHABET.indexOf(char);
    if (value === -1) throw new Error('Invalid base64');
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[index] = (buffer >> bits) & 0xff;
      index += 1;
    }
  }
  return out.subarray(0, index);
}
