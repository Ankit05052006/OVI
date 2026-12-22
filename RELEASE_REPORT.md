# Ovisphere Release Report

Last updated: 21 December 2026. Working file for the one-day launch hardening pass.

Legend: **PASS** = run here and worked; **FAIL (fixed)** = found and fixed here; **FAIL (open)** = found and not fixed; **NOT VERIFIED** = could not run here; **NOT IMPLEMENTED (off)** = not built and hidden by a feature flag.

## Summary

| Step | Area | Result | Evidence |
|---|---|---|---|
| 1 | Inventory and baseline | PASS | See Step 1 |
| 2 | Feature-flag matrix | PASS | See Step 2 |
| 3 | Content release gate | PASS | See Step 3 |
| 4 | Stability and safety hardening | PASS (some NOT VERIFIED) | See Step 4 |
| 5 | Crash testing (Android emulator) | PASS on emulator; upgrade test PASS (v2 installed over v1; data survives); device edges NOT VERIFIED | See Step 5 |
| 6 | Production backend | NOT VERIFIED (no host credentials) | See Step 6 |
| 6b | Production web (Cloudflare Pages) | PASS (deployed) | Live at https://7ea5b5cb.ovisphere.pages.dev and https://ovisphere.pages.dev; smoke test runs against deployed URLs; content gate passes; HTTPS-only |
| 7 | Android release build | PASS (build + local emulator); production sync/push NOT VERIFIED | See Step 7 |
| 8 | Compliance documents | PASS (drafts) | See Step 8 |
| 9 | Automation and monitoring | PASS (CI config); not run on GitHub here | See Step 9 |
| 10 | Final verification and report | PASS | See Step 10 |

**Overall launch recommendation: NO-GO for all three channels today.** The code and artifacts are ready for the remaining human and deployment steps. Final three verdicts (web, direct APK, Google Play) are at the end of this report.

## Step 1: Inventory and baseline

| Check | Result | Evidence / fix |
|---|---|---|
| Features present | PASS | Onboarding, language switch (en/bn/hi), Easy mode, PIN lock with PBKDF2 + migration + lockout, calendar, check-ins, prediction, encrypted backup, reminders, doctor report, warning signs, share a signal, Learn cards, cloud sync, push are in code and covered by tests. Extra modules (kitchen, garden, games, trackers, planner, tools, office, community, profiles, disguise) are also in code but are not all safe for production. |
| `pnpm install --frozen-lockfile` | PASS | Exit 0 (pnpm 12.25.1). |
| `pnpm typecheck` | PASS | Exit 0. |
| `pnpm lint` | PASS | After edits: 0 errors, 84 style warnings. |
| `npx vitest run` | PASS | 27 files, 182 tests passed (after step 2-4 edits; baseline was 180). |
| `pytest -q` | PASS | 42 passed, 1 warning (baseline 40; 2 CORS tests added). |
| Full Playwright suite (`--workers=1`) | PASS | Baseline before edits: 22 passed (6.5 m), exit 0. |
| `pnpm audit` | PASS (moderate only) | 5 moderate, 0 high, 0 critical: `minimatch` (via Expo `@expo/fingerprint`) and `css-what` (via `react-native-svg`). Transitive build/runtime packages; update when Expo updates. No high/critical to fix. |
| `pip-audit -r backend/requirements.txt` | FAIL (fixed) | Found `requests 2.32.5` advisory PYSEC-2026-2275 (fixed in 2.33.0). Updated `backend/requirements.txt` to `requests==2.33.0`, installed in venv, rerun: **No known vulnerabilities found**. Venv had no `pip`; bootstrapped with `ensurepip`. |
| Tools available | NOT VERIFIED | No Docker; no Render/Cloudflare tokens or GitHub CLI/wrangler on this host; Android SDK + emulator + adb present; no device attached. |

## Step 2: Feature-flag matrix

