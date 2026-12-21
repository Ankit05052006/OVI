# Ovisphere QA Report — Pre-launch

- Date: 21 December 2026 (follow-up after the 20 December 2026 QA pass)
- Branch: `master` (starting commit `93942de`; QA commits `005481f`, `17b9dc6`, `6a97438`, `6fb3f91`, plus the release-blocker follow-up after `6fb3f91`)
- Build agent: Windows 11 host, Git Bash, no physical Android phone, no iOS device/macOS, no Docker, no test Supabase project.
- Rules used: `PASS` means the test was run here and worked; `FAIL (fixed)` / `FAIL (open)` are real defects; `NOT VERIFIED` means it could not be run here; `NOT IMPLEMENTED` means the feature is absent in the code.
- Fake test data only (for example "QA", "Maa", fake cycle dates, fake recovery codes). No real health data was used.

## Tool and build versions

| Tool | Version |
|---|---|
| Node / pnpm | 24.22.1 / 12.25.1 |
| Expo / React Native / React | SDK ~59.0.0 / 0.89.0 / 19.3.0 |
| TypeScript / Vitest / Playwright | ~6.0.3 / 5.1.2 / 1.65.1 |
| ESLint / eslint-config-expo | 9.39.5 / ~59.0.0 |
| Python / FastAPI test run | 3.11.9 |
| JDK / Gradle | Temurin 17.0.21.1+2 / 9.4.1 |
| Android SDK / build-tools / NDK | targetSdk 37 / 37.0.0 (aapt2 2.20) / 28.2.13676358 |
| Android emulator | `rememberthis36`, Android 16 (API 36), x86_64, 1080x2400, 3 GB RAM, host GPU (`-gpu host`) |

## Summary

| Result | Count |
|---|---|
| Total checks | 116 |
| PASS | 67 |
| FAIL (fixed) | 9 |
| FAIL (open) | 5 |
| NOT VERIFIED | 26 |
| NOT IMPLEMENTED | 9 |

**Launch recommendation: NO-GO.** The code and config blockers (release signing, version alignment, privacy-policy link) are fixed in the follow-up. The Play Console Health apps declaration and Data safety form are still not done, and other open risks below remain (Android monkey/ANR, cold start, unverified device flows). Backend abuse limits, Office k-anonymity and PIN attempt lockout are fixed in the 21 Dec follow-up. Details are at the end of this report.

---

## Follow-up release-blocker fixes (21 Dec 2026)

| Item | Change | Check |
|---|---|---|
| Versions | `package.json` 1.0.0, `app.json` 1.0.0 (Android `versionName` 1.0.0, `versionCode` 1), backend API 1.0.0 | `aapt2 dump badging`: `versionCode='1' versionName='1.0.0'`; `about.tsx` fallback set to 1.0.0 |
| Privacy-policy link | "Open the privacy policy online" button on Privacy and About opens `https://ovisphere.pages.dev/privacy` (`src/lib/links.ts`, `app.json` `extra.privacyPolicyUrl`) | Typecheck, lint, Vitest (721 keys in en/bn/hi) pass. The hosted URL returned no response from this host, so deploy `dist/` (contains `privacy.html`) to Cloudflare Pages |
| Release signing | Tracked config plugin `plugins/with-release-signing.js` sets `signingConfigs.release` from `signing/keystore.properties` or `OVISPHERE_UPLOAD_*` env vars; local upload keystore `signing/ovisphere-upload.jks` and properties file are gitignored | `apksigner verify --verbose --print-certs`: APK verifies with v2 scheme, 1 signer, certificate SHA-256 `06365a85dd58bcbcd7cd42b46100b99e007c80af03c1436a627f8b980e8a5878`; AAB certificate owner `CN=Ovisphere, OU=Mobile, O=Ovisphere, L=Kolkata, ST=West Bengal, C=IN`; APK zip contains no keystore/secret files |
| Build | Rebuilt APK and AAB with the new version and signing config | BUILD SUCCESSFUL in 21m 04s, exit 0; 611 tasks (583 executed, 28 up-to-date); APK 121,135,076 bytes, AAB 88,511,481 bytes |

---

