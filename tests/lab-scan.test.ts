import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import {
  MAX_LAB_IMAGE_BYTES,
  base64ByteLength,
  checkLabImageFile,
  labMimeFromBase64,
  labMimeFromFileName,
  sanitizeLabScanResponse,
  scanLabReport,
  type LabScanDraft,
} from '@/features/lab-scan/lab-scan';

const SERVER_REPLY = {
  engine: 'fake-ocr',
  requiresConfirmation: true,
  warnings: ['Draft only.'],
  values: [
    { testId: 'hemoglobin', name: 'Hemoglobin', value: 9.8, unit: 'g/dL', referenceRange: '12.0-15.0', lowConfidence: false, confidence: 0.96 },
    { testId: 'platelets', name: 'Platelet count', value: 250, unit: 'x10^3/uL', referenceRange: null, lowConfidence: true, confidence: 0.58 },
  ],
};

function replyWith(status: number, body: unknown = SERVER_REPLY): typeof fetch {
  return vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
}

describe('lab scan logic', () => {
  it('checks the chosen photo type and size before reading it', () => {
    expect(checkLabImageFile({ type: 'image/png', size: 1024 })).toBe('ok');
    expect(checkLabImageFile({ type: 'image/jpeg', size: MAX_LAB_IMAGE_BYTES })).toBe('ok');
    expect(checkLabImageFile({ type: 'image/webp', size: 2048 })).toBe('ok');
    expect(checkLabImageFile({ type: 'image/gif', size: 1024 })).toBe('type');
    expect(checkLabImageFile({ type: 'image/png', size: 0 })).toBe('size');
    expect(checkLabImageFile({ type: 'image/png', size: MAX_LAB_IMAGE_BYTES + 1 })).toBe('size');
  });

  it('reads the photo type and size from the picked photo data', () => {
    expect(labMimeFromBase64('iVBORw0KGgoAAA')).toBe('image/png');
    expect(labMimeFromBase64('/9j/4AAQSkZJRg')).toBe('image/jpeg');
    expect(labMimeFromBase64('UklGRhIAAABXRUJQ')).toBe('image/webp');
    expect(labMimeFromBase64('R0lGODlh')).toBeNull();
    expect(labMimeFromFileName('report.PNG')).toBe('image/png');
    expect(labMimeFromFileName('scan.jpeg')).toBe('image/jpeg');
    expect(labMimeFromFileName('scan.webp')).toBe('image/webp');
    expect(labMimeFromFileName('scan.gif')).toBeNull();
    expect(labMimeFromFileName(null)).toBeNull();
    expect(base64ByteLength('')).toBe(0);
    expect(base64ByteLength('AAAA')).toBe(3);
    expect(base64ByteLength('AAA=')).toBe(2);
    expect(base64ByteLength('AA==')).toBe(1);
  });

  it('keeps only clean draft values and always asks for confirmation', () => {
    const draft = sanitizeLabScanResponse({
      requiresConfirmation: false,
      values: [
        ...SERVER_REPLY.values,
        { testId: 'hemoglobin', name: 'Hemoglobin again', value: 11.2, unit: 'g/dL' },
        { testId: 'bad-value', name: 'Bad', value: -2, unit: 'mg/dL' },
        { testId: 'too-big', name: 'Big', value: 1000000, unit: 'mg/dL' },
        { testId: '', name: 'No id', value: 3, unit: '' },
        { testId: 'no-name', name: '', value: 3, unit: '' },
        null,
        'x',
      ],
    });
    expect(draft.requiresConfirmation).toBe(true);
    expect(draft.values.map((value) => value.testId)).toEqual(['hemoglobin', 'platelets']);
    expect(draft.values[0]).toEqual({
      testId: 'hemoglobin',
      name: 'Hemoglobin',
      value: 9.8,
      unit: 'g/dL',
      referenceRange: '12.0-15.0',
      lowConfidence: false,
    });
    expect(draft.values[1]?.referenceRange).toBeNull();
    expect(draft.values[1]?.lowConfidence).toBe(true);
    expect(sanitizeLabScanResponse(null).values).toEqual([]);
    expect(sanitizeLabScanResponse({ values: 'nope' }).values).toEqual([]);
  });

  it('sends only the photo and type to the scan endpoint and returns the draft', async () => {
    const fetchImpl = replyWith(200);
    const result = await scanLabReport('iVBORw0KGgo=', 'image/png', {
      baseUrl: 'https://api.example.test/',
      fetchImpl,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.draft.values).toHaveLength(2);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.example.test/v1/labs/scan');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ imageBase64: 'iVBORw0KGgo=', mimeType: 'image/png' });
  });

  it('reports a missing server or missing photo without calling the server', async () => {
    const fetchImpl = replyWith(200);
    await expect(scanLabReport('abc', 'image/png', { baseUrl: '', fetchImpl })).resolves.toEqual({
      ok: false,
      code: 'NO_SERVER',
    });
    await expect(scanLabReport('  ', 'image/png', { baseUrl: 'https://x.test', fetchImpl })).resolves.toEqual({
      ok: false,
      code: 'BAD_IMAGE',
    });
    await expect(
      scanLabReport('A'.repeat(8_000_001), 'image/png', { baseUrl: 'https://x.test', fetchImpl }),
    ).resolves.toEqual({ ok: false, code: 'TOO_LARGE' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('maps server and network errors to clear codes', async () => {
    const base = { baseUrl: 'https://x.test' };
    const cases: Array<[number, string]> = [
      [413, 'TOO_LARGE'],
      [422, 'BAD_IMAGE'],
      [429, 'RATE_LIMITED'],
      [503, 'OCR_NOT_CONFIGURED'],
      [500, 'SERVER'],
    ];
    for (const [status, code] of cases) {
      await expect(scanLabReport('abc', 'image/png', { ...base, fetchImpl: replyWith(status) })).resolves.toEqual({
        ok: false,
        code,
      });
    }
    const offline = vi.fn(async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch;
    await expect(scanLabReport('abc', 'image/png', { ...base, fetchImpl: offline })).resolves.toEqual({
      ok: false,
      code: 'OFFLINE',
    });
    const broken = vi.fn(async () => new Response('not json', { status: 200 })) as unknown as typeof fetch;
    await expect(scanLabReport('abc', 'image/png', { ...base, fetchImpl: broken })).resolves.toEqual({
      ok: false,
      code: 'SERVER',
    });
  });

  it('builds an empty draft when the server returns no values', async () => {
    const result = await scanLabReport('abc', 'image/jpeg', {
      baseUrl: 'https://x.test',
      fetchImpl: replyWith(200, { requiresConfirmation: true, values: [] }),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      const draft: LabScanDraft = result.draft;
      expect(draft.values).toEqual([]);
      expect(draft.requiresConfirmation).toBe(true);
    }
  });
});

describe('lab scan phone photo picker wiring', () => {
  const root = join(__dirname, '..');
  const read = (path: string) => readFileSync(join(root, path), 'utf8');

  it('uses expo-image-picker on the phone and keeps the web picker', () => {
    const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
    expect(pkg.dependencies['expo-image-picker']).toBeTruthy();
    const source = read('src/features/lab-scan/pick-image.ts');
    expect(source).toContain("import * as ImagePicker from 'expo-image-picker'");
    expect(source).toContain('ImagePicker.launchImageLibraryAsync');
    expect(source).toContain('base64: true');
    expect(source).toContain("input.type = 'file'");
    expect(source).toContain("Platform.OS === 'web'");
  });

  it('adds the photo picker plugin and blocks camera and storage permissions', () => {
    const expo = JSON.parse(read('app.json')).expo as {
      android: { blockedPermissions: string[] };
      plugins: Array<string | [string, Record<string, unknown>]>;
    };
    const picker = expo.plugins.find(
      (plugin): plugin is [string, Record<string, unknown>] =>
        Array.isArray(plugin) && plugin[0] === 'expo-image-picker',
    );
    expect(picker).toBeTruthy();
    expect(picker?.[1].photosPermission).toEqual(expect.stringContaining('not saved'));
    expect(picker?.[1].cameraPermission).toBe(false);
    expect(picker?.[1].microphonePermission).toBe(false);
    expect(expo.android.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.CAMERA',
        'android.permission.RECORD_AUDIO',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ]),
    );
  });
});
