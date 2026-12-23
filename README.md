# Ovisphere

Your cycle. Your space.

> Release status: see `RELEASE_REPORT.md` (checks, open risks and launch verdicts), `CONTENT_REVIEW.md` (health text review status), `HUMAN_CHECKLIST.md`, `DATA_INVENTORY.md`, `PLAY_CHECKLIST.md` and `ROLLBACK.md`. Feature flags live in `src/config/flags.ts`. Development and demo builds turn every module on. Release builds enable the stable core plus the M1 loop, Wellness Garden, Ovi, Recipe Kitchen and Games, and hide unreviewed extras with a "Soon" screen. Health text shows a visible draft label until reviewed.

A free, private period and wellbeing app for Android, iOS and web. Built from scratch with the stack in `docs/STACK.md`.

## Stack (from the project reference image)

- **App:** React Native + Expo SDK 59, React 19.3, Expo Router, TypeScript
- **Website:** the same React + TypeScript code on web (static export)
- **Languages:** i18next (English, Bengali, Hindi)
- **Offline storage:** IndexedDB on web, SQLite (expo-sqlite) on iOS and Android
- **Testing:** Vitest (logic), Playwright (web flows), Pytest (FastAPI)
- **Backend:** FastAPI, PostgreSQL via Supabase, Prisma ORM, on Render + Docker
- **Planned AI:** PyTorch + Scikit-learn + XGBoost, SHAP, LlamaIndex + ChromaDB, PaddleOCR
- **Notifications:** local reminders on the phone, plus Firebase Cloud Messaging push from the backend (Android)
- **Healthcare interoperability:** FHIR + HAPI FHIR (later)
- **Deployment:** Cloudflare Pages (GitHub Actions workflow in `.github/workflows/ci.yml`), Docker, GitHub Actions

See `docs/STACK.md` for the full map and phase plan.

## Run it

```bash
pnpm install
pnpm web          # http://localhost:8081
pnpm android      # Expo Go or emulator
pnpm ios          # Expo Go on iPhone, or macOS simulator
```

## Checks

```bash
pnpm typecheck
pnpm lint                               # ESLint (0 errors, style warnings only)
pnpm gate:content                       # fails if unreviewed health text is shown without a draft label
pnpm check:release                      # content gate + release config and secret scan
pnpm test                               # Vitest logic tests
pnpm export:web                         # runs the content gate, then builds the static site in dist/
pnpm preview:web                        # serves dist/ on http://127.0.0.1:8081
pnpm exec playwright test               # starts the web dev server on 127.0.0.1:8081 by itself

# Production build smoke test (static export, preview flags off):
pnpm preview:web &
E2E_PRODUCTION=1 ./node_modules/.bin/playwright test e2e/production-flags.spec.ts --workers=1

# Backend tests (Python 3.11, in backend/)
cd backend
.venv/Scripts/python.exe -m pytest -q   # Windows; use .venv/bin/python on macOS and Linux
```

## Automatic checks and deploy

`.github/workflows/ci.yml` runs on every pull request and on every push to any branch (including `main` and `master`):

1. `pnpm typecheck`, `pnpm lint`, `pnpm check:release` (content gate + release config/secret scan), `pnpm test`, `pnpm export:web` and `pnpm exec playwright test` in headless Chromium
2. Backend job: `pip-audit`, then `pytest` for the FastAPI backend in `backend/`
3. On a push to `main` or `master` only, when the Cloudflare secrets exist: upload `dist/` to Cloudflare Pages with project name `ovisphere`

To turn on the deploy:

1. Create a free Cloudflare account and a Pages project named `ovisphere` (Direct Upload). One way: `pnpm dlx wrangler pages project create ovisphere --production-branch=main`. `pnpm dlx wrangler login` first to open the browser login. You can also create it in the Cloudflare dashboard under Workers & Pages.
2. Add two GitHub repository secrets: `CLOUDFLARE_API_TOKEN` (a token with the Cloudflare Pages: Edit permission) and `CLOUDFLARE_ACCOUNT_ID` (shown in the Cloudflare dashboard URL and overview).
3. Push to `main` or `master`. The site is served at `https://ovisphere.pages.dev`.

If the two secrets are missing, the checks still pass and the deploy step is skipped with a notice.

`public/_headers` adds security headers (no framing, no referrer, no camera, microphone or location) and long caching for build files. Expo copies it into `dist/`.

## Phase 1 (done)

- Design tokens, light and dark colours, Inter and Noto fonts
- Three-tab shell: Today, Calendar, More (bottom bar on phones, side rail on wide screens)
- Onboarding: language, last period, privacy choice, optional 4-digit PIN
- Live language switch in onboarding and in More (English, Bengali, Hindi)
- Easy mode: larger text and larger tap targets
- PIN lock overlay, wrong-PIN message, attempt lockout after repeated wrong PINs, lock now, auto lock on reload
- Privacy and About pages
- Settings saved offline in IndexedDB (web) or SQLite (iOS, Android)
- 15 Vitest tests and 1 Playwright flow with screenshots in `docs/screenshots/`

## Phase 2 (done)