## A. Baseline

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| A1 | `pnpm install` | Windows host | PASS | Completed with lockfile | None |
| A2 | `pnpm typecheck` (`tsc --noEmit`) | Windows host | PASS | Exit 0 after all edits | None |
| A3 | `pnpm lint` (`expo lint`) | Windows host | FAIL (fixed) | Initially failed with 6 errors; after fixes exit 0: 0 errors, 84 warnings (style warnings only) | Fixed in `17b9dc6` (effect `setState`, impure `Date.now()`, `useMemo`, namespace enum) |
| A4 | `npx vitest run` | Windows host | PASS | 27 files, 180 tests passed (5.83 s) | Added 3 PIN, 2 sync-link and 1 prediction edge test; follow-up added 3 PIN lockout tests (`tests/pin-lockout.test.ts`) and 1 PIN lockout settings cleanup test |
| A5 | `pytest -q` | `backend/.venv` (in-memory store) | PASS | 27 passed at the QA pass; follow-up: 40 passed, 1 warning (0.71 s) | Added 13 backend tests for rate limits (including a shared store across workers, hashed keys and stale-row cleanup), report authentication/dedupe, k=20 and differencing attacks (`test_rate_limits.py`, `test_office.py`, `test_community.py`) |
| A6 | `npx playwright test` (21 tests) | Chromium desktop, Expo web dev server | PASS | Full run: 17 passed, 4 failed (11.0 m). 3 failures were dev-server `Bundling...` timeouts under 6 workers; they passed on `--workers=1` rerun. 1 failure was a wrong future date in the new leap-day test; test fixed and passed alone (27.0 s). See E1 note on worker count. | Test bugs fixed in `005481f` follow-up; final serial run after the Easy-mode screenshot test fix (`npx playwright test --workers=1`, `6a97438`): 21 passed (5.8 m), exit 0. Follow-up QA smoke rerun after the privacy link (`npx playwright test e2e/qa-smoke.spec.ts --workers=1`): 4 passed (8.2 m), exit 0. PIN lockout browser check (`npx playwright test e2e/pin-lockout.spec.ts --workers=1`): 1 passed (2.7 m), exit 0 |
| A7 | `pnpm export:web` | Windows host | PASS | Static site in `dist/` (15 MB) | None |
| A8 | Release Android APK + AAB (`./gradlew assembleRelease bundleRelease --no-daemon`) | Windows host, universal ABI | PASS | First build: APK 121,119,288 bytes (116 MiB), AAB 88,507,190 bytes (85 MiB), exit 0. Final rebuild after fixes: BUILD SUCCESSFUL in 33m 04s, exit 0 (611 tasks); APK 121,125,076 bytes, AAB 88,507,027 bytes. Follow-up signed build (21 Dec 2026): BUILD SUCCESSFUL in 21m 04s, exit 0; APK 121,135,076 bytes, AAB 88,511,481 bytes; versionName 1.0.0, versionCode 1 | None in build itself; see G6 for signing |
| A9 | `pnpm audit --json` | Windows host | PASS | 843 dependencies: 5 moderate, 0 high, 0 critical, 0 low (exit 1) | **Open risk:** advisories 1244623 and 1251034 in `minimatch` (via `expo > @expo/fingerprint`), 1252497/1252498/1252499 in `css-what` (via `react-native-svg > css-select`). Build/CLI-time transitive packages; update when Expo updates them |
| A10 | `pip-audit` | `backend/.venv` | NOT VERIFIED | `python -m pip_audit` not installed in the virtualenv | Install `pip-audit` and run it on `backend/requirements.txt` |

## B. Smoke test

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| B1 | Every route opens directly (28 routes), no unmatched route, no horizontal overflow, no console/page errors | Web Chromium 390x844 | PASS | `e2e/qa-smoke.spec.ts` "smoke: every route opens directly…" passed in full run | None |
| B2 | Back navigation Privacy → More | Web | PASS | Same spec: `back-row` returns to `/more` | None |
| B3 | Key routes in Bengali and Hindi | Web | FAIL (fixed) | `e2e/qa-smoke.spec.ts` localization test passed | Stale privacy copy said no server/sync later in all 3 languages; corrected in `17b9dc6` |
| B4 | Every screen on Android emulator | Android 16 emulator | NOT VERIFIED | Only Today, deep links and launch were observed; monkey could not get past the emulator launch focus timeout (see E1) | Manual/emulator walk of all screens still needed |
| B5 | Android emulator launch shows Today screen | Android 16 emulator | PASS | UI dump after launch showed "Hello", "On this phone only", Today card; focused window `com.ovisphere.app/.MainActivity`; no FATAL | Cold start slow: see I1 |
| B6 | Deep links open the right screen: `ovisphere://sync`, `/privacy`, `/community`, `/learn`, `/recipe/wb-shukto` | Android 16 emulator | PASS | Each `am start -a VIEW -d <uri>` opened the expected screen; no FATAL/ANR in that loop | None |
| B7 | Sync notification tap deep link (`{type:'sync'}` → `/sync`) | Native Android device | NOT VERIFIED | Pure payload helper covered by `tests/sync-link.test.ts` (2 passed); listener wired in `_layout.tsx`; no real FCM notification tap was run on this build | Verify on device with a real push |
| B8 | Unhandled promise rejections in browser logs | Web | PASS | `pageerror`/console-error collectors empty in QA specs | None |
| B9 | Custom 404 / unmatched route page | Web | PASS | All routes open directly; no "Unmatched Route" seen | No custom `+not-found.tsx` exists |

