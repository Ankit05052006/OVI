# Ovisphere Data Inventory

Last updated: 21 December 2026. This is a draft for human/legal review.

## Local data (on the phone or browser)

| Data | Where it is stored | Encrypted? | Kept until |
|---|---|---|---|
| Settings, language, Easy mode, life stage | IndexedDB on web, SQLite on Android/iOS (`ovisphere.settings.v1` and profile keys) | No (includes PIN hash, not PIN) | User deletes the app/browser data or deletes the profile |
| Period records (`cycles`) | IndexedDB / SQLite table `cycles` | No | Same |
| Daily check-ins (`entries`: flow, cramps, mood, energy, sleep, note up to 500 chars) | IndexedDB / SQLite table `entries` | No | Same |
| Wellness Garden, trackers, Recipe Vault, journeys, savings, pad bank / ASHA notes | Local storage / SQLite under device-key encryption (AES-256-GCM; key stored locally) | Yes, with a local key | Same |
| Encrypted backup export | File chosen by the user (outside the app) | Yes (PBKDF2-SHA256 100,000 rounds + AES-256-GCM) | Controlled by the user |
| PIN | Hash only (PBKDF2-HMAC-SHA256, 210,000 iterations, random salt) | Hash | Until PIN is removed |
| Reminders | Local settings and OS notification schedule | n/a (text is generic, no health data) | Until reminders are turned off or app is deleted |

Local data never leaves the device unless the user exports a backup or turns on cloud sync. There is no account, no ads, no analytics or tracking SDK.

## Cloud data (only if the user uses cloud sync or the office/community endpoints in a preview build)

| Data | Table / endpoint | What is stored | Encrypted? | Kept until |
|---|---|---|---|---|
| Encrypted sync copy | `SyncSpace` via `/v1/sync/*` | `authHash` (SHA-256 of a token derived from the recovery code), revision, encrypted ciphertext, timestamps | Ciphertext is end-to-end encrypted on the phone (server cannot read it) | User deletes the cloud copy in More → Sync, or service shutdown |
| Push device token | `PushDevice` via `/v1/sync/push-tokens` | FCM token, platform, space link | No (opaque token, not health data) | User deletes the cloud copy / uninstalls, or token is replaced |
| Rate-limit counters | `RateLimitCounter` | SHA-256 hash of bucket key (no raw IP), window start, hits | Hash only | Deleted automatically by cleanup after about 1 hour |
| Office check-ins (preview only; disabled in release) | `OfficeCheckIn` | Org code, mood, stress, time. No user id, IP or text | No | Until service shutdown |
| Community posts/reports (preview only; disabled in release) | `CommunityPost`, `CommunityReport` | Circle id, post text, status, report count, reporter token hash | No | Until service shutdown |

The database is PostgreSQL on Supabase (free tier); the API runs on Render (free tier). Server access is limited to the service database URL and API environment variables.

## Push and logs

- Push payloads contain only `{"type":"sync"}` and neutral text ("Ovisphere" / "Your private backup was updated on another device."). No health data.
- The API returns structured error codes and does not return stack traces.
- No crash/analytics service is enabled. Testers collect logs by hand (see Human checklist).

## Deletion path

1. **Local data:** More → profiles or delete the app / clear browser storage. Android backup is turned off (`allowBackup=false`).
2. **Cloud vault:** More → Sync → Delete the cloud copy (two taps). This calls `DELETE /v1/sync/vault` and removes the space and its push tokens.
3. **Support request:** email support@ovisphere.app (placeholder; create the mailbox before launch) for deletion help or questions.
4. **Backups:** the user controls exported backup files; delete them from the device or cloud drive.

After tests, all test vaults must be removed before production starts with zero spaces and zero devices.