- Cycle and check-in storage: IndexedDB stores `cycles` and `entries` on web; SQLite tables `cycles` and `entries` on iOS and Android (`src/lib/cycle-store.ts`, `src/lib/cycle-store.native.ts`)
- Calendar: tap a day, log "Period started" or "Period ended", see period marks, remove a period with a two-tap confirm, and see your period history
- Today check-in: flow, cramps, mood, energy, sleep and a note (up to 500 characters), saved per day
- Next-period prediction: a date range from the median of your last up to 6 cycles. It shows "Still learning your cycle" until you log 2 periods, and widens the range when cycles vary a lot
- Encrypted backup and restore (More → Backup and restore): AES-256-GCM with a key from PBKDF2-SHA256 (100,000 rounds), random salt and IV. Wrong passphrase and bad files are rejected. Restore replaces all data in one transaction
- 44 Vitest tests and 2 Playwright flows with screenshots in `docs/screenshots/`

## Phase 3 (done)

- **Local reminders** (More → Reminders): a daily check-in reminder at a chosen time, and a period heads-up 2 days before the predicted start. On iOS and Android they use expo-notifications and work when the app is closed. On the web they use browser notifications and show only while the app is open in the browser
- **Doctor report** (More → Doctor report): a plain-text summary of periods, cycle length and check-ins. Share or save it as a text file
- **Warning signs** (More → Warning signs): a list of signs that need a doctor, emergency signs, and gentle flags from your own logs (a period longer than 7 days, or 3 heavy-flow days in the last 30 days). It never diagnoses
- **Share a signal** (More → Share a signal): send a trusted person one sentence built from your latest check-in numbers only. No dates, symptoms or notes. Each signal lasts 3 days and can be revoked. Signals are stored on this device and copied or shared by hand
- **Learn cards** (More → Learn): six short cards about cycles, period products, cramps, iron, sleep and when to see a doctor
- 63 Vitest tests and 3 Playwright flows with screenshots in `docs/screenshots/`

## Phase 4 (done)

- **Sync API** (`backend/`): FastAPI with Prisma and Supabase PostgreSQL. Two tables: `SyncSpace` (one encrypted copy per recovery code) and `PushDevice` (device tokens for push). A version number stops one phone from overwriting a newer upload
- **Cloud sync** (More → Sync): create a 16-character recovery code (`XXXX-XXXX-XXXX-XXXX`), or enter one from another phone. The phone is the source of truth: each sync uploads the phone's data. Restore is a separate, explicit button that replaces the data on the phone. The code is saved on the phone, so sync works again after a reload. You can delete the cloud copy with two taps, or forget the code on this phone
- **Encrypted before upload**: the app encrypts the data with the same AES-256-GCM + PBKDF2-SHA256 format as the backup file, using the recovery code as the passphrase. A new random salt and IV go with each upload. The server stores only the encrypted text and a SHA-256 hash of the access token. The access token comes from the recovery code with PBKDF2-SHA256, so the raw code is never sent
- **Push**: when the cloud copy changes, the API sends a Firebase Cloud Messaging (FCM) push with no health data. Android can register its device token from the Sync screen. Without FCM keys, sync still works and push sends are skipped
- 77 Vitest tests, 4 Playwright flows and 18 Pytest tests

### Turn on the backend (free)

1. Create a free Supabase project and copy the PostgreSQL connection string (direct port 5432 for migrations).
2. Create the tables. Run the SQL files in `backend/prisma/migrations/` in order (`20261217000000_init/migration.sql`, then `20261221000000_community_reports_and_rate_limits/migration.sql`) in the Supabase SQL editor, or run `pnpm dlx prisma migrate deploy` with `DATABASE_URL` set and `backend/prisma/schema.prisma`.
3. Deploy to Render free: create a Blueprint from `render.yaml`, or a Docker web service with `backend/Dockerfile`, context `.`, health path `/health`. Set `DATABASE_URL`, `CORS_ORIGINS` (your web origin, for example `https://ovisphere.pages.dev`) and, for push, `FCM_PROJECT_ID` and `FCM_SERVICE_ACCOUNT_JSON` (or `FCM_SERVICE_ACCOUNT_FILE`).
4. Build the web or mobile app with `EXPO_PUBLIC_API_URL=https://your-service.onrender.com`. Without this variable, the Sync screen shows a notice and its buttons are off.

### Production backend notes (free tier, limits, cold start)

- **Render free web service:** 512 MB RAM, 0.1 CPU, sleeps after 15 minutes without traffic, and cold start usually takes about 30–60 seconds. **The first sync request after idle can be slow** (the app should show its busy state; Web/Render may return a gateway error at first). The service spins down monthly after the free hours are used. Upgrade to a paid instance for always-on performance before a large launch.
- **Supabase free tier:** 500 MB database, shared CPU, pauses after 7 days of no activity. Keep the Prisma schema small (encrypted vault rows and hashed rate-limit counters) and delete stale rate-limit rows (the app does this every minute).
- **Production environment variables** (never commit real values; see `backend/.env.example`): `DATABASE_URL` (Supabase PostgreSQL with `sslmode=require`), `CORS_ORIGINS` (comma-separated exact origins, default `https://ovisphere.pages.dev`; `*` is ignored), `FCM_PROJECT_ID`, and `FCM_SERVICE_ACCOUNT_JSON` (or `FCM_SERVICE_ACCOUNT_FILE` for local use), optional `MODERATOR_TOKEN`, `OFFICE_K_ANONYMITY=20`, `RATE_LIMIT_ENABLED=1`.
- **Migrations:** run `prisma migrate deploy --schema prisma/schema.prisma` with the production `DATABASE_URL` before starting the new API. Migrations are in `backend/prisma/migrations/20261217000000_init/` then `20261221000000_community_reports_and_rate_limits/` (or paste those SQL files in the Supabase SQL editor).
- **Health check:** `GET /health` returns `{"status":"ok"}`; use it as Render's health check path. Start with `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (the Dockerfile does this).
- **After any test or load run, delete all test vaults and push tokens** (More → Sync → Delete cloud copy, or `DELETE /v1/sync/vault` with each test recovery code) so production starts with zero spaces and zero devices.
5. For Android push, create a free Firebase project (Spark plan is enough), register an Android app with package name `com.ovisphere.app`, and download `google-services.json` into the project root (it is gitignored). Create a service account with the Firebase Cloud Messaging API role and save its JSON as `backend/firebase-service-account.json` (gitignored). Set `FCM_PROJECT_ID` and `FCM_SERVICE_ACCOUNT_FILE=firebase-service-account.json` in `backend/.env`. Push is Android-only for now.

