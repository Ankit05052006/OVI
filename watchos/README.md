# Ovisphere watchOS starter

A small watchOS app in SwiftUI with WatchConnectivity. It shows a quick mood
check-in (Good / Okay / Tired) with large buttons. The mood is saved on the
watch with `UserDefaults`. When the paired iPhone is reachable, the app sends
the mood word and a timestamp with `WCSession.sendMessage`.

Status: **starter code, NOT VERIFIED**. It was written but not built, because
this machine has no Mac or Xcode.

## Files

- `OvisphereWatch Watch App/OvisphereWatchApp.swift`: app entry point
- `OvisphereWatch Watch App/ContentView.swift`: SwiftUI screen
- `OvisphereWatch Watch App/WatchSession.swift`: WatchConnectivity session
- `project.yml`: XcodeGen spec for a watch-only app, watchOS 10+,
  bundle id `app.ovisphere.watch`

## Build and run

Option A, XcodeGen:

1. Install XcodeGen (`brew install xcodegen`).
2. From the `watchos` folder run `xcodegen generate` and open
   `OvisphereWatch.xcodeproj`.
3. Pick a paired Apple Watch or a watchOS Simulator and press Run.

Option B, Xcode:

1. Open Xcode and create a new watchOS App named `OvisphereWatch` with bundle id
   `app.ovisphere.watch` and watchOS 10 or newer as the minimum.
2. Add the three Swift files from `OvisphereWatch Watch App/` to the watch app
   target.
3. Pick a paired Apple Watch or a watchOS Simulator and press Run.

## Phone side (not built)

WatchConnectivity needs a `WCSessionDelegate` in the iPhone app on the same
team. Ovisphere's Expo app does not have this native bridge yet. Until it is
added, the watch keeps the mood locally and shows "Saved on this watch".

## Health data

This starter does not read HealthKit. When HealthKit is added, use read-only
access and keep the data on the device.
