# Ovisphere — technology stack

This project follows the stack in the project reference image. Every item is free to use and free to run at small scale.

## Stack map

| Area | Tool from the image | How Ovisphere uses it | Status |
|---|---|---|---|
| Existing Website | **React + TypeScript** | The web app is the same React + TypeScript code through React Native Web. Expo exports it as a static site for Cloudflare | Phase 1 |
| Main Backend | **FastAPI** | Python API for sync (`backend/app/main.py`): register, pull, push and delete an encrypted copy, push tokens | Phase 4 (done), `/ai` routes in Phase 5 |
| Database | **PostgreSQL (via Supabase)** | Stores one encrypted copy per recovery code (`SyncSpace`) and push tokens (`PushDevice`) | Phase 4 (done) |
| Database Migrations | **Prisma ORM** | `backend/prisma/schema.prisma` defines tables. Versioned SQL in `backend/prisma/migrations` | Phase 4 (done) |
| AI/ML Backend | **FastAPI** | Same service, separate `/ai` routes | Phase 5 |
| ML Training | **PyTorch + Scikit-learn + XGBoost** | Cycle prediction and pattern models, trained on Google Colab or Kaggle | Phase 5 |
| Explainable AI | **SHAP** | Shows which of your own inputs changed an estimate | Phase 5 |
| AI Chatbot | **LlamaIndex + ChromaDB** | `POST /v1/ai/ask` answers only from reviewed health cards. Keyword scorer by default; optional LlamaIndex + ChromaDB retriever in an in-memory collection (`AI_RETRIEVER=llamaindex`, `backend/requirements-ai.txt`). Emergency and refusal rules always run first | Phase 5 (built; optional packages installed and tested here) |
| Lab Report Scanning | **PaddleOCR** | `POST /v1/labs/scan` reads a lab report photo into a draft (`requiresConfirmation: true`). The endpoint stores nothing. PaddleOCR is optional (`backend/requirements-ocr.txt`); without it the endpoint returns 503 | Phase 5 (endpoint built; tested with a fake OCR engine in tests and with real PaddleOCR 3.8.0 on Windows CPU on two synthetic sample reports: 15/15 values parsed, 4 non-value lines ignored; no real paper report tested yet) |
| Mobile Application | **React Native + Expo** | One codebase: iOS, Android and web. Expo SDK 59 | Phase 1 |
| Offline Storage | **IndexedDB + SQLite** | IndexedDB on web (`src/lib/storage.ts`, `src/lib/cycle-store.ts`). SQLite through expo-sqlite on iOS and Android (`src/lib/storage.native.ts`, `src/lib/cycle-store.native.ts`) | Phase 1 (settings), Phase 2 (cycles, check-ins) |
| Notifications | **Firebase Cloud Messaging** | Local reminders with expo-notifications (Phase 3). Backend FCM HTTP v1 push on cloud copy updates, Android device token from the Sync screen. The push text has no health data | Phase 3 (local), Phase 4 (push, needs keys and a device test) |
| Regional Languages | **i18next** | English, Bengali and Hindi. Files in `src/i18n/locales` | Phase 1 |
| Healthcare Interoperability | **FHIR + HAPI FHIR** | Doctor report export as a FHIR Bundle, checked against a HAPI FHIR test server | Phase 5 |
| Testing | **Vitest + Playwright + Pytest** | Vitest for shared TypeScript logic. Playwright for web flows (fake sync server). Pytest for FastAPI (`backend/tests`) | Phase 4 (done) |
| Deployment | **Cloudflare + Docker + GitHub Actions** | Web on Cloudflare Pages with `.github/workflows/ci.yml` (checks, backend tests, then deploy on `main`). FastAPI in `backend/Dockerfile`, `render.yaml` for Render free | Web done; backend Docker and Render not yet run live |

## Free hosting and tools

| Tool | Use |
|---|---|
| GitHub | Repo and GitHub Actions |
| Cloudflare | Pages hosting for the web app |
| Supabase | PostgreSQL database |
| Render | Docker host for FastAPI (free plan sleeps when idle) |
| Google Colab / Kaggle | Free notebooks for ML training |
| Docker | Backend container |
| Postman | API testing |
| Penpot | UI design files |

## Key priorities (built into every phase)

- **Accessibility (WCAG 2.2 AA):** text at least 16px, body 18px, tap targets 48px, easy mode, visible focus, labels on every icon.
- **Privacy and security:** data stays on the phone by default. The PIN is hashed with a random salt. No ads, no tracking.
- **Offline support:** the app opens and works without internet. Local database is the source of truth.
- **Regional language support:** i18next with English, Bengali and Hindi. Machine translation is labelled.
- **Healthcare safety:** no diagnosis, no birth control claims. Warning signs point to a doctor.

## Build phases

1. **Phase 1 (done):** Expo SDK 59 app, design tokens, three-tab shell (Today, Calendar, More), onboarding, languages, easy mode, PIN lock, IndexedDB / SQLite settings storage, Vitest tests.
2. **Phase 2 (done):** SQLite / IndexedDB cycle and check-in tables, period logging from the Calendar, Today check-in, next-period prediction, encrypted backup and restore (AES-256-GCM + PBKDF2-SHA256).
3. **Phase 3 (done):** local reminders (expo-notifications on phones, browser notifications on web), doctor report, warning signs, share a signal, learn cards.
4. **Phase 4 (done, with live setup left):** FastAPI + Prisma + Supabase PostgreSQL schema in `backend/`, Dockerfile and `render.yaml`, sync with a recovery code (encrypt on the phone first, phone is the source of truth), FCM push (HTTP v1, Android token). GitHub Actions runs Pytest too. A live Supabase database, Render deploy and FCM project still need accounts and keys.
5. **Phase 5 (in progress):** FastAPI AI routes: `/v1/ai/ask` (keyword + optional LlamaIndex + ChromaDB retriever), `/v1/labs/scan` (PaddleOCR optional, tested with paddleocr 3.8.0 + paddlepaddle 3.3.1 on Windows CPU; line-level results in `README.md`), FHIR R4 export (client side). Still open: ML training, SHAP, a lab scan app screen, a real paper lab report test.