### Build the Android release APK

The Android project is generated with `npx expo prebuild` and is gitignored. To build a release APK locally on Windows:

1. Set `JAVA_HOME` to the Android Studio JBR and `ANDROID_HOME`/`ANDROID_SDK_ROOT` to the Android SDK.
2. Install the Python packages from `backend/requirements.txt` (`requests==2.33.0` is used for FCM calls) in `backend/.venv`.
3. Create a private upload keystore. The `signing/` folder is gitignored; do not commit the keystore or its password. For example:
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore signing/ovisphere-upload.jks \
     -alias ovisphere-upload -keyalg RSA -keysize 4096 -validity 10000
   ```
   Then create `signing/keystore.properties` with `storeFile=signing/ovisphere-upload.jks`, `storePassword=...`, `keyAlias=ovisphere-upload`, `keyPassword=...`. For CI, set the equivalent environment variables `OVISPHERE_UPLOAD_STORE_FILE`, `OVISPHERE_UPLOAD_STORE_PASSWORD`, `OVISPHERE_UPLOAD_KEY_ALIAS` and `OVISPHERE_UPLOAD_KEY_PASSWORD` instead. The tracked config plugin `plugins/with-release-signing.js` adds this signing config to the generated `android/app/build.gradle` during `npx expo prebuild`. A release build stops with a Gradle error when no keystore is set. Keep a safe backup of the keystore and password: Play needs the same key for every future update.
4. Run `cd android && EXPO_PUBLIC_API_URL=http://10.0.2.2:8000 ./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=x86_64` for an emulator build, or without the architecture flag for a universal APK.
5. The release build blocks cleartext HTTP by default. For a local emulator test against `http://10.0.2.2:8000`, add `android:usesCleartextTraffic="true"` to `android/app/src/main/AndroidManifest.xml` only. Do not commit this change and do not ship it.
6. If Gradle fails with `ninja: error: manifest 'build.ninja' still dirty after 100 tries`, the SDK's bundled ninja 1.0.2 cannot handle the long prefab paths on Windows (MAX_PATH). Replace `$ANDROID_SDK_ROOT/cmake/3.22.1/bin/ninja.exe` with ninja 1.12.1 (keep a backup of the original). This is a local SDK change, not a project change.

### Run the backend on this computer

1. In `backend/`, copy `.env.example` to `.env` and set `DATABASE_URL` to your Supabase connection string. Set `CORS_ORIGINS=http://127.0.0.1:8081,https://ovisphere.pages.dev`.
2. Install the Python packages in `requirements-dev.txt`, then run `prisma generate --schema prisma/schema.prisma` and `prisma migrate deploy --schema prisma/schema.prisma`.
3. Start the API: `.venv/Scripts/python.exe -m uvicorn app.main:app --env-file .env --host 127.0.0.1 --port 8000`.
4. Start the app on web with the API address: `EXPO_PUBLIC_API_URL=http://127.0.0.1:8000 pnpm web`.

## Companion milestones (M0 to M5)

- **M0 Life-stage onboarding, flags, i18n review metadata, content loader**: life-stage step in onboarding and in More; feature flag registry (`src/config/flags.ts`); `needs_review` metadata helper; content pack loader with SHA-256 integrity check and offline cache; recipe schema validator. Verified: Vitest tests for flags, loader, schema and string metadata.
- **M1 Recipe Kitchen**: 120 seeded recipes (50 West Bengal, 10 each for Odisha, Assam, Kerala, Maharashtra, Mediterranean, Japanese and Middle Eastern), all marked `needs_review: true` and `reviewed_by: null` (shown as "Community draft"). Ingredient catalog with aliases; Indian kitchen units with metric conversion; filters, pantry matching ("What's in my kitchen?"), daily "What to cook today?" card on Today, recipe screen and cooking mode (large steps, timers, read-aloud via browser speech). Verified: Vitest (schema, hashes, filters, pantry, daily pick, units) and Playwright (`e2e/kitchen.spec.ts`, including cooking mode).
- **M2 Wellness Garden, Ovi, daily loop**: Garden points, plants unlock through use, rest blooms, water glasses; encrypted local storage for new personal data (device-key AES-256-GCM); Ovi text guide with read-aloud and quiet mode; Today water/stretch/rest/quiz actions; daily notification budget helper. Verified: Vitest and Playwright flows (Today renders Ovi and Garden).
- **M3 Games**: games framework (age/life-stage fit, kind scoring, daily quiz rotation, memory deck); Daily Quiz, Myth Buster Swipe, Focus Sprint, Alpona Designer and Memory Match; Garden reward on play. Verified: Vitest and Playwright (`e2e/games.spec.ts`).
- **M4 Trackers**: PCOS/PCOD and midlife pattern logs with gentle flags, medicine reminders with "taken" tick, five screening reminder types, emergency card; stored encrypted locally. Verified: Vitest logic tests; the screen was not run in a browser test.
- **M5 Disguise mode (partial)**: decoy PIN opens a recipe-only view, quick exit, neutral discreet notification text, low-literacy mode (large buttons/text), seniors get Easy mode by default. Verified: Vitest and Playwright (`e2e/disguise.spec.ts`). Shared-phone profiles are not done yet.