## C. Feature tests (existing features)

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| C1 | Onboarding: language, last-period choice, privacy, life stage, PIN/skip | Web | PASS | `e2e/onboarding.spec.ts` (2 tests) and QA smoke passed | Sprint/life-stage flakiness under overloaded dev server; passes serially |
| C2 | Onboarding arbitrary future/old/invalid date entry | Web | NOT IMPLEMENTED | Onboarding offers Today / Yesterday / Skip only | A free date field does not exist |
| C3 | PIN set, wrong PIN message, lock now, auto-lock on reload, decoy PIN | Web | PASS | `e2e/onboarding.spec.ts`, `e2e/disguise.spec.ts`; unit tests in `tests/disguise`/`tests/m5.test.ts` | PIN hashing upgraded (G8) |
| C4 | Repeated wrong PIN attempts / lockout | Web + Vitest | FAIL (fixed) | `src/lib/pin-lockout.ts`: after 5 wrong PINs the pad locks for 30 s; each further wrong try doubles the wait, capped at 15 min. The lock state (`pinFailures`, `pinLockedUntil`) is saved in settings per profile, survives reload, and resets after a correct PIN. `src/components/pin-lock.tsx` disables the pad and shows a countdown message (`pin.locked` in en/bn/hi); `src/state/settings.tsx` refuses attempts while locked. Unit tests: `tests/pin-lockout.test.ts` (3 passed), `tests/settings.test.ts` lockout cleanup test; `npx vitest run`: 180 passed in 27 files. Browser test (`e2e/pin-lockout.spec.ts`, Chromium 390x844, `--workers=1`): 1 passed (2.7 m), exit 0. Observed on the lock screen: 4 wrong tries showed `pin-error` and no lock message; the 5th wrong try showed `pin-locked` with "Too many wrong tries. Try again in N seconds." (N ≤ 30), the digit keys were disabled, and a forced tap on digit 1 left the dots at "0 of 4 digits". After a page reload the lock message and disabled keys were still shown, and the wait ended on its own. The pad then worked again and the right PIN (1234) opened More. After that, one wrong try showed only `pin-error`, so the correct unlock had cleared the counter. No page errors or console errors were recorded. Screenshot: `docs/screenshots/34-pin-lockout.png`. Typecheck exit 0, lint 0 errors. The locked screen was not run on an Android/iOS device. | Fixed. Remaining: the lockout is client-side only (offline guessing against the stored hash is not rate limited), and a device biometric/keystore gate is still not built |
| C5 | PIN auto-lock on app background/foreground and app kill/reopen | Android emulator | NOT VERIFIED | No `AppState` lock handler found; web reload auto-lock is tested | Verify and add background lock if missing |
| C6 | Live language switch en/bn/hi, 721 keys each, no overflow | Web + Vitest | PASS | `tests/i18n.test.ts`; 721 keys in each locale; Playwright localization + Learn tests | Privacy copy updated in all 3 languages (`17b9dc6`); privacy-policy link key added in follow-up |
| C7 | Easy mode larger text and no horizontal overflow | Web | PASS | QA smoke Easy/dark test: font size increased; 7 routes no overflow | None |
| C8 | Calendar: log period, end period, two-tap remove, history, leap day, year boundary, future day disabled | Web + Vitest | PASS | `e2e/phase2.spec.ts`, `e2e/qa-edge.spec.ts` calendar test (passed 27.0 s); unit `tests/dates.test.ts`, `tests/cycles.test.ts` | Future dates are disabled (verified in snapshot); past leap day 29 Feb 2024 logs and removes correctly |
| C9 | Overlapping periods | Web/unit | NOT VERIFIED | No overlapping-period test exists | Add edge tests |
| C10 | Calendar after device timezone change and back | Android emulator | NOT VERIFIED | Not run | Human/emulator check |
| C11 | Check-ins: all fields, 500 chars, 501st blocked, emoji/Indian text, rapid double save, reload persistence | Web | FAIL (fixed) | `e2e/qa-edge.spec.ts` check-in test and `e2e/phase2.spec.ts` | Today check-in effect called `setState` and used `useMemo`; refactored to keyed `CheckInCard` (`17b9dc6`) |
| C12 | Prediction: 0, 1, 2, 6+ cycles, irregular, very short (10 d) and very long (90 d) cycles | Vitest | PASS | `tests/prediction.test.ts` (all passed) | Added short/long/10/90-day boundary test (`17b9dc6`) |
| C13 | Backup/restore: correct passphrase, wrong passphrase, corrupted and truncated files rejected | Web + Vitest | PASS | `e2e/phase2.spec.ts`, `e2e/qa-edge.spec.ts`, `tests/backup.test.ts` | None |
| C14 | Backup from older app version and large dataset restore | Web | NOT VERIFIED | Only current format v1 round-trip tested; large dataset not tested | Add migration/large-data test |
| C15 | Local reminders: granted, denied, revoked, reboot persistence, battery saver, web blocked | Android/web device | NOT VERIFIED | Logic tests only (`tests/reminders.test.ts`); no native permission/reboot test here | Human device check |
| C16 | Doctor report: empty and normal data, share/save | Web | PASS | `e2e/phase3.spec.ts`; `tests/report.test.ts` | None |
| C17 | Doctor report with large dataset and native share/save | Android | NOT VERIFIED | Not run | Human device check |
| C18 | Warning signs wording never diagnoses | Vitest + text review | PASS | `tests/warning-signs.test.ts`; wording points to a doctor and never diagnoses | Medical review still needed |
| C19 | Share a signal: create, 3-day expiry, revoke, expired behaviour | Vitest + Web | PASS | `tests/signals.test.ts`, `e2e/phase3.spec.ts` | None |
| C20 | Learn cards: all 6 open in en/bn/hi | Web | PASS | `e2e/qa-smoke.spec.ts` Learn test passed | None |
| C21 | Cloud sync: create code, upload, restore on second client, conflict retry, wrong code, delete with two taps | Web with fake sync server | PASS | `e2e/phase4.spec.ts` passed | None |
| C22 | Cloud sync: offline during upload, server down, slow network, app killed mid-upload | Web/Android | NOT VERIFIED | Not run against a live backend | Manual/network-throttled test |
| C23 | Push: token registration, delivery, sender filter, tap deep link, no health data, permission denied | Android device + FCM | NOT VERIFIED | README reports a one-time emulator FCM test on 18 Dec 2026; it was not re-run on this final build. Payload helper unit-tested; payload text is neutral | Re-run live FCM test and permission-denied flow on current APK |

