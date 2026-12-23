# M9 health import (phone)

The app has a health import screen at `/health-import` (Explore → Health import in
development and demo builds). In release builds the `healthImport` flag stays off
until the device health bridge is tested on a phone.

## What works now

- Manual entry for steps, sleep (minutes), heart rate (bpm) and exercise
  (minutes). Readings are saved on the phone with the app's encrypted local
  store (`secure-store.ts`). No reading leaves the phone.
- Summary of steps total, average sleep, latest heart rate and exercise total.
- Delete all imported data.
- Device import from Android Health Connect and iOS HealthKit through the local
  `OvisphereHealth` module (read-only).
- The screen shows the draft health label because its text is not reviewed by a
  doctor or native speaker yet.
- Lab report scan: a photo picker for PNG, JPEG or WebP up to 5 MB. Web uses a
  file input; Android and iOS use `expo-image-picker` (`launchImageLibraryAsync`
  with base64 output, quality 0.8) and the system photo picker. The photo goes to
  `POST /v1/labs/scan` only to read the text, then the draft values are shown for
  checking and never saved. Manual entry stays below for hand entry on any
  screen where no picker is available. The app blocks camera, microphone and
  external storage permissions; iOS gets only `NSPhotoLibraryUsageDescription`
  (`cameraPermission: false`, `microphonePermission: false` in `app.json`).

## Device import bridge

The bridge is a local Expo module at `modules/ovisphere-health/`, linked by Expo
autolinking (`./modules` is the default folder). `expo-modules-core` is a direct
dependency. The config plugin `plugins/with-ovisphere-health.js` is registered in
`app.json`.

The JS wrapper (`modules/ovisphere-health/index.ts`) calls
`requireOptionalNativeModule('OvisphereHealth')` and returns `null` on web or in
builds without the module.

Native methods:

| Method | Return | What it does |
|---|---|---|
| `isAvailable()` | `Promise<boolean>` | True when Health Connect (Android) or HealthKit (iOS) is present. |
| `requestPermissions()` | `Promise<boolean>` | Asks for read-only access to steps, sleep, heart rate and exercise. True when all read permissions are granted. |
| `readReadings(sinceISO)` | `Promise<Array<{ metric, dateISO, value }>>` | Returns readings from `sinceISO` to today. Metrics: `steps`, `sleep` (minutes), `heartRate` (bpm), `exercise` (minutes). |

`src/features/health-import/health-adapter.ts` checks the platform first (web
returns the "web preview" note), checks `isAvailable()`, asks
`requestPermissions()`, then reads the last 7 days (`sevenDaysBefore`). It
filters every row with the same value and date checks as manual entry. Missing
module, denied permission, failed read and web all return a reason that the
screen shows as a note; manual entry still works.

### Android (Health Connect)

- Files: `modules/ovisphere-health/android/src/main/java/app/ovisphere/health/`
  (`OvisphereHealthModule.kt`, `HealthConnectReader.kt`,
  `HealthPermissionContract.kt`), built with `expo-module-gradle-plugin` and
  `androidx.health.connect:connect-client:1.1.0`.
- Permissions: manifest declares only `android.permission.health.READ_STEPS`,
  `READ_SLEEP`, `READ_HEART_RATE` and `READ_EXERCISE`. Code uses
  `HealthPermission.getReadPermission` only. No write permission is declared or
  requested.
- Config plugin adds the four read permissions, the `<queries>` package
  `com.google.android.apps.healthdata` (for Android 13 and older), the Health
  Connect rationale filters on `.MainActivity`
  (`androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE` and
  `android.intent.action.VIEW_PERMISSION_USAGE` with
  `android.intent.category.HEALTH_PERMISSIONS`) and `android.minSdkVersion=26`.
- Reads (last 7 days, paginated): steps summed per local day; sleep minutes per
  local day counted on the wake date; latest heart-rate sample per local day;
  exercise minutes per local day by start date. Values are limited to 1..200000
  steps, 1..1440 minutes for sleep and exercise, and 20..260 bpm. If not all read
  permissions are granted, the read returns an empty list.
- Android 14+ has Health Connect in the system. Android 8 to 13 need the Health
  Connect app from Play Store. This needs a development build, not Expo Go.

### iOS (HealthKit)

- Files: `modules/ovisphere-health/ios/OvisphereHealthModule.swift` and
  `OvisphereHealth.podspec`, using the `HealthKit` framework.
- `requestAuthorization(toShare: [], read: readTypes)` asks only for read access
  to steps, heart rate, sleep analysis and workouts. The app never writes to
  HealthKit. The config plugin adds `NSHealthShareUsageDescription` and the
  entitlement `com.apple.developer.healthkit`; it never sets
  `NSHealthUpdateUsageDescription`.
- Reads (last 7 days): steps daily sum, sleep minutes per day on the wake date
  (asleep core, deep, REM and legacy asleep values), latest heart-rate sample
  per day, workout minutes per day. It uses the same value limits as Android.
- HealthKit hides read denial: a denied read returns empty readings and the
  screen shows the "No new readings" note. This needs a development build with
  the HealthKit capability and a Mac with Xcode.

### Encrypted on-device storage

Device readings go through the same merge and storage path as manual entry:
`mergeReadings` then `secureSetJson(HEALTH_IMPORT_KEY, ...)` in
`secure-store.ts` (AES-256-GCM with the on-device key). The bridge does not
write files, log values or send anything to a server.

### Build a development build

- Android: `npx expo prebuild --platform android`, then `npx expo run:android`
  (or an EAS development build). Needs Android SDK, JDK 17 and a device or
  emulator with Health Connect.
- iOS: on macOS, `npx expo prebuild --platform ios` then `npx expo run:ios`.
  CocoaPods installs the local `OvisphereHealth` pod. Set the HealthKit
  capability for the app ID in the Apple Developer account.

### Release flag

`healthImport` stays `false` in release builds until a phone test of the read
flow passes. Development and demo builds turn all flags on.

## Verified

- `npx expo prebuild --platform android --no-install` applied the config plugin:
  generated manifest has the four read permissions (no write permissions), the
  Health Connect query, the two rationale intent filters, and
  `android/minSdkVersion` is 26.
- Gradle autolinking includes `:ovisphere-health`.
- `./gradlew :ovisphere-health:compileDebugKotlin` passed with Health Connect
  client 1.1.0.
- `./gradlew :app:assembleDebug` passed (debug APK includes the module).
- `tests/health-import.test.ts`: add, dedupe, validation, merge, summary,
  sanitize, 7-day window, metadata coverage, and bridge wiring checks (module
  names, read-only permissions, HealthKit read-only call, plugin registration,
  adapter calls).
- `pnpm typecheck`, Vitest, content gate and web export pass.
- `e2e/health-import.spec.ts`: manual entry, persistence after reload, invalid
  value message, web-preview device note and delete.

## Not verified

- Real Health Connect and HealthKit reads on a phone or emulator, the permission
  dialog, the rationale screen and the 7-day device import result.
- The lab scan photo picker on a real Android or iOS phone (system picker,
  permission text and a scan with a real report photo). Only the web picker is
  covered by the browser test; the phone picker is covered by unit tests and
  typecheck.
- iOS build: no Mac, Xcode or CocoaPods here, so the Swift code and podspec were
  not compiled.
- The `healthImport` flag remains off in release builds.