### M6 Weekly rhythms, Recipe Vault, journeys and widgets

- More → Weekly planner and vault: a 7-day meal plan that avoids repeats, a combined shopping list, a small quiet plate add-on for period days, the encrypted Grandmother's Recipe Vault (typing only), seven 30-day journeys with no punishment for missed days, and a preview of three home-screen widgets.
- Vitest covers planning, shopping totals, vault escaping, journey progress and widget data. Playwright `e2e/planner.spec.ts` passes.

### M7 Remaining helper tools, extra games, learn audio

- More → More tools: remedy checker with honest evidence labels, seasonal bazaar list, cheap-basket budget helper, five scheme cards with a verify note, Sakhi Savings group tracker (encrypted on phone), health passport summary, period product guide with a gentle suggestion, micro routines, festival/fasting tips, and a gift-a-month message (no payments).
- Two more quiz-style games (Word Play, Proverb Completion) and a Listen button on each Learn card using browser speech.
- Vitest and Playwright `e2e/tools.spec.ts` pass.

### M8 Office phase

- More → Work and wellbeing (adults only): desk moves, burnout hint, rights checklist, leave note helper, career tips, and an anonymous workplace pulse.
- Backend: `POST /v1/office/checkins` stores only org code, mood and stress (no token, IP or text). `GET /v1/office/{org}/aggregate` returns averages only when at least `k` (default 20, `OFFICE_K_ANONYMITY`, floor 20) check-ins exist. Smaller groups are suppressed. Office write and read calls are rate limited per IP (30/min default).
- 4 new Pytest tests (27 total), Vitest and Playwright `e2e/office.spec.ts` pass.

### M9 Community phase

- More → Community (adults only, blocked for the girl life stage): anonymous circles, sample directory with women-only and village-friendly filters, Pad Bank basics with a local stock counter, ASHA cards and encrypted home-visit notes.
- Backend: `POST /v1/community/posts` (all posts start `pending` and wait for a human moderator; phone numbers, links, abuse and medicine selling are blocked), `GET /v1/community/{circle}/posts` (approved only), `POST /v1/community/posts/{id}/report` (needs `Authorization: Bearer <token>`; one report per reporter token hash; auto-hides after 3 distinct authenticated reporters), `POST /v1/community/moderate/{id}` with `X-Moderator-Token` (set `MODERATOR_TOKEN`; closed with 503 when unset). No author id is stored. Age gate is checked on the server and client.
- 4 new Pytest tests (27 total, includes moderation flow), Vitest and Playwright `e2e/community.spec.ts` pass (both the adult flow and the minor block).

### M10 Polish and honest limits

- Final checked on 19 Dec 2026: `tsc --noEmit` clean, 160 Vitest tests pass, 27 Pytest tests pass, 13 Playwright flows pass. Fixed a nested-button issue on Learn cards found by the full browser run.
- Accessibility: most controls already use roles, labels, test IDs, large tap targets and Easy/Low-literacy enlargement. Not audited with a screen reader. Not tested on a physical phone.
- Performance: content packs are small JSON (all under 2 MB); recipe list shows 30 at a time; no benchmark was measured.
- Removed the old unverified phase leftovers: none. Shared-phone profiles (N10) and a native home-screen widget are still not built.

### Honest notes on these milestones

- Recipe step text is built from method templates (curry, dal, rice and so on), not hand-written for each dish. All recipe, game and tool text is community draft and needs a food/health reviewer and native Bengali/Hindi speakers.
- The local device key for encrypted personal data sits in the same local storage. It protects a copied storage file, not a person who can run code on the phone. Backup and cloud sync do not yet include the new encrypted files (garden, trackers, vault, journeys, pad bank, ASHA notes, savings).
- Read-aloud uses the browser speech API on web; it was not tested on Android or iOS.
- Medicine and screening reminders are in-app records only; they do not schedule native notifications or alarms yet.
- The emergency card is inside the app, not on the lock screen.
- Low-literacy mode only enlarges text and buttons; icon-first screens and voice setup are not built.
- Widgets are an in-app preview, not a native Android/iOS home-screen widget.
- Recipe Vault accepts typing only (no voice or photo input). Gift a month is a copied message, not a payment. Health passport export is HTML without a QR code.
- Community circles need the backend (`EXPO_PUBLIC_API_URL`) to store and show posts. Without it, the screen explains that the server is not set. The directory is sample text, not live verified listings; helpline numbers (112, 181, 14416) are displayed with a local-verify note and were not re-verified today.
- The Moderation screen is an API endpoint only; there is no moderator UI.
- Backend schema changes for Office/Community are in `backend/prisma/schema.prisma`; run Prisma migrations before deploying the API. Existing Prisma migration SQL was not regenerated here.
- M4 tracker screen has unit tests but no Playwright flow yet.