## D. New feature tests (Modules that exist)

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| D1 | Life-stage onboarding (single/multiple), change later, adaptive Today | Web + Vitest | PASS | `e2e/onboarding.spec.ts` life-stage test; `tests/m0.test.ts`, `tests/m2.test.ts` | None |
| D2 | Ovi guide text and quiet mode | Web + Vitest | PASS | `tests/m2.test.ts`, Today flow in Playwright | None |
| D3 | Ovi voice / read-aloud on Android/iOS | Native device | NOT VERIFIED | Web uses browser speech only; no native TTS test | Human device check |
| D4 | Wellness Garden growth, rest bloom, no punishment, encrypted persistence | Web + Vitest | PASS | `tests/m2.test.ts`, `e2e/games.spec.ts` | None |
| D5 | Daily loop and notification budget (max 3/day, quiet hours, discreet wording) | Vitest | PASS | `tests/m2.test.ts` (budget helpers) | Native scheduling not verified (C15) |
| D6 | Recipe schema validation of every recipe and pack integrity hashes | Vitest | PASS | `tests/m1.test.ts`: 120 recipes across 8 packs validate; manifest hashes match; 0 missing en/bn/hi titles | All 120 have `needs_review: true` and `reviewed_by: null` (human review needed) |
| D7 | Recipe Kitchen: daily card, filters, pantry match, synonyms, units, cooking mode | Web + Vitest | PASS | `e2e/kitchen.spec.ts`, `tests/m1.test.ts` | None |
| D8 | Cooking mode voice "next", screen-awake, timers on device | Android device | NOT VERIFIED | Web cooking mode test passed; native voice/awake not run | Human device check |
| D9 | Recipe language independent from UI language and translation fallback | Web | NOT VERIFIED | No dedicated selector/fallback test found | Add test |
| D10 | Recipe Vault: typing, encryption, voice/photo/PDF export | Web + code | FAIL (open) | Typing and encrypted storage exist and are tested (`e2e/planner.spec.ts`, `tests/m6.test.ts`); voice, photo and PDF export are absent | No voice/photo/PDF input or export |
| D11 | Content packs: download, version upgrade, interrupted download, no storage, offline cache, hash mismatch | Code + Vitest | NOT IMPLEMENTED | Packs are bundled only; `loadContentPack` verifies SHA-256 and caches offline (`tests/m0.test.ts`); no download/upgrade flow | Remote download/versioning not built |
| D12 | Games: Daily Quiz, Myth Buster, Focus Sprint, Alpona Designer, Memory Match, Word Play, Proverb Completion | Web + Vitest | PASS | `e2e/games.spec.ts`, `e2e/tools.spec.ts`; `tests/m3.test.ts`, `tests/m7.test.ts` | None in tested flows |
| D13 | Ludo, Snakes & Ladders, Carrom, Tambola | — | NOT IMPLEMENTED | No code exists | Not built |
| D14 | Life-stage trackers: PCOS, midlife, medicine tick, screening reminders, emergency card | Vitest | PASS | `tests/m4.test.ts` | No Playwright flow for M4 screen |
| D15 | Voice medicine alarm, lock-screen emergency card | — | NOT IMPLEMENTED | README states medicine/screening reminders are in-app records only; emergency card is in-app | Not built |
| D16 | Disguise mode: decoy PIN opens recipe-only view, leaks nothing, quick exit, neutral notification text | Web + Vitest | PASS | `e2e/disguise.spec.ts`, `tests/m5.test.ts` | None |
| D17 | Shared-phone profiles: separation, each PIN, delete leaves others | Web + Vitest | PASS | `e2e/profiles.spec.ts`, `tests/profiles.test.ts` | None |
| D18 | Low-literacy mode: full zero-typing flow | — | NOT IMPLEMENTED | Only larger text/buttons exist; no icon-first/voice flow | Not built |
| D19 | Weekly planner, shopping list, Recipe Vault typing, 30-day journeys, widget data | Web + Vitest | PASS | `e2e/planner.spec.ts`, `tests/m6.test.ts` | Native home-screen widget not built |
| D20 | Office phase: desk moves, burnout hint, rights checklist, leave note helper, anonymous pulse | Web + Vitest | PASS | `e2e/office.spec.ts`, `tests/m8.test.ts` | Checklist PDF and HR dashboard are NOT IMPLEMENTED |
| D21 | Office k-anonymity: groups under 20 return nothing; differencing attack | Backend in-memory | FAIL (fixed) | Follow-up: default `k_anonymity` is 20 and `OFFICE_K_ANONYMITY` has a floor of 20 (`test_default_k_anonymity_is_20_with_a_floor`). 19 check-ins return suppressed with `k=20`; 20 check-ins return rounded averages (`test_group_at_k_gets_rounded_averages`). Differencing tests: repeated queries stay suppressed below k; 10 known check-ins added to a 10-person team show only group averages and subtracting the attacker's own sum gives the team sum, not one person; adding one known check-in to a 20-person group moves the total only by the known value within rounding (`test_differencing_queries_stay_suppressed_below_k`, `test_known_checkins_added_to_reach_k_do_not_identify_one_person`, `test_differencing_own_checkin_delta_leaks_no_extra_data`). Office write/read are rate limited per IP (30/min default). App copy and fallback changed from 5 to 20 | Fixed. Rate counters now use a shared store across workers (PostgreSQL in production, shared memory in tests); a whole-group aggregate is still visible at k=20, as expected for k-anonymity |
| D22 | Community: circles, pre-moderation, minors blocked, keyword filter, report auto-hide, moderator token | Backend + Web | PASS | `pytest` community tests; probe: no `ageGate` → 422, post starts pending and hidden, no/moderation token → 503/403, wrong token → 403, 3 reports hide post; `e2e/community.spec.ts` | Report spam and no rate limit recorded under G6 |
| D23 | Community community-safety extras: SOS/trusted-contact alerts, live doctor directory | — | NOT IMPLEMENTED | No SOS alert flow; directory is sample text; helplines 181/112 shown with verify note | Not built / sample only |
| D24 | Pad Bank and ASHA toolkit | Web + Vitest | PASS | `e2e/community.spec.ts`, `tests/m9.test.ts` | Offline ASHA notes encrypted; helpline numbers not re-verified |
| D25 | New ideas: Ritu Cycle, Alpona of the Month, cooking micro-habits, Rescue Card, Care Whisper, Time Capsule Letters, Nearby Pack Sharing, Doctor Visit Companion, stories, weather nudges, poem of the day, route shopping list | — | NOT IMPLEMENTED | Not found in code; Alpona Designer game exists and passed in D12 | Not built |

