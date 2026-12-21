# Ovisphere Release Report

Last updated: 21 December 2026. Working file for the one-day launch hardening pass.

Legend: **PASS** = run here and worked; **FAIL (fixed)** = found and fixed here; **FAIL (open)** = found and not fixed; **NOT VERIFIED** = could not run here; **NOT IMPLEMENTED (off)** = not built and hidden by a feature flag.

## Summary

| Step | Area | Result | Evidence |
|---|---|---|---|
| 1 | Inventory and baseline | PASS | See Step 1 |
| 2 | Feature-flag matrix | PASS | See Step 2 |
| 3 | Content release gate | PASS | See Step 3 |
| 4 | Stability and safety hardening | IN PROGRESS | See Step 4 |
| 5 | Crash testing (Android emulator) | PENDING | See Step 5 |
| 6 | Production backend | PENDING | See Step 6 |
| 6b | Production web (Cloudflare Pages) | PENDING | See Step 6b |
| 7 | Android release build | PENDING | See Step 7 |
| 8 | Compliance documents | PASS (drafts) | See Step 8 |
| 9 | Automation and monitoring | PASS | See Step 9 |
| 10 | Final verification and report | PENDING | See Step 10 |

**Overall launch recommendation: NO-GO until the other steps finish and the external checks are done.** Final three verdicts (web, direct APK, Google Play) are at the end of this report.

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

- Single flag file: `src/features/flags.ts`.
- Production defaults: **on** = `lifeStage`, `sharedProfiles`, `lowLiteracy`, `pinLock`, `encryptedBackup`, `cloudSync`, `reminders`, `doctorReport`, `learnCards`, `warningSigns`, `shareSignal`, `oviGuide` (text only; voice button hidden).
- Production defaults: **off** = `disguiseMode`, `recipeKitchen`, `wellnessGarden`, `dailyLoop`, `weeklyRhythms`, `journeys`, `widgets`, `games`, `dailyQuiz`, `lifeTrackers`, `office`, `community`, `moreTools`, `remedyChecker`, `bazaarCalendar`, `budgetHelper`, `schemeFinder`, `sakhiSavings`, `healthPassport`, `productGuide`, `mentalWellbeing`, `festivalHelper`, `giftMonth`, `audioLessons`, `microRoutines`.
- Preview/test builds set `EXPO_PUBLIC_PREVIEW_FEATURES=1` (Playwright config only). Release checks fail if it is set.
- Disabled routes show the "Soon" screen (`src/components/feature-gate.tsx`, `withFeatureGate`); More hides disabled entries; Today hides recipe, garden and voice buttons.
- Tests: flag unit tests in `tests/m0.test.ts` updated to the new production matrix and preview override; production static export smoke `e2e/production-flags.spec.ts` passed (1 passed, 4.6 s): disabled entries absent from More, direct routes show "Soon", Learn has no Listen button.

## Step 3: Content release gate

- Metadata: `content/health-text.json` with 434 health keys (learn, warning, checkin, today, report, signal, kitchen, trackers, tools, games, office, community), each with `needs_review`, `reviewed_by`, `reviewed_on` for en, bn and hi. **0 strings are reviewed yet.**
- Gate script: `scripts/check-content-gate.mjs`; run before `pnpm export:web`, in CI (`pnpm check:release`) and standalone `pnpm gate:content`. It fails on: missing/malformed metadata, unreviewed health text visible without a `<DraftNotice` label, disabled module not gated, cure/treat/prevent claims in English, warning signs not saying "consider talking to a doctor".
- Negative check: deleting one metadata entry made the gate exit 1 (`Missing review metadata for learn.cycle.body`); restored file exits 0.
- Chosen option for unreviewed text: keep core screens visible with a **visible draft label** in all 3 languages ("Draft: not yet reviewed..." / "খসড়া..." / "मसौदा...") stating that a doctor or native speaker has not checked it; hide unreviewed non-core modules behind flags. Details in `CONTENT_REVIEW.md`.
- Wording audit: warning signs now say "Consider talking to a doctor"; Learn cramp/iron/doctor text softened to avoid treatment claims; About/Onboarding/Legal contain the medical disclaimer.
- Gate result: `434 health strings checked (0 fully reviewed), 127 shown in production with draft labels, 307 hidden by feature flags`.

## Step 4: Stability and safety hardening

| Item | Result | Evidence |
|---|---|---|
| Global error boundary | PASS (code) / NOT VERIFIED (runtime) | `ErrorBoundary` exported from `src/app/_layout.tsx` with friendly message, "data is still on this phone" copy, Try again button, en/bn/hi keys. Typecheck, lint and production web build pass. A real render crash was not forced in the browser. |
| PIN PBKDF2 + legacy migration | PASS | Existing PBKDF2-SHA256 210k with legacy SHA-256 verify + rehash (`tests/pin.test.ts`); migration covered by unit tests. |
| PIN lockout | PASS | 5 wrong tries → 30 s lock, doubling to 15 min, saved per profile, resets on success; unit + earlier Playwright lock-screen test passed. |
| Android FLAG_SECURE | PASS (config) / NOT VERIFIED (device) | Config plugin `plugins/with-flag-secure.js` adds `window.setFlags(FLAG_SECURE)` to MainActivity; registered in `app.json`; prebuild/APK check in Step 7. Screenshot blocking not checked on a device/emulator yet. |
| Backup wrong passphrase/corrupt/truncated | PASS | Existing `tests/backup.test.ts`, `e2e/qa-edge.spec.ts` backup restore rejects corrupted and truncated files without changing data. |
| 500/501-character note limit | PASS | Existing `e2e/qa-edge.spec.ts` check-in test and `maxLength={500}` in Today. |
| Date/timezone edges | PASS (unit) / NOT VERIFIED (device) | `tests/dates.test.ts`, `tests/cycles.test.ts` leap-year/year-boundary; device timezone change not run. |
| Offline/server down/notification denied | NOT VERIFIED | Web sync stub tests cover wrong code/conflict/delete; no dedicated server-down or notification-denied browser test yet; Android airplane-mode/permission-denied not run. |
| Backend rate limits, payload size, validation, no stack traces | PASS | Pytest 42 passed: 429 + Retry-After, 512k payload limit, ciphertext schema validation, structured error codes, report auth/dedupe, shared Prisma rate-limit store (hashed keys, stale cleanup with fake DB). |
| Strict CORS | FAIL (fixed) | Default was `*`. Changed default to `https://ovisphere.pages.dev`, wildcard entries ignored, `.env.example` updated. Added 2 tests: unknown origin blocked (400 preflight, no allow-origin header), allowed origin reflected, wildcard env ignored. Pytest 42 passed. |
| Push payload has no health data | PASS | Existing Pytest asserts push data `{"type":"sync"}` and no ciphertext; push text neutral. Live FCM delivery not re-run today. |
| HTTPS only | PASS (config) | Android targetSdk 37 blocks cleartext; manifest check in `scripts/check-release-config.mjs`; API URL must be `https://` in release check. Production web served over HTTPS by Cloudflare (deploy pending). |
| Secrets in repo/build | PASS | `git ls-files` check in `scripts/check-release-config.mjs`: only `backend/.env.example`; keystore, google-services.json, service account and `.env` are ignored. APK scan in Step 7. |

## Step 5: Crash testing

PENDING.

## Step 6: Production backend

PENDING.

## Step 6b: Production web

PENDING.

## Step 7: Android release build

PENDING.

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

PENDING.

## Open risks (priority order)

PENDING final list.

## Final verdicts

PENDING.