## Layout

```
src/app/          routes: onboarding, today, calendar, more, backup, reminders, report, warning-signs, share-signal, sync, learn, privacy, about
src/components/   shared UI: text, button, card, option card, list row, PIN pad, choice chip, nav
src/i18n/         i18next setup and locale JSON files
src/lib/          dates, cycles, prediction, reports, signals, warning signs, reminders, backup crypto and format, settings, PIN hashing, storage (IndexedDB / SQLite)
src/state/        settings provider, cycle data provider
src/theme/        colour tokens, spacing, type scale, theme hook
tests/            Vitest unit tests
e2e/              Playwright browser tests
backend/          FastAPI sync API, Prisma schema and migration, Pytest tests, Dockerfile
docs/             stack map, screenshots
```

## Honest notes

- PIN hashing uses PBKDF2-HMAC-SHA256 (210,000 iterations) with a random salt. Older salted SHA-256 PIN hashes still verify and are rehashed after the next successful unlock. Backups and cloud sync use PBKDF2-SHA256 (100,000 rounds) + AES-256-GCM. A 4-digit PIN has only 10,000 combinations. After 5 wrong PINs the lock screen locks for 30 seconds; each further wrong try doubles the wait, up to 15 minutes. The lock state is saved per profile and resets after a correct PIN. This lockout is client-side only: it slows the lock screen, but it does not stop offline guessing against the stored hash.
- SQLite and expo-notifications code for Android was run on an emulator for this Firebase test (push token registration and FCM delivery). It has still not been run on a physical device or on iOS. Web is tested with Playwright.
- The backend has 40 Pytest tests against an in-memory store and a fake push sender. It has also run against a real Supabase database: the migration ran, and the live API and web app passed create, upload, restore on another phone, conflict retry, push token save and delete. Migration `20261221000000_community_reports_and_rate_limits` adds `OfficeCheckIn`, `CommunityPost`, `CommunityReport` and `RateLimitCounter`; run Prisma migrations before deploying the updated API.
- Rate limits use a shared store so several workers enforce the same limits: PostgreSQL `RateLimitCounter` in production (one atomic `INSERT ... ON CONFLICT ... RETURNING` per hit), and an in-memory store for local runs and tests. Limits: sync 60/min per token hash and 120/min per IP, office write/read 30/min per IP, community post 10/min per IP, community read 120/min per IP, report 10/min per token. The PostgreSQL rate-limit store stores only SHA-256 hashes of bucket keys (never raw IP addresses) and deletes stale counter rows once per minute (rows older than max(window, 1 hour)). It was tested with a fake database, not a live Postgres instance here. The env vars are in `backend/.env.example`.
- Community reports need a bearer token. The app sends the sync token when it has one, or a random device token stored in encrypted local storage (`src/lib/report-token.ts`). The server stores only the SHA-256 hash of the token for deduplication. Anyone can still make a random token, so report auto-hide still needs moderator review.
- The Sync flow in the Playwright checks uses a fake sync server inside the test, so the checks need no database. The live test was a one-time manual run and is not in the check suite.
- Real Firebase push delivery was tested on 2026-12-18 against a free Firebase project (`ovisphere-40ba6`, Spark plan). An Android emulator (x86_64 release APK) registered its FCM token through the Sync screen, and a second device's cloud update sent a push that arrived on the emulator. The notification showed title `Ovisphere` and body `Your private backup was updated on another device.` with data `{"type": "sync"}`. The push text contains no health data. Token registration and push delivery were run on an emulator, not a physical phone. Local reminders do not need the backend.
- The backend container in `backend/Dockerfile` has not been built here, because Docker is not installed on this computer.
- If two phones upload the same recovery code at the same time, the upload with an old version number gets a conflict and retries with the new number. It does not merge changes.
- Cycle insights, FHIR and AI features are later phases. More shows a "Soon" label on Cycle insights.
- Release builds use a private upload keystore, not the debug keystore. The tracked config plugin `plugins/with-release-signing.js` reads `signing/keystore.properties` or the `OVISPHERE_UPLOAD_*` environment variables. The keystore and password are not in git (`/signing/` is ignored). Version numbers are aligned to `1.0.0`: `package.json`, `app.json`, Android `versionName` 1.0.0 (versionCode 1) and API 1.0.0. The Privacy and About screens link to `https://ovisphere.pages.dev/privacy` (`src/lib/links.ts`, `app.json` `extra.privacyPolicyUrl`). Deploy the current `dist/` to Cloudflare Pages so that page is live. `app.json` sets `allowBackup: false` and blocks `SYSTEM_ALERT_WINDOW`.

## Release pass snapshot (21 Dec 2026)

The launch hardening pass (feature flags, content gate, strict CORS, legal pages, release docs and CI) is recorded in `RELEASE_REPORT.md`, with all counts, commands, open risks and verdicts. Earlier QA evidence is in `QA_REPORT.md`.