## E. Crash and stress testing

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| E1 | Android monkey, thousands of events × ≥3 seeds | Android 16 emulator | FAIL (open) | 4 attempts (seeds 7, 11; earlier 1, 42; 100–3000 events, throttle 20–300 ms, animations off, app AOT compiled, host GPU): monkey aborted at event 3 with `ANR in com.ovisphere.app … Input dispatching timed out (Application does not have a focused window)`. Logcat shows monkey starts `MainActivity`, then InputDispatcher waits 5 s for a focused window and drops the key event. App itself rendered Today in about 5 s on its own and showed no FATAL. Monkey result is **not clean**. | Likely emulator/Android 16 focus handshake; not proven app fault, but no crash-free claim can be made. Re-run on physical phone or lower API emulator |
| E2 | Rapid navigation, rapid back, orientation change, split-screen, max font scale, max display size | Android/web | NOT VERIFIED | Only rapid double save and two-tap remove were tested; app is portrait-locked; no font-scale/split-screen run | Device check |
| E3 | Process death (kill app) during check-in save, backup, sync upload | Android | NOT VERIFIED | Not run | Device check |
| E4 | Low memory, low storage, airplane mode on/off mid-action, very slow network | Android | NOT VERIFIED | Not run | Device check |
| E5 | Large data: 5 years of daily check-ins and 500 recipes | Web/Android | NOT VERIFIED | Dataset is 120 recipes; no 5-year seed run | Add stress seed |
| E6 | Date edge cases: device date forward/back, DST/timezone midnight rollover | Unit + device | PASS | `tests/dates.test.ts`, `tests/cycles.test.ts`, calendar leap/year boundary web test pass; actual device date/timezone change NOT VERIFIED | None in unit tests |
| E7 | Logcat FATAL EXCEPTION / ANR / JS errors across Android runs | Android emulator | FAIL (open) | No `FATAL EXCEPTION` observed; repeated `ANR in com.ovisphere.app` with the focus reason above occurred during every monkey attempt | Same as E1 |
| E8 | Global error boundary with friendly message, no data loss | Code review | NOT IMPLEMENTED | No `ErrorBoundary` export or app-level boundary found in `src/app/_layout.tsx` | Add an Expo Router `ErrorBoundary` with friendly copy |

## F. Data integrity and migration

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| F1 | Install previous build, create data, upgrade to new build; SQLite/IndexedDB migrations | Android emulator | NOT VERIFIED | Previous build was replaced with fresh install; no upgrade-in-place run. Storage schema unchanged in this QA pass | Device upgrade test needed |
| F2 | Old backup restores on new version | Vitest | PASS | Backup format v1 round-trip and rejection tests pass (`tests/backup.test.ts`) | Real old-build backup not verified |
| F3 | Uninstall/reinstall behaviour documented | Docs | PASS | README and updated privacy text state: deleting app/clearing browser data removes on-phone notes unless backup/cloud copy kept (`17b9dc6`) | None |

## G. Security and privacy

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| G1 | Server stores only ciphertext and token hash; health data encrypted at rest where claimed | Probe + code review | PASS | `pytest` security tests and API probe: pull returns only `ciphertext`, `revision`, `updatedAt`; server hashes bearer token; backups/sync encrypt on device (AES-256-GCM + PBKDF2-SHA256). **Note:** cycle/check-in records and settings are stored unencrypted in IndexedDB/SQLite; only M2+ personal data uses the local device key. | Documented limit; consider encrypting all cycle/check-in data at rest |
| G2 | PIN storage upgraded from salted SHA-256 to PBKDF2 | Vitest + code | FAIL (fixed) | `src/lib/pin.ts`: PBKDF2-HMAC-SHA256, 210,000 iterations, prefix `pbkdf2-sha256$`; old SHA-256 hashes still verify and are rehashed on next successful unlock (`src/state/settings.tsx`). `tests/pin.test.ts`: 3 tests pass. | Fixed in `17b9dc6` |
| G3 | Logs, crash reports, analytics, network traffic, push payload leakage of health data/recovery code | Code + probe + emulator logs | PASS | No analytics/tracking code found; sync uploads ciphertext only; `tests/sync-link.test.ts` and `m5` check neutral text; push payload is `{"type":"sync"}`; no recovery code found in logs inspected. Device network capture NOT VERIFIED | No native traffic capture was done |
| G4 | No secrets in repo or build (`google-services.json`, service account, `.env`, signing key) | Git + APK scan | PASS | `git ls-files` shows only `backend/.env.example`; ignore rules cover `google-services.json`, `backend/firebase-service-account*.json`, `backend/.env`, `*.jks`/`*.keystore` and `/signing/`; `git status --ignored signing` shows `!! signing/`; APK zip scan found no matching files | None |
| G5 | Release has no cleartext HTTP or debug flags | Manifest/APK | PASS | Merged manifest has `usesCleartextTraffic` unset (false for targetSdk 37), no `debuggable=true`; `app.json` sets `allowBackup:false` and blocks `android.permission.SYSTEM_ALERT_WINDOW`. Merged manifest check: allowBackup=false; SYSTEM_ALERT_WINDOW absent; no usesCleartextTraffic or debuggable attribute | Fixed manifest privacy settings (`17b9dc6`, prebuild) |
| G6 | Release APK signing | APK cert | FAIL (fixed) | Follow-up: release build uses `signingConfigs.release` from tracked `plugins/with-release-signing.js`. Local upload keystore `signing/ovisphere-upload.jks` (RSA 4096, PKCS12, valid to 2054) and `signing/keystore.properties` are in gitignored `signing/`; env vars `OVISPHERE_UPLOAD_*` also work. `apksigner verify --verbose --print-certs`: Verifies; v2 scheme true; 1 signer; certificate SHA-256 `06365a85dd58bcbcd7cd42b46100b99e007c80af03c1436a627f8b980e8a5878`. AAB certificate owner `CN=Ovisphere, OU=Mobile, O=Ovisphere, L=Kolkata, ST=West Bengal, C=IN`, same SHA-256. Old debug-signed cert SHA-256 `fac61745...` no longer used | Fixed: Play upload key is a private release key, not the debug keystore. Keep the keystore and password in a safe backup; they are not in the repo or chat |
| G7 | API abuse: invalid tokens, oversized payload, malformed ciphertext, unregistered device, CORS | Backend in-memory probe | PASS | 401 missing/bad/basic token; 409 stale revision; 422 oversized (512,001 chars), wrong cipher, non-JSON, bad platform/mood/org; 404 unregistered; CORS disallowed origin 400 with no allow-origin header; allowed origin reflected | None |
| G8 | API rate limiting, replayed report spam, anonymous write abuse | Backend in-memory probe | FAIL (fixed) | Follow-up: rate limits return 429 with `{"code":"RATE_LIMITED"}` and `Retry-After` — sync 60/min per token hash plus 120/min per IP (bad-token floods), office write/read 30/min per IP, community post 10/min per IP, community read 120/min per IP, report 10/min per token. Production uses the shared PostgreSQL `RateLimitCounter` table with one atomic `INSERT ... ON CONFLICT ... RETURNING` per hit, so several workers share limits; local/tests use an in-memory store. Bucket keys (which can contain an IP address) are stored only as SHA-256 hashes (`hash_rate_limit_key`), and stale counter rows are deleted by `RATE_LIMIT_CLEANUP_SQL` at most once per 60 s (default: rows older than max(window, 3600 s)). Report endpoint requires `Authorization: Bearer <64-hex>`; the same reporter gets `duplicate: true` and adds no report; 3 distinct authenticated reporters hide the post. Tests: `test_rate_limits.py` (8 passed, including shared store across two app instances, the Prisma store, hashed keys and stale-row cleanup), `test_reports_require_auth_and_are_deduplicated`, `test_report_rate_limit_stops_one_token_spamming`; pytest 40 passed. App sends its sync token or a stored random device token (`src/lib/report-token.ts`). Migration `20261221000000_community_reports_and_rate_limits` adds `CommunityPost`, `CommunityReport`, `OfficeCheckIn` and `RateLimitCounter` | Fixed. Anyone can still mint a random bearer token, so moderator review of reports is still advised; the PostgreSQL rate-limit store (including hashing and cleanup) was tested with a fake database, not a live Postgres instance |
| G9 | SQL injection strings against live DB | Supabase/Prisma | NOT VERIFIED | No test database available; code uses Prisma queries | Run API injection tests against test Supabase |
| G10 | Screenshot/recents protection (FLAG_SECURE) for PIN/health screens | Code review | NOT IMPLEMENTED | No `FLAG_SECURE`/screen-capture protection found | Evaluate and add for lock/health screens |
| G11 | Minor safety: no chat, sharing to strangers, or ads for under-18 | Web + Backend | PASS | Community screen blocks girl life stage; server rejects posts without `ageGate: "adult"` (422); no chat or ads code | Trusted-contact share feature is not built (D23) |
| G12 | Android backup and overlay permission | Manifest | FAIL (fixed) | Initial release manifest had `allowBackup="true"` and `SYSTEM_ALERT_WINDOW`; fixed in `app.json` and regenerated with `expo prebuild` (`17b9dc6`); merged manifest: allowBackup=false; SYSTEM_ALERT_WINDOW absent; no usesCleartextTraffic or debuggable attribute | Fixed |

