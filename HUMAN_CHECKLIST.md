# Ovisphere Human Checklist

Only a human can do these steps. Each item is outside the automated checks in this environment.

## Play Console account and submission

1. Create or confirm the Google Play developer account. Decide personal vs organization account: Play policy requires an Organization account for health apps; confirm with Play support for a non-medical wellness/period tracker, and switch if needed.
2. Create the app in Play Console (package `com.ovisphere.app`, name Ovisphere, default language en). Upload the signed AAB (`android/app/build/outputs/bundle/release/app-release.aab`).
3. Fill App content: Health apps declaration (period tracking / fitness & wellness), Data safety form (see `PLAY_CHECKLIST.md`), target audience 13+/18+ and **not under 13**, content rating questionnaire, ads = no, app access = all functionality available without login.
4. Upload store assets: 512×512 icon, 1024×500 feature graphic, at least 2 current phone screenshots (use the production build), short and full descriptions in en/bn/hi from `PLAY_CHECKLIST.md`.
5. Set the privacy policy URL to `https://ovisphere.pages.dev/privacy-policy.html` (must load publicly, not geofenced, not a PDF).
6. New personal accounts: run closed testing with **12+ testers continuously opted in for 14 days** before applying for production access. Keep the tester list and dates as evidence.
7. Keep the upload keystore (`signing/ovisphere-upload.jks`) and its password in a safe offline backup. Play needs the same key for every future update.

## Real-phone testing

Test the signed release APK on at least 3 devices: low-end (2 GB RAM, Android 10/11), mid-range (Android 13/14), and a recent Android 16 phone; at least one non-Samsung brand. Run onboarding, PIN set/lock/wrong PIN/lockout, calendar log/remove, check-in, reminders (allow/deny/revoke/reboot), encrypted backup restore, doctor report share, Learn cards, cloud sync upload/restore/delete, push registration and delivery, airplane mode mid-action, kill app during save/backup/upload, max font scale and display size, rotation, and upgrade-in-place from the previous build with data intact.
Record cold-start time on the low-end phone and confirm screenshots/recents are blocked on the PIN and health screens (FLAG_SECURE).

## iOS and APNs

iOS is **not part of this launch** unless verified. Build with Xcode on macOS, test all flows, local notifications, push/APNs, PIN, backup/share sheet and FLAG_SECURE equivalent; none of this was run here.

## Content and clinical review

1. Doctor/dietitian: review all 434 health strings in `CONTENT_REVIEW.md` (English first), all 120 recipes (all `needs_review: true`), warning signs, Learn cards, trackers, tools and remedy labels. Confirm no diagnosis/treatment claims and "consider talking to a doctor" wording. For each reviewed string, update `content/health-text.json` with `reviewed_by`, `reviewed_on` and `needs_review: false`; then run `pnpm gate:content && pnpm content:review`.
2. Native Bengali and Hindi speakers: review every translation (bn/hi health strings and all app strings) and recipe translations, check glyph rendering and truncation on devices. Until reviewed, keep the draft labels.
3. Verify helpline numbers shown in content (112, 181, 14416) and scheme cards against current official sources; remove or correct any number that is not verified. (In the release these modules are flag-off.)

## Accessibility

- TalkBack pass on key flows: labels, focus order, 48dp targets, Easy/Low-literacy enlargement, one-handed use. Test contrast on a real display. No screen-reader run was done here.

## Legal and privacy

- Review the privacy policy (`public/privacy-policy.html`, en/bn/hi), terms and medical disclaimer (`public/terms.html`), data inventory (`DATA_INVENTORY.md`) and deletion path. Confirm Supabase and Render data regions, retention and sub-processors.
- Replace the placeholder support email `support@ovisphere.app` with a live monitored mailbox and add it to the Play listing, privacy policy, terms and support page.
- Check copyright for recipe/proverb/word content; confirm licensing of fonts and icons.

## Hosting, monitoring and pilot

- Create a Cloudflare Pages project named `ovisphere`, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets, deploy `dist/`, and confirm `https://ovisphere.pages.dev`, `/privacy-policy.html`, `/terms.html`, `/support.html`, language switch and sync work against the live backend.
- Deploy the backend to Render with production env vars (see `backend/.env.example`), run `prisma migrate deploy` against the production database, confirm `/health`, then delete all test vaults so production starts with zero spaces and zero devices.
- Approve or reject privacy-safe crash reporting. Nothing is enabled now. Without it, collect logs from testers by hand: for Android, connect the tester phone and run `adb logcat -d > logs.txt` after reproducing the issue; for web, use the browser console Network/Console export. Ask testers not to send health notes, PINs or recovery codes, and redact any personal data before sharing.
- Run a small supervised pilot with real users (fake/test accounts first), collect feedback and crash-free evidence, and test support response.

## Payment / store details

- No payments in the app (Gift a month is a copied message). Complete any Play payments/merchant declarations as not applicable.