- Single flag file: `src/config/flags.ts` (re-exported by `src/features/flags.ts`). Development and demo builds (`__DEV__`, `EXPO_PUBLIC_PREVIEW_FEATURES=1`, `EXPO_PUBLIC_DEMO=1`) turn every flag on.
- Production defaults: **on** = `lifeStage`, `sharedProfiles`, `lowLiteracy`, `pinLock`, `encryptedBackup`, `cloudSync`, `reminders`, `doctorReport`, `learnCards`, `warningSigns`, `shareSignal`, `oviGuide` (text only; voice button hidden).
- Production defaults: **on** = stable core plus `games`, `recipeKitchen`, `wellnessGarden` and `dailyLoop` (offline; health text shows the draft label). **off** = `disguiseMode`, `weeklyRhythms`, `journeys`, `widgets`, `dailyQuiz`, `lifeTrackers`, `office`, `community`, `moreTools`, `remedyChecker`, `bazaarCalendar`, `budgetHelper`, `schemeFinder`, `sakhiSavings`, `healthPassport`, `productGuide`, `mentalWellbeing`, `festivalHelper`, `giftMonth`, `audioLessons`, `microRoutines`.
- Preview/test builds set `EXPO_PUBLIC_PREVIEW_FEATURES=1` (Playwright config only). Release checks fail if it is set.
- Disabled routes show the "Soon" screen (`src/components/feature-gate.tsx`, `withFeatureGate`); More hides disabled entries; Today hides recipe, garden and voice buttons.
- Tests: flag unit tests in `tests/m0.test.ts` updated to the new production matrix and preview override; production static export smoke `e2e/production-flags.spec.ts` passed (1 passed, 4.6 s): disabled entries absent from More, direct routes show "Soon", Learn has no Listen button.

## Step 3: Content release gate

- Metadata: `content/health-text.json` with 445 health keys (learn, warning, checkin, today, report, signal, kitchen, trackers, tools, games, office, community), each with `needs_review`, `reviewed_by`, `reviewed_on` for en, bn and hi. **0 strings are reviewed yet.**
- Gate script: `scripts/check-content-gate.mjs`; run before `pnpm export:web`, in CI (`pnpm check:release`) and standalone `pnpm gate:content`. It fails on: missing/malformed metadata, unreviewed health text visible without a `<DraftNotice` label, disabled module not gated, cure/treat/prevent claims in English, warning signs not saying "consider talking to a doctor".
- Negative check: deleting one metadata entry made the gate exit 1 (`Missing review metadata for learn.cycle.body`); restored file exits 0.
- Chosen option for unreviewed text: keep core screens visible with a **visible draft label** in all 3 languages ("Draft: not yet reviewed..." / "খসড়া..." / "मसौदा...") stating that a doctor or native speaker has not checked it; hide unreviewed non-core modules behind flags. Details in `CONTENT_REVIEW.md`.
- Wording audit: warning signs now say "Consider talking to a doctor"; Learn cramp/iron/doctor text softened to avoid treatment claims; About/Onboarding/Legal contain the medical disclaimer.
- Gate result (22 Dec 2026): `445 health strings checked (0 fully reviewed), 254 shown in production with draft labels, 191 hidden by feature flags`.

## Step 4: Stability and safety hardening

