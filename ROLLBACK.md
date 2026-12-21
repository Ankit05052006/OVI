# Ovisphere Rollback Plan

Last updated: 21 December 2026.

## 1. Disable a feature with a flag

1. Edit `src/features/flags.ts`: set the feature flag to `false`. This hides the entry in More and makes the route show the "Soon" screen.
2. Run checks and rebuild:
   ```bash
   pnpm typecheck && pnpm check:release && pnpm test
   pnpm export:web
   ```
3. Deploy the new web build, or rebuild the Android app:
   ```bash
   npx expo prebuild --platform android --no-install
   cd android && ./gradlew assembleRelease bundleRelease --no-daemon
   ```
4. For an urgent web-only hotfix, remember the gate: `pnpm export:web` runs `scripts/check-content-gate.mjs` and fails if an unreviewed health screen is visible without its draft label.

Note: an installed Android app keeps its current JS until the user installs a new build. Flags cannot change an installed APK remotely (no OTA updates are configured).

## 2. Redeploy the previous backend

- **Render:** open the `ovisphere-api` service → Deploys → pick the previous successful deploy → **Rollback**. Or redeploy the previous git commit (`git revert` and push, or deploy that commit from the Render dashboard).
- **Environment changes:** restore the old `CORS_ORIGINS`, FCM keys or rate-limit values in Render → Environment, then save (the service restarts).
- **Database:** migrations are additive. Do not run destructive SQL during a rollback. If a migration must be undone, restore a Supabase backup first. To stop writes without deleting the schema, scale the Render service down or set it to maintenance.
- **Check:** `GET /health` must return `{"status":"ok"}` and a known sync token must still read its vault.

## 3. Unpublish or pull a release

- **Cloudflare Pages (web):** in the Pages project → Deployments, roll back to the previous deployment. To take the site offline, delete the `ovisphere` project or remove the custom domain. Legal pages (`privacy-policy.html`, `terms.html`, `support.html`) must stay reachable while the Play listing is live.
- **Google Play:** if a release is bad, **halt the staged rollout** in Play Console → Production → Releases. If already fully rolled out and broken, unpublish the app or submit a fixed release with a higher version code. A closed test can be paused by removing testers.
- **Direct APK sharing:** you cannot recall an installed APK. Tell users to stop using the build, uninstall it, and install the fixed APK. If keys or a vault may be exposed, rotate the FCM service account and tell users to delete the cloud copy and create a new recovery code.
- **Cloudflare/API secrets:** if a secret leaks, rotate it in Render/Supabase/Firebase first, then redeploy. Never commit new secrets.

## 4. Emergency contacts and data

- Support mailbox: `support@ovisphere.app` (placeholder; create before launch).
- Users can delete local data by clearing app/browser storage and delete the cloud copy in More → Sync → Delete the cloud copy.
- After any rollback, run `GET /health`, a test sync upload/pull and delete, and the web production smoke test (`e2e/production-flags.spec.ts` against `dist/`).