- Production web export hides every disabled module, shows "Soon" for their routes and shows draft labels on health text (`e2e/production-flags.spec.ts` passed against `dist/`).
- The Android release APK was rebuilt on 21 Dec with `FLAG_SECURE` in `MainActivity` and production flags. The release config check (`pnpm check:release`) scans tracked files for secrets and enforces HTTPS API URLs and preview flags off.
- Compliance drafts: `CONTENT_REVIEW.md` (434 health strings, 0 reviewed yet), `DATA_INVENTORY.md`, `PLAY_CHECKLIST.md`, `HUMAN_CHECKLIST.md` and `ROLLBACK.md`.
- Fix privacy-policy URL: `https://ovisphere.pages.dev/privacy-policy.html` (deploy `dist/` before release).
- Not verified here: Cloudflare Pages deploy, Render backend deploy, production migrations and load test, Android monkey/ANR and device tests, live sync/push on the final APK, physical phones, iOS/APNs, Docker build, doctor/dietitian review, native Bengali/Hindi review, accessibility, Play Console submission and closed testing.

## Update: 22 December 2026 (M2, M3, M7, M8, M9 check, M10 server helper)

Added and checked:

- Kitchen: Gujarat and Punjab recipe packs (6 recipes each, en/bn/hi, draft label). Total 132 recipes.
- Games: Thali Builder (kind plate score) and Name That Spice (8-question pool). Total 9 games.
- Care & Calm screen (`/care`, Explore card): Ritu seasons by cycle phase, Rescue Card with 20-minute heat timer, Unexpected Period code-word message and bag checklist, Phone Tutor (6 tips), original Daily Line.
- Backend: `POST /v1/ai/ask` answers only from a small reviewed library, refuses diagnosis/dosage, returns helplines for emergency phrases, requires an adult gate, drops extra fields. Keyword retriever only; LlamaIndex/ChromaDB are not installed.
- Health Passport: FHIR R4 draft bundle export button and tests.
- M9 wearable check: see `docs/WATCH_COMPATIBILITY.md` (Expo SDK 59 beta, `react-native-health-connect` 6.x needs RN 0.89, `@kingstinct/react-native-healthkit` 16.x needs RN 0.79+/React 19, development build required).

Verified: `pnpm typecheck`, `pnpm test` (29 files, 202 tests), `pnpm gate:content`, `pnpm export:web`, Playwright `e2e/care-games.spec.ts`, backend `pytest tests/test_ai_helper.py`.

Not verified: Health Connect/HealthKit import, Wear OS/watchOS apps, PaddleOCR lab scanner, LlamaIndex/ChromaDB vector search, native review of new bn/hi text, on-device speech.

## Update: 22 December 2026 (Care draft label, AI ask tests, M9 health import, wear starters)

- Care & Calm now shows the draft health label (`<DraftNotice>`), and all 34 `care.*` strings have draft review metadata in `content/health-text.json` (surface `care`). The content gate now checks the `care.` and `healthImport.` prefixes.
- `/v1/ai/ask` tests now cover 11 refusal phrases, 13 emergency phrases (including case and spacing), emergency-before-refusal order, the three helplines (112, 181, 14416), the adult gate, length limits and dropped extra fields. The emergency reply now names the helpline numbers.
- `/health-import` screen (flag `healthImport`, off in release until the device health bridge is built and tested; on in dev/demo builds): manual readings for steps, sleep, heart rate and exercise, encrypted local storage, summary, delete all, and a device import button that calls the `OvisphereHealth` native module when linked. Details in `docs/HEALTH_IMPORT.md`.
- `wear-os/` Wear OS starter (Kotlin + Jetpack Compose mood check-in, Wear Data Layer sender) and `watchos/` watchOS starter (SwiftUI + WatchConnectivity mood check-in). Both are starter code and were not built or run.
- Verified: `pnpm typecheck`, `pnpm test` (30 files, 211 tests), `pnpm gate:content` (530 strings), `pnpm export:web`, Playwright `e2e/health-import.spec.ts`, `e2e/care-games.spec.ts`, `e2e/production-flags.spec.ts`, and backend `pytest` (30 tests).
- Not verified: Health Connect/HealthKit reads on a phone, Wear OS and watchOS builds (no emulator, Mac or Xcode here), phone-side listeners for data from the watch apps.

## Update: 22 December 2026 (OvisphereHealth native bridge)

- Local Expo module `modules/ovisphere-health/` with read-only health access: Android Health Connect (`androidx.health.connect:connect-client:1.1.0`, `READ_STEPS`, `READ_SLEEP`, `READ_HEART_RATE`, `READ_EXERCISE` only) and iOS HealthKit (`toShare: []`, `NSHealthShareUsageDescription`, HealthKit entitlement only). Reads the last 7 days of steps, sleep, heart rate and exercise as daily values.
- Config plugin `plugins/with-ovisphere-health.js` adds the Android read permissions, Health Connect `<queries>` package, rationale intent filters and `minSdkVersion` 26, plus the iOS usage text and entitlement. `expo-modules-core` is a direct dependency.
- `/health-import` now calls the module through `src/features/health-import/health-adapter.ts`; readings are validated and saved to encrypted on-device storage. The `healthImport` flag stays off in release builds until a phone test passes. Details in `docs/HEALTH_IMPORT.md`.
- Verified: `expo prebuild --platform android` applied the plugin, Gradle autolinking includes `:ovisphere-health`, `:ovisphere-health:compileDebugKotlin` and `:app:assembleDebug` passed, `pnpm typecheck`, `pnpm test`, `pnpm gate:content`, `pnpm export:web` and Playwright `e2e/health-import.spec.ts` passed.
- Not verified: Health Connect and HealthKit reads on a real phone or emulator, the permission dialog, and the iOS build or Swift compile (no Mac or Xcode here).