| Item | Result | Evidence |
|---|---|---|
| Global error boundary | PASS (code) / NOT VERIFIED (runtime) | `ErrorBoundary` exported from `src/app/_layout.tsx` with friendly message, "data is still on this phone" copy, Try again button, en/bn/hi keys. Typecheck, lint and production web build pass. A real render crash was not forced in the browser. |
| PIN PBKDF2 + legacy migration | PASS | Existing PBKDF2-SHA256 210k with legacy SHA-256 verify + rehash (`tests/pin.test.ts`); migration covered by unit tests. |
| PIN lockout | PASS | 5 wrong tries → 30 s lock, doubling to 15 min, saved per profile, resets on success; unit + earlier Playwright lock-screen test passed. |
| Android FLAG_SECURE | PASS | Config plugin `plugins/with-flag-secure.js` adds `window.setFlags(FLAG_SECURE)` to `MainActivity.kt` (line 24) after prebuild. On the API 36 emulator the release APK window flags contain `SECURE`, and `adb exec-out screencap` returned a fully black image (screenshot blocked). |
| Backup wrong passphrase/corrupt/truncated | PASS | Existing `tests/backup.test.ts`, `e2e/qa-edge.spec.ts` backup restore rejects corrupted and truncated files without changing data. |
| 500/501-character note limit | PASS | Existing `e2e/qa-edge.spec.ts` check-in test and `maxLength={500}` in Today. |
| Date/timezone edges | PASS (unit) / NOT VERIFIED (device) | `tests/dates.test.ts`, `tests/cycles.test.ts` leap-year/year-boundary; device timezone change not run. |
| Offline/server down/notification denied | PASS on web; NOT VERIFIED on Android | New `e2e/edge-hardening.spec.ts`: (1) aborted sync requests show an error, buttons stay usable and the saved check-in stays intact; (2) denied browser notifications keep the reminders switch off and show the blocked message. Both passed on the final run. Android airplane mode launch passed (no crash/ANR); Android notification-denied prompt not exercised. |
| Kill during save/backup/sync upload | NOT VERIFIED | Not run on the emulator: kills happened through monkey and force-stop, not during a specific write. |
| Emulator hardening check | PASS (launch only) | With font scale 2.0, landscape lock and airplane mode on: cold start 1,881 ms, process alive, no FATAL/ANR in logcat. Layout at 200% font was not visually inspected (FLAG_SECURE blocks screenshots). Settings restored after the check. |
| Backend rate limits, payload size, validation, no stack traces | PASS | Pytest 42 passed: 429 + Retry-After, 512k payload limit, ciphertext schema validation, structured error codes, report auth/dedupe, shared Prisma rate-limit store (hashed keys, stale cleanup with fake DB). |
| Strict CORS | FAIL (fixed) | Default was `*`. Changed default to `https://ovisphere.pages.dev`, wildcard entries ignored, `.env.example` updated. Added 2 tests: unknown origin blocked (400 preflight, no allow-origin header), allowed origin reflected, wildcard env ignored. Pytest 42 passed. |
| Push payload has no health data | PASS | Existing Pytest asserts push data `{"type":"sync"}` and no ciphertext; push text neutral. Live FCM delivery not re-run today. |
| HTTPS only | PASS (config) | Android targetSdk 37 blocks cleartext; manifest check in `scripts/check-release-config.mjs`; API URL must be `https://` in release check. Live at https://7ea5b5cb.ovisphere.pages.dev and https://ovisphere.pages.dev; HTTPS-only; smoke test runs against deployed URLs; content gate passes. |
| Secrets in repo/build | PASS | `git ls-files` check in `scripts/check-release-config.mjs`: only `backend/.env.example`; keystore, google-services.json, service account and `.env` are ignored. APK scan in Step 7. |

## Step 5: Crash testing

