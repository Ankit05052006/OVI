# M9 health import (phone)

The app has a health import screen at `/health-import` (Explore → Health import in
development and demo builds). In release builds the `healthImport` flag is off
until the device health module is built and tested on a phone.

## What works now

- Manual entry for steps, sleep (minutes), heart rate (bpm) and exercise
  (minutes). Readings are saved on the phone with the app's encrypted local
  store (`secure-store.ts`). No reading leaves the phone.
- Summary of steps total, average sleep, latest heart rate and exercise total.
- Delete all imported data.
- The screen shows the draft health label because its text is not reviewed by a
  doctor or native speaker yet.

## Device import bridge

`src/features/health-import/health-adapter.ts` looks for a native module named
`OvisphereHealth` with three async methods:

| Method | Return | What it does |
|---|---|---|
| `isAvailable()` | `Promise<boolean>` | True when Health Connect (Android) or HealthKit (iOS) is present. |
| `requestPermissions()` | `Promise<boolean>` | Asks for read-only access to steps, sleep, heart rate and exercise. |
| `readReadings(sinceISO)` | `Promise<Array<{ metric, dateISO, value }>>` | Returns readings from `sinceISO` to today. Metrics: `steps`, `sleep` (minutes), `heartRate` (bpm), `exercise` (minutes). |

The adapter checks the platform first (web returns the "web preview" note) and
filters every row with the same value and date checks as manual entry. If the
module is not linked, the screen says so and manual entry still works.

The native module itself is not built. Plans for the libraries are in
`docs/WATCH_COMPATIBILITY.md`:

- Android: `react-native-health-connect` (Expo config plugin, development
  build, `minSdkVersion` 26, Health Connect read permissions).
- iOS: `@kingstinct/react-native-healthkit` (development build, HealthKit
  capability, `NSHealthShareUsageDescription`).

No write access is needed. Imported data must stay encrypted on the device.

## Tested

- `tests/health-import.test.ts`: add, dedupe, validation, merge, summary,
  sanitize, 7-day window and metadata coverage.
- `e2e/health-import.spec.ts`: manual entry, persistence after reload, invalid
  value message, web-preview device note and delete.

## Not verified

- Real Health Connect and HealthKit reads on a phone: no native module, no
  development build and no device were available.
- Native module bridge code: not written.