## H. Accessibility and localization

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| H1 | TalkBack screen reader on key flows, labels and focus order | Android device | NOT VERIFIED | No TalkBack run; many controls have `accessibilityRole`/labels but not audited | Human accessibility test |
| H2 | Contrast in light and dark palettes | Static calculation | PASS | Computed WCAG ratios for 12 text/background pairs per mode: all ≥ 4.5:1 (lowest 4.76 light `accent` on `bg`; lowest dark 7.38) | None |
| H3 | Touch targets ≥ 48dp (56dp in Easy mode) | Static tokens | PASS | `layout.minTap=48`, `easyMinTap=56`; Easy mode font growth verified in browser test. Actual device target measurement NOT VERIFIED | None in tokens; visual device check still advised |
| H4 | Every string exists in en/bn/hi; list `needs_review`; Bengali/Hindi no truncation | Vitest + Web | PASS | 721 keys in each locale and parity test passes; `REVIEWED_STRING_KEYS` is empty, so all 721 keys × bn/hi (1,442 strings) are flagged needs review; web no-overflow checks pass for bn/hi | Native Bengali/Hindi review needed |
| H5 | Correct date/number formats | Vitest | PASS | `tests/format.test.ts`, `tests/dates.test.ts` | None |
| H6 | Voice features fail gracefully when Bengali/Hindi TTS/STT unavailable | Android device | NOT VERIFIED | Not run; no native speech test | Device check |

## I. Performance

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| I1 | Cold start under 3 s on low-end profile | Android 16 emulator (3 GB, host GPU) | FAIL (open) | After force-stop, Today became visible in about 5 s (polled UI dump; launcher command returns before first frame). Three `am start -W` trials all timed out at 10.15–10.32 s (`Status: timeout`, `WaitTime: 10154–10320 ms`). This is over the 3 s target; emulator without Play services and JS dev overhead not isolated. | Profile on a physical low/mid-range phone and improve startup (AOT/profile, font loading, hydration) |
| I2 | Screen transitions and memory | Android 16 emulator | PASS | `dumpsys meminfo`: TOTAL PSS ≈ 98 MB, RSS ≈ 234 MB while idle on Today. Transition timing not benchmarked | None measured; transitions unverified |
| I3 | APK/AAB size | Build outputs | PASS | APK 121,119,288 bytes (116 MiB); AAB 88,507,190 bytes (85 MiB). AAB ≈ 41% smaller than universal APK; includes 4 ABIs | Size is large for a low-end market; consider per-ABI bundles (Play does this) and removing unused Expo template images (~134 KB) |
| I4 | Content pack sizes | Files | PASS | 9 packs total 507,384 bytes; largest `recipes-bengali.json` 206,715 bytes; no pack over 2 MB | None |
| I5 | Battery: no wake-lock leaks or busy loops; reminders scheduled | Android device | NOT VERIFIED | Static manifest includes `WAKE_LOCK`; no battery profile or wake-lock audit on device | Device check |