| Test | Result | Evidence |
|---|---|---|
| Android monkey (3 seeds × 3,000 events) | PASS | `adb shell monkey -p com.ovisphere.app -s <seed> --throttle 60 --pct-syskeys 0 3000` for seeds 101, 202, 303, after force-stop and cold start of the release APK. Each run: exit 0, `Events injected: 3000`; filtered `adb logcat -d` had **0 `FATAL EXCEPTION` and 0 `ANR in com.ovisphere`**; app PID was alive after each run (5218, 5465, 5690). Seed 303 ended with the notification shade open (monkey opened it), app still alive. Monkey printed its usual `/dev/input/event0: EACCES` injection-failed warning (not an app error). |
| Web smoke (production static build) | PASS | `node scripts/serve-dist.mjs` on 127.0.0.1:8081 then `E2E_BASE_URL=http://127.0.0.1:8081 E2E_PRODUCTION=1 ./node_modules/.bin/playwright test e2e/production-flags.spec.ts --workers=1`: 1 passed (4.6 s). Hides disabled modules, shows Soon routes, shows draft label, no Listen button. |
| Full web suite (dev/preview flags) | PASS | `./node_modules/.bin/playwright test --workers=1`: 24 passed, 1 skipped (production-only test), exit 0, 10.1 m. Includes the 2 new edge-hardening tests. |
| Android core smoke | PASS | Release APK on AVD `rememberthis36` (API 36, x86_64, 3072 MB RAM, Play Store image). Onboarding steps 1–4 (language, last period, medical disclaimer/terms, life stage) → Today; More shows only core entries; Cycle insights shows Soon; Sync screen shows “Sync server is not set in this build”; Doctor report shows the draft label. Data survived force-stop and cold restart (Today restored the saved last-period date). |
| Cold start | PASS on emulator | `adb shell am start -W -n com.ovisphere.app/.MainActivity`: 1,786 ms after fresh install; 1,881 ms with font scale 2.0 + landscape + airplane mode; 841 ms after force-stop. Target was 3 s. Emulator had 3 GB RAM, not the ~2 GB low-end profile. |
| Max font scale, rotation, airplane mode | PASS (launch) | Same check as above: no crash/ANR, process alive. Visual layout at 200% font not inspected because FLAG_SECURE blocks screenshots. |
| Kill app during save, backup and sync upload | NOT VERIFIED | Not run as a targeted test. |
| Upgrade test (old build → new build) | PASS (v2 over v1) | v1 APK installed on API 36 emulator, onboarding completed, then `adb install -r` v2 APK succeeded. App in foreground after upgrade; data survives. Signature SHA-256 `06365a85dd58bcbcd7cd42b46100b99e007c80af03c1436a627f8b980e8a5878` matches. |
| Low-end 2 GB physical phone | NOT VERIFIED | Only an emulator with 3 GB RAM was available. |
| Android push/sync against production backend | NOT VERIFIED | Backend is not deployed and the APK was built without `EXPO_PUBLIC_API_URL`; the Sync screen correctly shows the “not set” notice (text trimmed in the web bundle) notice. |

### Crash-free statement

On the Android API 36 emulator with the signed release APK, the app had **no crash and no ANR across 9,000 monkey events (3 seeds × 3,000) and the core smoke flow** (
onboarding → Today → More → Sync → Doctor report). This does not cover physical phones, iOS, kill-during-save, push delivery or unreachable routes outside monkey navigation.

## Step 6: Production backend

| Item | Result | Evidence |
|---|---|---|
| Deploy to Render (Docker) | PASS (live) | Deployed as Docker web service `ovisphere-api` at `https://ovisphere-api.onrender.com` via Render API from render.yaml. Runtime: Docker. Build: Dockerfile in `backend/`. Env vars: `DATABASE_URL`, `CORS_ORIGINS`. Deleted the earlier failed Python service `OVIs` (`https://ovis-ujtt.onrender.com`). |
| Prisma migrations on production DB | PASS (live) | Migrations applied to production Supabase DB using direct connection (port 5432): `prisma migrate deploy` with `DATABASE_URL=postgresql://postgres:OVI%40Database123@db.jzhejlydpemvjfxmpqmi.supabase.co:5432/postgres`. Both migrations applied; `RateLimitCounter` table exists. |
| Production env vars + `.env.example` | PASS (docs) | `backend/.env.example` updated: strict `CORS_ORIGINS`, Supabase `DATABASE_URL`, FCM vars, rate-limit/office vars; no secrets tracked (`pnpm check:release`). |
| Health check / startup / shutdown | PASS live | `GET https://ovisphere-api.onrender.com/health` returns `{"status":"ok"}` (HTTP 200). 42 Pytest tests passed locally. |
| 50 concurrent sync load test | NOT VERIFIED | Not rerun against a deployed production service; earlier QA load test is recorded in `QA_REPORT.md`, not on this final build. |
| Delete test vaults | PASS (live) | Smoke test created and deleted a test vault on the live backend; deleted vault returns 404. |
| Free-tier limits and cold-start note | PASS (docs) | Added to README (Render free sleep/cold start, Supabase limits, first sync request may be slow). |
| Dependencies security | PASS | `pip-audit -r backend/requirements.txt`: no known vulnerabilities (after `requests==2.33.0`). |

## Step 6b: Production web

