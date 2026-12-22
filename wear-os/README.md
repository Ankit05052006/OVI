# Ovisphere Wear OS starter

A small Wear OS app in Kotlin and Jetpack Compose. It shows a quick mood
check-in (Good / Okay / Tired) with large buttons. The mood is saved on the
watch and a copy (mood word and timestamp only) is sent to the paired phone
with the Wear Data Layer.

Status: **starter code, NOT VERIFIED**. It was written but not built, because
this machine has no Android SDK for Wear OS and no watch or emulator.

## Files

- `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties`
- `app/build.gradle.kts`: compileSdk 35, targetSdk 35, minSdk 30 (Wear OS 3+),
  Compose BOM 2024.12.01, `play-services-wearable`
- `app/src/main/AndroidManifest.xml`: watch feature, standalone app
- `app/src/main/java/app/ovisphere/wear/MainActivity.kt`: Compose screen
- `app/src/main/java/app/ovisphere/wear/WearSync.kt`: Data Layer sender
- `app/src/main/res/values/{strings,themes}.xml`

## Build and run

1. Install Android Studio (Ladybug or newer) with the Wear OS emulator image
   (API 30 or higher) or pair a Wear OS 3+ watch.
2. Open the `wear-os` folder in Android Studio, or run from this folder:
   ```
   gradle wrapper --gradle-version 8.9
   ./gradlew :app:assembleDebug
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```
   (On Windows use `gradlew.bat`. The Gradle wrapper JAR is not committed, so
   generate it once or let Android Studio create it.)
3. Start the app on the watch or emulator. Tap Good, Okay or Tired.

## Phone side (not built)

The phone app needs a matching Wear Data Layer listener for the path
`/ovisphere/wear-checkin`. Ovisphere's Expo app does not have this listener
yet. Until it is added, the watch saves the mood locally and the send is
queued only.

## Health data

This starter does not read Health Connect. When Health Connect is added, use
read-only permissions and keep the data on the device.