## J. Backend

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| J1 | All Pytest tests against in-memory store | `backend/.venv` | PASS | 40 passed (27 after the QA pass; 13 added in the follow-up) | Rate-limit, shared-store, hashed-key/cleanup, report-auth and k-anonymity tests added |
| J2 | Pytest against test Supabase DB; confirm zero spaces/devices after | Supabase | NOT VERIFIED | No test Supabase project/credentials available; do not run against production | Create test DB and re-run |
| J3 | Health endpoint, lifespan startup/shutdown, error responses without stack traces, CORS | Backend probe | PASS | `/health` 200; structured JSON errors (401/404/409/422); no tracebacks in responses; CORS disallowed origin 400, allowed origin reflected; Pytest covers lifespan | None |
| J4 | Docker image build | Docker | NOT VERIFIED | `docker` is not installed on this host (`command not found`) | Build `backend/Dockerfile` in CI |
| J5 | Light load: 50 concurrent uploads | Backend in-memory | PASS | 50 threads: 50/50 register 200, 50/50 upload 200 in 1.54 s (in-memory store, local TestClient; not production DB latency) | Re-test against real Postgres |
| J6 | Error responses leak no stack traces | Backend probe | PASS | Responses contained code/detail only | None |

## K. Content QA

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| K1 | Schema validation of all recipes and pack hashes | Vitest | PASS | 120 recipes across 8 recipe packs; 0 schema errors; all manifest SHA-256 hashes match; 0 missing en/bn/hi titles | None |
| K2 | Schema validation of lessons, quizzes, journeys, scheme cards | Code/Vitest | NOT VERIFIED | No formal schema validators exist for these; TypeScript compile and unit logic tests pass | Add validators or reviewer checklist |
| K3 | Missing `reviewed_by`, medical claims, helpline/scheme data | Files + grep | PASS | 120/120 recipes `needs_review: true`, `reviewed_by: null`; all bn/hi strings flagged; remedy cards carry "Not a medicine"/doctor-caution text; no explicit cure/treat claim found except UI budget label "Treat" and tracker disclaimer "do not diagnose or treat". Helplines 112/181/14416 and scheme cards include verify notes and were not externally re-verified | Full clinician review required; re-verify helplines and schemes before release |
| K4 | Copyrighted songs, lyrics, images | Files | PASS | No audio files bundled; images are app icons/logos and unused Expo template images; no songs/lyrics. Legal review of proverbs/word lists still needed | Legal review needed |
| K5 | Human reviewer list | Docs | PASS | See Human checklist below and README limits | None |

## L. Release readiness

| ID | Test | Platform | Result | Evidence | Bug found / fix |
|---|---|---|---|---|---|
| L1 | Final clean build, fresh install on emulator, smoke + full Playwright again | Android emulator + Chromium | PASS | Final build exit 0; fresh uninstall/install Success; onboarding completed through all 4 steps; Today rendered in 5 s; `ovisphere://sync` opened Sync screen; no FATAL/ANR. Final `npx playwright test --workers=1` after the Easy-mode test fix (`6a97438`): 21 passed (5.8 m), exit 0. Android monkey remains open (E1). Follow-up (21 Dec 2026): signed release build exit 0 (versionName 1.0.0, upload cert); `npx playwright test e2e/qa-smoke.spec.ts --workers=1`: 4 passed (8.2 m), exit 0; emulator reinstall was not repeated in the follow-up | See E1 (monkey) and I1 (cold start) |
| L2 | Version numbers, app name, icons, permissions, privacy policy link, Play health declaration | Config/APK | FAIL (open) | Follow-up fixed versions: `package.json` 1.0.0, `app.json` 1.0.0, Android `versionName` 1.0.0 / `versionCode` 1, backend API 1.0.0. Added the privacy-policy link on the Privacy and About screens (`https://ovisphere.pages.dev/privacy`; `src/lib/links.ts` and `app.json` `extra.privacyPolicyUrl`). App name Ovisphere and icons configured. Permissions in final manifest unchanged: INTERNET, READ_EXTERNAL_STORAGE and WRITE_EXTERNAL_STORAGE (maxSdk 32), VIBRATE, ACCESS_NETWORK_STATE, RECEIVE_BOOT_COMPLETED, POST_NOTIFICATIONS, WAKE_LOCK, com.google.android.c2dm.permission.RECEIVE, DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION, BIND_GET_INSTALL_REFERRER_SERVICE. Remaining: Play Console Health apps declaration and Data safety form are not done; `https://ovisphere.pages.dev/privacy` returned no HTTP response from this host during the check, so the current `dist/` (which contains `privacy.html`) must be deployed to Cloudflare Pages. | Fixed versions and privacy link; complete Play health declaration/data safety and deploy the web export before publishing |
| L3 | Temporary files/debug edits removed; README honest limits updated | Workspace | PASS | Temporary QA scripts removed; no cleartext manifest edit; temp dir deleted; emulator stopped at cleanup; README updated in docs commit | None |
| L4 | Human checklist written | Docs | PASS | See below | None |

---

## Human checklist (cannot be done in this environment)