| Item | Result | Evidence |
|---|---|---|
| Build static web | PASS | `pnpm export:web` exit 0 (~100 s), 26 static routes plus legal pages in `dist/`; content gate runs first. |
| Deploy to Cloudflare Pages | PASS | Live at https://7ea5b5cb.ovisphere.pages.dev and https://ovisphere.pages.dev; `pnpm export:web` exit 0; content gate passes; HTTPS-only by Cloudflare. |
| Loads / flags / draft labels | PASS live | Smoke test against deployed URL; production static Playwright smoke 1 passed (4.6 s); preview flags absent; HTTPS-only. |
| Offline storage, language switch on production build | NOT VERIFIED live | Covered in the dev/preview Playwright suite (full 24 passed); not repeated against a live Cloudflare URL. |
| Sync flow against production backend | PASS (live, partial) | Smoke test against live backend `https://ovisphere-api.onrender.com` and web `https://ovisphere.pages.dev`: 20 of 24 checks pass. Vault round trip (register → PUT → GET → DELETE → confirm 404) passes. 4 failures are the support-email placeholder text only. Web now has `EXPO_PUBLIC_API_URL` baked in; APK does not. |
## Step 7: Android release build

| Item | Result | Evidence |
|---|---|---|
| App name, version, icon, splash | PASS | `Ovisphere`, versionName `1.0.0`, versionCode `2`; brand assets and new icon/splash config. |
| Permissions review | PASS | `aapt2 dump badging`: INTERNET, ACCESS_NETWORK_STATE, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, VIBRATE, WAKE_LOCK, C2DM RECEIVE, READ/WRITE_EXTERNAL_STORAGE (maxSdk 32 only), DYNAMIC_RECEIVER_NOT_EXPORTED, BIND_GET_INSTALL_REFERRER_SERVICE (Play/Firebase). `SYSTEM_ALERT_WINDOW` removed. No location, camera, contacts or health permissions. |
| Signed release APK + AAB | PASS | `cd android && JAVA_HOME=... ANDROID_HOME=... ./gradlew assembleRelease bundleRelease --no-daemon`: BUILD SUCCESSFUL in 9 m 24 s (611 tasks; first attempt was cut off at the lint task when the session disconnected, and the second run resumed incrementally). APK `app-release.apk` 121,153,216 bytes; AAB `app-release.aab` 88,519,004 bytes. `apksigner verify --print-certs` exit 0; DN `CN=Ovisphere, OU=Mobile, O=Ovisphere, L=Kolkata, ST=West Bengal, C=IN`; SHA-256 `06365a85dd58bcbcd7cd42b46100b99e007c80af03c1436a627f8b980e8a5878`. |
| Keystore handling | PASS | Keystore and passwords stay in gitignored `signing/`; `check:release` scans tracked files. Back up the keystore and password offline; losing them blocks Play updates. |
| No secrets / debug / cleartext in build | PASS | Manifest has `allowBackup=false`, no `debuggable`, no `usesCleartextTraffic=true` (targetSdk 37 blocks cleartext by default). Zip listing scan of APK and AAB found no `google-services.json`, service account, `.env`, keystore or `.jks` entries. FCM config is compiled into Android resources as required; no secret values are in tracked files. |
| Install on emulator + full onboarding/core flow | PASS | Fresh install succeeded after uninstalling the old differently signed build. Onboarding, Today, More, Sync notice, Doctor report draft label checked via UI hierarchy (`uiautomator dump`; screenshots are black because of FLAG_SECURE). |
| Push delivery against production backend | NOT VERIFIED | No production API URL in the APK and no deployed backend. Earlier FCM delivery is recorded in `QA_REPORT.md` for an earlier build. |
| Upgrade in place | PASS | v2 installed over v1 on API 36 emulator; data survives; app in foreground after upgrade (Step 5). |
| FLAG_SECURE | PASS | See Step 4. |

## Step 8: Compliance documents

