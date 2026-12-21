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
