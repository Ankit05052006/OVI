# M9 wearable compatibility check (22 December 2026)

This note records the library check for Health Connect (Android) and HealthKit
(iOS) before any watch code is written. The phone bridge now uses a local Expo
module with the official Health Connect client and HealthKit directly, instead
of `react-native-health-connect` and `@kingstinct/react-native-healthkit`
(see `docs/HEALTH_IMPORT.md`). It is based on public library and Expo
documentation read on 22 December 2026. Nothing here was built or run on a
device.

## Findings

- Expo SDK 59 is in **beta** as of 16 December 2026. Expo lists SDK 59 with
  Android compileSdk/targetSdk 37 and iOS 16.4+.
- `react-native-health-connect` (Android Health Connect):
  - version 6.0.0 (11 December 2026) requires React Native >= 0.89 and Expo
    config plugins >= 6.0.2;
  - the README says 6.x needs an Expo SDK with React Native 0.89 or higher and
    that no stable Expo SDK has it yet (SDK 58 uses React Native 0.88);
  - the Expo config plugin ships inside the package since v4;
    `expo-health-connect` is deprecated and must not be installed with it;
  - it needs `minSdkVersion` 26, a development build (not Expo Go), Android
    permissions for each record type, and a privacy rationale screen.
- `@kingstinct/react-native-healthkit` (iOS HealthKit):
  - version 16.2.0 (12 October 2026) requires React Native >= 0.79, React 19
    and `react-native-nitro-modules` >= 0.35, so it fits an SDK 59 app;
  - it needs a development build, the HealthKit capability and usage strings
    (`NSHealthShareUsageDescription`, `NSHealthUpdateUsageDescription`).
- `@appeeky/expo-healthkit` offers one API for both stores, tested on SDK 57,
  Android 8+ and iOS 16.4+. It is an alternative but less widely used.
- Google Fit APIs stop being supported at the end of 2026, so Health Connect is
  the Android target.

## What this means for Ovisphere

1. Stay on a **development build** for health import. Expo Go cannot load these
   native modules.
2. Before adding the Android dependency, check the React Native version of the
   installed Expo SDK 59 build. Use `react-native-health-connect@6` only when it
   is 0.89 or higher; otherwise use `5.x`.
3. Add only read permissions for the data the import screen uses (steps, sleep,
   heart rate, exercise sessions). No write access is needed.
4. Imported health data must stay on the device and encrypted, like other
   health data in Ovisphere.

## Status

- W1 (compatibility check): done in this note.
- W2 (Health data import screen): built at `/health-import` with manual entry,
  encrypted local storage, summary, delete and a read-only device bridge.
  `OvisphereHealth` is now a local Expo module (`modules/ovisphere-health/`):
  Android Health Connect (`androidx.health.connect:connect-client:1.1.0`) and
  iOS HealthKit, wired by `plugins/with-ovisphere-health.js`. Android Kotlin
  compiles and a debug APK builds. Not verified on a phone or emulator; iOS was
  not compiled (no Mac). See `docs/HEALTH_IMPORT.md`.
- W3 (Wear OS starter): `wear-os/` (Kotlin + Jetpack Compose, mood check-in,
  Wear Data Layer sender). Not built or run; no Android SDK for Wear OS here.
- W4 (watchOS starter): `watchos/` (SwiftUI + WatchConnectivity, mood
  check-in). Not built or run; no Mac or Xcode here.
- The phone-side listeners for data from the Wear OS Data Layer and from
  WatchConnectivity are not built yet. All watch items are **NOT VERIFIED**.

## Sources read

- Expo SDK 59 beta changelog: https://expo.dev/changelog/sdk-59-beta
- Expo SDK version table: https://docs.expo.dev/versions/v59.0.0
- react-native-health-connect: https://github.com/matinzd/react-native-health-connect
- HealthKit / Health Connect setup notes:
  https://dopebase.com/blog/react-native-healthkit-health-connect
- @appeeky/expo-healthkit: https://github.com/appeeky/expo-healthkit
- Library comparison: https://aifitnessapi.com/libraries/react-native