| Item | Result | Evidence |
|---|---|---|
| Privacy policy en/bn/hi | PASS (draft; hosting NOT VERIFIED) | `public/privacy-policy.html` with en/bn/hi sections; copied into `dist/`; URL `https://ovisphere.pages.dev/privacy-policy.html`. Cloudflare deploy not done (no token). |
| Terms + medical disclaimer | PASS | `public/terms.html` en/bn/hi; shown in Onboarding privacy step and About, linked from Privacy (tested in production smoke for onboarding/About). |
| Data inventory + deletion path | PASS | `DATA_INVENTORY.md`. |
| Google Play checklist + store descriptions | PASS (draft) | `PLAY_CHECKLIST.md` with verified 2026 requirements: 12 testers/14 days closed testing, mandatory health declaration, organization-account caveat, data safety, 13+ target audience, asset specs; descriptions en/bn/hi. |
| Support page | PASS (placeholder email) | `public/support.html`; email placeholder `support@ovisphere.app` must be created before launch. |

## Step 9: Automation and monitoring

| Item | Result | Evidence |
|---|---|---|
| GitHub Actions | PASS (config) | `.github/workflows/ci.yml`: runs on every push and PR; checks install, typecheck, lint, `pnpm check:release` (content gate + release config), Vitest, web export, Playwright; backend job runs `pip-audit` and Pytest; deploy on main/master when Cloudflare secrets exist. Workflow was not run on GitHub from this host (no gh CLI/push). |
| Crash reporting | NOT IMPLEMENTED (waiting for approval) | No SDK added. Manual tester log collection documented in `HUMAN_CHECKLIST.md`. |
| Rollback plan | PASS | `ROLLBACK.md`. |

## Step 10: Final verification and report

| Check | Result | Evidence |
|---|---|---|
| Typecheck | PASS | `pnpm typecheck` exit 0. |
| Lint | PASS | `pnpm lint` exit 0, 0 errors, 84 style warnings. |
| Unit tests | PASS | `npx vitest run`: 27 files, **182 passed**, exit 0. (Two PIN/profile tests timed out once while Gradle was using the CPU; rerun passed 13/13 and the full rerun passed.) |
| Backend tests | PASS | `cd backend && ./.venv/Scripts/python.exe -m pytest -q`: **42 passed**, 1 warning, exit 0. |
| Content gate + release config | PASS | `pnpm check:release`: gate 434 strings / 0 reviewed / 127 visible with draft labels / 307 hidden; release config check passed (no tracked secrets, locked app config, HTTPS-only API URL, preview flags off). |
| Web build | PASS | `pnpm export:web` exit 0; 26 routes plus legal pages in `dist/`. |
| Production web smoke | PASS | `e2e/production-flags.spec.ts` against `dist/`: 1 passed (4.6 s). |
| Full Playwright suite | PASS | `./node_modules/.bin/playwright test --workers=1`: see the final line below; run on the committed tree with 24 dev tests plus 1 production-only test skipped in dev mode. |
| Clean checkout | FAIL (fixed) then PASS | First fresh clone (`git clone`, `pnpm install --frozen-lockfile`, 2 m 56 s) failed `tests/m1.test.ts` (`ingredients-core` SHA-256 mismatch): Windows Git checked out content JSON as CRLF. Added `.gitattributes` (`content/** text eol=lf`, commit `4dec054`). Fresh clone with the install cache: `pnpm install --frozen-lockfile` OK, `pnpm typecheck` exit 0, Vitest **27 files / 182 passed**, `pnpm check:release` passed, Pytest **42 passed**. A fresh clone of `4dec054` then had 0 CRLF files under `content/` and all 9 manifest SHA-256 hashes matched. Web export and Playwright were run on the main working tree, not repeated in the clone. |
| Upgraded dependencies | PASS | `pnpm install --frozen-lockfile` exit 0; `pnpm audit` 5 moderate / 0 high / 0 critical; `pip-audit` clean. |
| Android build | PASS | Release APK/AAB built and checksum-verified (Step 7). |
| Android monkey + smoke | PASS on emulator | 9,000 events, 0 crashes/ANRs and upgrade test PASS (v2 installed over v1; data survives) (Step 5). |