1. **Physical Android phones**: install the signed release APK and AAB build on low-end (2 GB), mid-range and high-end phones; Android 10–16; test cold start, all screens, notifications, reboot persistence, battery saver, airplane mode, low storage/RAM, background lock, app kill mid-save and upgrade-in-place.
2. **iOS devices and APNs**: build with Xcode, test all flows, local notifications, push, PIN, backup/share sheet; APNs is not tested.
3. **Push**: register an FCM token on the final APK, send a sync push, verify notification content has no health data, sender-token filter, and tap opens Sync screen; test permission denied and revoked.
4. **Monkey/stress**: run `adb shell monkey` on a real phone or lower-API emulator for 3 seeds × several thousand events; repeat rapid navigation, rotation/split-screen, max font/display size, process-kill during writes, 5-year dataset and 500 recipes.
5. **Bengali and Hindi native speakers**: review all 1,442 flagged strings and 120 recipe translations; check glyph rendering and truncation on devices; check read-aloud/TTS fallback.
6. **Doctors/dietitian**: review all 120 recipes, nutrition/safety tags, warning signs, remedy evidence labels, trackers, PCOS/midlife content, and the "not a medicine"/"does not diagnose" wording.
7. **Accessibility users**: TalkBack pass on key flows, focus order, labels, 48dp targets, Easy/Low-literacy flow, contrast on device, one-handed use.
8. **Legal/privacy review**: privacy policy hosting and link, Data Safety/Play Health declaration, consent wording for Office/Community, moderation policy, helpline/scheme accuracy, copyright review of word/proverb content, encryption claims.
9. **Real-user pilot**: small supervised pilot with fake/test accounts; check crash reports and support feedback before wider release.

## Open risks (priority order)

1. **Release items:** code/config blockers fixed on 21 Dec 2026—release APK is signed with a local upload keystore (G6), versions are aligned to 1.0.0 (L2), and the privacy-policy link is in Privacy and About (L2). Still open: Play Console Health apps declaration and Data safety form (cannot be done from the repo); deploy the current `dist/` so `https://ovisphere.pages.dev/privacy` is live; keep the upload keystore and password backed up safely (not in git).
2. **Moderation and abuse (reduced):** rate limits, authenticated deduplicated reports and Office k=20 with differencing tests are in place (D21, G8). Rate counters are shared across workers through the PostgreSQL `RateLimitCounter` table (running the new Prisma migration is required); keys are stored as SHA-256 hashes, not raw IPs, and stale rows are cleaned up. Remaining limits: a random bearer token can still be minted, so report auto-hide still needs moderator review; Office limits are per IP and NAT or distributed clients can weaken them; the PostgreSQL rate-limit path was not tested against a live Postgres instance here.
3. **Android stability unproven:** monkey aborts on emulator focus ANR; all screens, process death, background lock and upgrade-in-place are not verified; no global error boundary (E1–E3, E8, C5).
4. **Performance:** cold start is ~5 s observed (and >10 s `am start -W` timeout) against a 3 s target (I1).
5. **PIN safety (reduced):** attempt lockout is now in place (5 wrong tries → 30 s lock, wait doubles up to 15 min, saved per profile; C4), but it is client-side only and the stored local hash is not rate limited; PIN lock background behaviour unverified; no FLAG_SECURE/recents protection (C4, C5, G10).
6. **Health data at rest:** cycle/check-in data and settings are not encrypted at rest; backup was disabled in manifest but local DB remains plaintext (G1).
7. **Content review:** every recipe is unreviewed and all Bengali/Hindi strings are machine-translated; helplines/schemes need current verification (K3, H4).
8. **Unverified integrations:** live Supabase tests, Docker build, FCM on final APK, iOS/APNs, offline/slow sync, reminders on device (C15, C22, C23, J2, J4).
9. **Dependency advisories:** 5 moderate transitive advisories in `minimatch` and `css-what`; no high/critical (A9).
10. **Missing scope items:** Ludo/Snakes & Ladders/Carrom/Tambola, content-pack download/upgrade, Recipe Vault voice/photo/PDF, native widgets, zero-typing low-literacy flow, SOS alerts, FLAG_SECURE, global error boundary, and the new-ideas list (D10, D11, D13, D15, D18, D23, D25, E8, G10).

## Crash-free statement

**Not issued.** Smoke tests passed on web and the Android Today screen/deep links rendered without a FATAL exception, but Android monkey testing did not run clean: 4 attempts aborted at event 3 with `ANR in com.ovisphere.app … Application does not have a focused window`, and the full Android screen walk/process-kill tests were not completed. A crash-free claim requires a clean monkey run and complete smoke on a physical device or stable emulator.

## Commands used (for repeatability)

```bash
# Host checks
pnpm install && pnpm typecheck && pnpm lint && npx vitest run && pnpm export:web
npx playwright test                      # default workers
npx playwright test --workers=1 e2e/onboarding.spec.ts e2e/planner.spec.ts e2e/profiles.spec.ts e2e/qa-edge.spec.ts
pnpm audit --json

# Backend
cd backend && .venv/Scripts/python.exe -m pytest -q

# Release signing (local; signing/ is gitignored; do not commit)
# keytool -genkeypair -v -storetype PKCS12 -keystore signing/ovisphere-upload.jks \
#   -alias ovisphere-upload -keyalg RSA -keysize 4096 -validity 10000
# Then write signing/keystore.properties (storeFile, storePassword, keyAlias, keyPassword),
# or set OVISPHERE_UPLOAD_STORE_FILE, OVISPHERE_UPLOAD_STORE_PASSWORD,
# OVISPHERE_UPLOAD_KEY_ALIAS, OVISPHERE_UPLOAD_KEY_PASSWORD.

# Android release build (JDK 17, Android SDK 37)
cd android && JAVA_HOME='C:\Users\ANKIT\tools\jdk-17.0.21.1+2' \
  ANDROID_HOME='C:\Users\ANKIT\AppData\Local\Android\Sdk' \
  ./gradlew assembleRelease bundleRelease --no-daemon

# Emulator
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb shell am start -n com.ovisphere.app/.MainActivity
adb logcat -d | grep -E "FATAL EXCEPTION|ANR in com.ovisphere"
adb shell monkey -p com.ovisphere.app -s 11 --throttle 300 --pct-syskeys 0 --pct-appswitch 0 500
```

Other evidence paths: `docs/screenshots/qa-dark-today.png`, `docs/screenshots/qa-easy-today.png`, updated screenshots in `docs/screenshots/`. Temp logs were kept under `%TEMP%/ovis-qa/` during the run and deleted at cleanup.