## Update: 22 December 2026 (lab scan endpoint, optional LlamaIndex + ChromaDB retriever)

- `POST /v1/labs/scan` (new, `backend/app/lab_scanner.py`): takes `{ imageBase64, mimeType }` for a PNG, JPEG or WebP photo up to 5 MB. PaddleOCR reads the text lines, a reviewed test table (hemoglobin, HbA1c, TSH, vitamin D, ferritin, sugars, lipids, creatinine, platelets, WBC, RBC, ESR and more) turns lines into draft values with unit and reference range, and the reply has `requiresConfirmation: true`, low-confidence flags and draft warnings. The photo and result are not stored or logged; extra fields are dropped; the endpoint is rate limited (`LAB_SCAN_RATE_LIMIT`, default 10/min). If PaddleOCR is not installed, the endpoint returns 503 `OCR_NOT_CONFIGURED`; bad images get 422 or 413.
- Optional LlamaIndex + ChromaDB retriever for `/v1/ai/ask` (`backend/app/ai_retriever.py`, env `AI_RETRIEVER=keyword|llamaindex`): reviewed cards are indexed in an in-memory ChromaDB collection through LlamaIndex with a local hashed word embedding (no external model, API key or network call). Emergency and refusal checks always run first; keyword matches still win; the retriever returns a reviewed card id only, and answer text always comes from the reviewed library. If the packages are missing or fail, `/v1/ai/ask` falls back to keyword only.
- Optional packages are in separate files so the base image stays small: `backend/requirements-ai.txt` (LlamaIndex core 0.14, ChromaDB 1.5) and `backend/requirements-ocr.txt` (PaddleOCR). New env vars in `backend/.env.example`: `AI_RETRIEVER`, `AI_RATE_LIMIT`, `LAB_SCAN_RATE_LIMIT`.
- Verified: backend `pytest` passes (109 tests with the optional AI packages installed; the real-retriever test skips without them), including `tests/test_lab_scanner.py` (15 tests with a fake OCR engine) and `tests/test_ai_retriever.py` (including a real LlamaIndex 0.14.26 + ChromaDB 1.5.9 retrieval run with the safety rules). With PaddleOCR 3.8.0 installed, `POST /v1/labs/scan` on two sample lab report images (clean PNG and a slightly tilted JPG) parsed all 15 values correctly in both. PaddleOCR 3.x needs a different API from the 2.x call the engine started with, so the engine was rewritten for 3.x (only the text-line orientation model; MKLDNN off because PaddlePaddle 3.3 crashed with it on CPU).
- Not verified: the lab scan flow in the app (no screen yet; endpoint only), a real paper lab report photo (see below), and the deployed Render backend.

### Lab scan OCR quality check

No real lab report photo was available here. This check used the two synthetic sample images made for the test (`clean_report.png`, and `photo_report.jpg`, a tilted, blurred grey-paper JPEG). It shows how PaddleOCR 3.8.0 and the parser work on clean print, but it does **not** show real-photo quality (folds, stamps, handwriting, camera glare, regional report layouts). A real photo test is still open.

Both images gave 19 OCR lines, all with confidence 0.96 or higher. The parser returned the 15 lab values and skipped the 4 non-value lines. No value was missing or wrong, and no line got the low-confidence flag.

| OCR line | Result | Value (PNG / JPG) |
|---|---|---|
| Hemoglobin (Hb): 9.8 g/dL (12.0-15.0) | parsed: hemoglobin | 9.8, unit g/dL, range 12.0-15.0 |
| HbA1c: 6.4 % (4.0-5.6) | parsed: hba1c | 6.4, unit %, range 4.0-5.6 |
| TSH: 2.1 mIU/L (0.4-4.0) | parsed: tsh | 2.1, unit mIU/L, range 0.4-4.0 |
| Vitamin D: 18 ng/mL (30-100) | parsed: vitamin-d | 18, unit ng/mL, range 30-100 |
| Fasting Blood Sugar: 98 mg/dL | parsed: fasting-glucose | 98, unit mg/dL |
| Total Cholesterol: 185 mg/dL | parsed: total-cholesterol | 185, unit mg/dL |
| LDL Cholesterol: 110 mg/dL | parsed: ldl | 110, unit mg/dL |
| HDL Cholesterol: 45 mg/dL | parsed: hdl | 45, unit mg/dL |
| Triglycerides: 120 mg/dL | parsed: triglycerides | 120, unit mg/dL |
| S. Creatinine: 0.9 mg/dL | parsed: creatinine | 0.9, unit mg/dL |
| Platelets: 250 x10^3/uL | parsed: platelets | 250, unit x10^3/uL |
| Vitamin B12: 210 pg/mL | parsed: vitamin-b12 | 210, unit pg/mL |
| Ferritin: 12 ng/mL | parsed: ferritin | 12, unit ng/mL |
| WBC: 7200 /uL | parsed: wbc | 7200, unit /uL |
| ESR: 22 mm/1hr | parsed: esr | 22, unit mm/1hr |
| CITY DIAGNOSTICS | skipped (header) | - |
| Complete Blood Count & Metabolic Panel | skipped (header) | - |
| Patient Name: Asha Devi Date: 20-12-2026 | skipped (patient line) | - |
| Sample collected on 20-12-2026 | skipped (footer) | - |