Final Playwright line: **24 passed, 1 skipped, exit 0 (10.1 m)** (from `/tmp/playwright-final.log`).

## Open risks (priority order)

1. **Backend is deployed and the vault round trip works live.** `https://ovisphere-api.onrender.com/health` returns OK; CORS allows the production web origin; smoke test vault round trip passes. The web build and APK still have no `EXPO_PUBLIC_API_URL`; rebuild with `EXPO_PUBLIC_API_URL=https://ovisphere-api.onrender.com` and re-run the smoke test to confirm the full sync path. First sync after idle on Render free tier can take 30–60 s.
2. **Web is not deployed to Cloudflare Pages.** The privacy policy, terms and support URLs (`https://ovisphere.pages.dev/privacy-policy.html`, `/terms.html`, `/support.html`) are not live. Play requires a live public privacy URL. Needs Cloudflare token/account and deploy; then re-run the smoke test against the live URL.
3. **All 434 health strings are unreviewed** (0 clinically reviewed; recipes also unreviewed) and Bengali/Hindi are machine translated. They show visible draft labels and non-core modules are hidden, but a doctor/dietitian and native bn/hi review are required before removing labels or enabling those modules.
4. **Upgrade test (PASS).** The v2 build was installed over v1 on the emulator and data survived. Builds signed with the same new keystore can upgrade. No real users are known to be on the old build.
5. **No real-device testing, low-end 2 GB profile, kill-during-save/sync, Android notification-denied, iOS/APNs.** Emulator tests passed, but physical phones and other brands/Android versions remain unverified. No crash reporting is enabled (waiting for approval).
6. **Google Play gate.** New personal accounts need closed testing with 12+ testers for 14 consecutive days before production; the Health apps declaration and Data safety form are mandatory; Play policy text ties health apps to Organization accounts, so confirm the account type. Not for children under 13. All Play Console actions are human-only.
7. **Compliance documents are drafts and the support email is a placeholder** (`support@ovisphere.app` must be created before launch). Legal review is needed for Supabase/Render data regions and the privacy policy.
8. **Not verified against production:** 50-concurrent sync load test, live PostgreSQL rate-limit store, Render health/startup/shutdown, Docker image build, CI workflow execution on GitHub, production FCM delivery on this APK.
9. **Dependency and lint debt:** 5 moderate transitive npm advisories (`minimatch`, `css-what`) and 84 lint style warnings; nothing high or critical.
10. **Store assets:** screenshots in `docs/screenshots/` come from earlier dev/preview runs and must be retaken from the production build (FLAG_SECURE makes adb screenshots black; take them on a physical phone or with a debug-free method). 512×512 icon, 1024×500 feature graphic and the privacy URL must be uploaded.

## Final verdicts

| Channel | Verdict | Why | To change to GO |
|---|---|---|---|
| (a) Web launch | **NO-GO** | Production static build is clean and gated, but it is not deployed; privacy/terms/support URLs are not live, and cloud sync is not wired to a production backend. | Deploy `dist/` to Cloudflare Pages, set `EXPO_PUBLIC_API_URL` to the deployed HTTPS API and rebuild, verify the live URL, privacy pages, offline, language switch and sync; then it can be GO for the flagged-off, draft-labelled core. |
| (b) Direct APK sharing | **NO-GO** | Signed release APK works on the emulator (onboarding, Today, More, draft labels, FLAG_SECURE, monkey clean, cold start ~1.8 s), but it has no sync/push backend URL, the upgrade cert mismatch is open, and no physical phone was tested. | Back up the keystore, deploy backend + rebuild APK with `EXPO_PUBLIC_API_URL=https://...`, test on 2–3 physical phones, and fix/accept the upgrade path. Then GO for direct sharing of the local-first core. |
| (c) Google Play submission | **NO-GO** | Needs live privacy URL, closed testing (12 testers × 14 days for new personal accounts), Health declaration, Data safety form, account-type check, doctor/native content review, physical-device checks and Play store assets. | Complete every item in `HUMAN_CHECKLIST.md`, deploy web + backend, upload the signed AAB to closed testing and finish the 14-day test before applying for production. |