Only the four lines that show a reference range in the image got `referenceRange`; the others are `null`. Draft warnings were only the standard draft message. The 4 skipped lines are expected: they are not lab tests. A real report may have lines the parser misses: values on the same line as another test, ranges on a separate line, units with odd symbols, decimals written with a comma, or test names outside the 17-test table (`backend/app/lab_scanner.py`).

## Update: 23 December 2026 (fresh game sets each day and after each set)

- Every quiz game now gives a fresh set each day and a new set after a set finishes (`Next set`): Daily quiz (3 questions), Myth Buster (5 statements), Word Play (5), Proverb Completion (5) and Name That Spice (5). The set number is saved for the day (`ovisphere.games.progress.v1`), so leaving and opening the game again gives the next set, not a repeat. A new day starts from set 0 with a new shuffle.
- The same date and set number always give the same set. Each day has its own seeded shuffle, so the next day brings a new set. Sets move through the pool in blocks with no repeats; after the whole pool is used, a new shuffle starts.
- Question pools grew to 12 each in English, Bengali and Hindi: quiz 8 to 12, myths 6 to 12, word play 5 to 12, proverbs 4 to 12, spices 8 to 12.
- Memory Match now picks 6 pairs from 12 icons each day, and the board changes after each finished set (`Next set`). Thali Builder keeps all 12 foods but shows them in a new order each day. The garden reward note is cleared on a later set when no new points are given.
- The Today loop quiz uses the same `daily-quiz` set number, so today's quiz on Today and in Games are the same set and do not repeat each other.
- Cleaned up the `setState` in effect lint errors (`src/app/garden.tsx`, `src/features/games/game-views.tsx`, `src/features/games/use-game-set.ts`, `src/features/daily-loop/daily-quiz-card.tsx`). `pnpm lint` now has 0 errors (104 warnings from older files remain).
- Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (30 files, 217 tests), `pnpm check:release`, `pnpm export:web`, backend `pytest` (109 tests). Playwright: all 28 dev/preview tests passed (24 in the full run before a disconnect interrupted it at 24/28, then the remaining `qa-smoke` and `tools` tests passed in reruns: 2 passed and 3 passed). `e2e/production-flags.spec.ts` passed (1 passed) on the production static export served by `scripts/serve-dist.mjs`. The broken first browser run was a test-script problem (it tried to press "Back to games" while the new quiz set was open); the test was fixed and passed.
- Not verified: opening the app on a real day change (the rotation is covered by unit tests with fixed dates); a physical phone test.

## Update: 23 December 2026 (lab scan screen, Ovi's pick, read-aloud quizzes)

- `/health-import` now has a "Scan a lab report" card. On web it opens a photo picker (PNG, JPEG or WebP up to 5 MB), sends `{ imageBase64, mimeType }` to `POST /v1/labs/scan`, and shows the draft values with unit, reference range and a low-confidence note. The photo and values are not saved on the phone; the screen says so, and every message has en/bn/hi text with draft metadata. The phone build has no photo picker yet, so it shows a note to enter values by hand. The card sits behind the existing `healthImport` feature flag.
- The Games list shows "Ovi's pick for today": one game from the player's visible list, taken from the same daily shuffle (`pickGameOfTheDay`). It changes each day and opens the game when tapped.
- Quiz screens (Daily quiz, Myth Buster, Word Play, Proverb Completion, Name That Spice and the Today loop quiz) now have a "Listen" button that reads the question and options aloud. It uses the shared `src/lib/speech.ts` helper (also used by Ovi's guide) and stays hidden on devices with no speech engine.
- New text keys: 19 `healthImport.scan*` keys and 3 `games.*` keys (`pickOfDay`, `listen`, `stop`) in en/bn/hi with draft metadata in `content/health-text.json` (553 strings checked).
- Verified: `pnpm typecheck`, `pnpm lint` (0 errors), `pnpm test` (31 files, 224 tests, including new `tests/lab-scan.test.ts`), `pnpm check:release`, `pnpm export:web`, Playwright `e2e/health-import.spec.ts` and `e2e/games.spec.ts` (2 passed, including the new lab scan browser test). Backend code was not changed.
- Not verified: a scan against the live server with a real report photo (the browser test uses a fake scan reply), the photo picker on a phone, and speech output with real voices on a phone.

## Update: 23 December 2026 (lab scan photo picker on phone)

- The lab scan card now has a photo picker on Android and iOS through `expo-image-picker` (`launchImageLibraryAsync`, base64, quality 0.8). It uses the system photo picker and accepts PNG, JPEG or WebP up to 5 MB. The photo type is read from the base64 bytes first, because the picker can report the original type while the encoded photo is JPEG. The web file input stays as before, and manual entry stays below the card as the fallback.
- `app.json` adds the `expo-image-picker` plugin with `photosPermission` text and turns off camera and microphone permissions. The app also blocks `CAMERA`, `RECORD_AUDIO`, `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` on Android. The fallback note now says photo scan is not available here.
- Verified: `pnpm typecheck`, Vitest and the content gate.
- Not verified: opening the system photo picker on a real Android or iOS phone, and a phone scan with a real report photo. No phone or emulator test was run.
