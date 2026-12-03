# Technical Report: Cynbit Smart Project Discovery

**Candidate:** Ravindra Kumar (`https://github.com/Ravibbk/cynbit-smart-project-discovery`)  
**Live Deployment:** `https://cynbit-smart-project-discovery.onrender.com`  
**Role:** Full Stack Developer Intern — Phase 2 Technical Assessment  
**Date:** December 3, 2026  

---

## 1. Executive Summary

This report documents the independent UX and technical audit of Cynbit Technologies' public website (`https://cynbit.in`) and the design, implementation, and verification of **Cynbit Smart Project Discovery**—a full-stack guided discovery workflow built with React, Vite, Tailwind CSS, Express, MongoDB, and the Google Gemini API.

The audit established that Cynbit's highest-impact conversion gap lies between its prominent `"Start discovery"` call-to-action and `/contact` (`"The Blueprint."`), where visitors encounter an unguided 5-field text form despite the page promising a *"tailored strategic overview."* The prototype replaces that friction with a 4-step guided intake (`Goal` → `Problem` → `Situation` → `Contact`), a hybrid deterministic + AI brief engine with guaranteed fallback, MongoDB persistence, and a protected team triage interface—while eliminating the mobile navigation, form accessibility, and asset-weight defects observed on the live site.

---

## 2. Existing Website Analysis (Verified Evidence)

All findings were collected directly from `https://cynbit.in` on December 3, 2026 across 15 live routes (`1440×900`, `768×1024`, `375×812`) using Chrome DevTools MCP and Lighthouse CLI ([docs/audit.md](./audit.md)).

### 2.1 User Experience Observations
- **Dual-Audience Split:** The homepage promotes B2B software/AI engineering alongside the BitElevate 60-day student internship (`/bitelevate`), while the top-nav `"JOIN US"` button opens a newsletter modal (`"THE ARCHITECT'S DIGEST."`) rather than onboarding or project contact.
- **Technical Jargon Gap:** `/services` lists capabilities such as `LLM AUTOMATION`, `AI STACK INTEGRATION`, `BACKEND SYSTEMS`, `LEGACY MIGRATION`, and `CRM AUTOMATION`, and links every suite to generic `"INQUIRE"` buttons that drop service context on `/contact`.
- **Unguided `/contact` Flow:** `/contact` (`"The Blueprint."`) offers only `FULL NAME`, `EMAIL ADDRESS`, optional `COMPANY`, optional `INDUSTRY`, and `YOUR MESSAGE`, with native browser tooltips only and no guided problem framing, timeline, or capability recommendation.
- **Mobile/Tablet Drawer Defect:** At `768×1024` and `375×812`, opening the hamburger menu covers the fixed header and renders the `close` (`×`) button unreachable; at `375px`, the sticky bottom nav floats above the open drawer and partially obscures the hero `"View work"` CTA.

### 2.2 Technical & Lighthouse Baseline (`https://cynbit.in/`)
- **Stack:** Next.js App Router (`nginx/1.24.0`), Tailwind CSS v4.2.4, `Plus Jakarta Sans`, `Manrope`, Google Material Symbols Outlined, GTM/GA4 (`G-LK6CQWCWX0`).
- **Lighthouse Desktop:** Performance **59**, Accessibility **86**, Best Practices **100**, SEO **92** (`robots.txt` invalid) | FCP `2.6 s`, LCP `4.8 s`, CLS `0.007`, TBT `0 ms`, Speed Index `6.8 s`, Total Size `1,718 KiB`.
- **Lighthouse Mobile:** Performance **43**, Accessibility **82**, Best Practices **96**, SEO **100** | FCP `3.2 s`, LCP `8.1 s`, CLS `0.013`, TBT `670 ms`, Speed Index `12.9 s`, Total Size `1,707 KiB`.
- **Primary Bottlenecks:** `1,120 KiB` Material Symbols Outlined font (65% of page weight), render-blocking CSS/font chains without `<link rel="preconnect">`, `44–48` requests served over `http/1.1`, `730–770 ms` document TTFB, `196 KiB` GTM blocking mobile main thread (`390 ms`), unassociated form `<label>`s (`5` on `/contact`, up to `24` on `/internship`), `14px` mobile inputs, and nested `<main>` / `<a><button>` semantics.

---

## 3. Problem Statement

Non-technical business visitors arriving at `https://cynbit.in` understand their operational bottlenecks (manual ticket triage, disconnected CRM/spreadsheets, legacy outages) better than Cynbit's internal engineering vocabulary. Because `/contact` provides neither guided qualification nor immediate capability alignment—and exhibits accessibility and mobile usability friction—both visitor clarity and inbound lead structure suffer.

---

## 4. Proposed Solution

**Cynbit Smart Project Discovery** introduces an interactive, structured discovery module rather than an open-ended chatbot or static contact box:
1. Plain-language entry landing page (`/`) translating Cynbit's verified capabilities into everyday business problems.
2. Accessible 4-step wizard (`/discover`) capturing Goal, Problem description (`30–1000` chars), Setup/Situation, and Work Contact.
3. Hybrid recommendation engine combining deterministic capability rules with Gemini structured brief generation and automatic fallback.
4. Persistent MongoDB storage and an authenticated `/admin` triage dashboard with search, filtering, status transitions, and CSV export.

---

## 5. User Flow

1. **Entry (`/`):** Plain invitation (*"Tell us what you're trying to solve."*) leads via `"Start project discovery"` into `/discover`.
2. **Step 1 — Goal:** Single selection across 8 concrete goals (`build_product`, `add_ai`, `automate_process`, `modernize_system`, `cloud_scaling`, `grow_presence`, `connect_systems`, `not_sure`).
3. **Step 2 — Problem:** Free-text description with live `0 / 1000` character counter and 30-character minimum validation.
4. **Step 3 — Situation:** Existing system (`yes`/`no` + optional stack notes), company size, and expected timeline.
5. **Step 4 — Contact:** Full name, work email, company, optional phone, hidden honeypot (`website`), and per-session `idempotencyKey`.
6. **Result Screen:** Displays recommended Cynbit capability, summary, reasoning, 3–5 numbered approach steps, next step, reference ID, confirmation that Cynbit's team will review it (without fabricated SLA promises), and `"Start over"`.

All form answers persist when navigating `Back`/`Next`, and keyboard focus moves programmatically to the new step heading on every transition.

---

## 6. Technical Architecture

```text
[Client SPA: React 19 + Vite 6 + Tailwind v4]
  ├── / (LandingPage)
  ├── /discover (lazy DiscoveryPage -> DiscoveryFlow + BriefResult)
  └── /admin (lazy AdminPage)
         │
         ▼  Same-origin HTTP/JSON (/api/*)
[Express 5 API + Static Host]
  ├── Security: Helmet CSP, 32 KB JSON cap, express-rate-limit, Zod validation
  ├── /api/discovery -> Hybrid Engine (Layer 1 Rules + Layer 2 @google/genai)
  ├── /api/admin/*   -> HMAC-SHA256 Bearer Token + timingSafeEqual
  └── /api/health    -> Server & Mongoose readiness check
         │
         ▼
[MongoDB Atlas / Mongoose DiscoveryRequest Collection]
```

Serving `client/dist` directly from Express creates a single deployable Render web service with zero cross-origin configuration overhead.

---

## 7. Technology Selection & Alternatives Rejected

- **React + Vite + Tailwind CSS v4 (vs. Next.js):** Chosen for explicit client/server decoupling in an independent prototype, instant Vite builds (`3.38 s`), and small gzipped bundles (`89.09 kB` core + lazy route chunks).
- **Deterministic Rules + Gemini Hybrid (vs. AI-Only Routing):** Pure LLM classification risks category drift, prompt injection, and hard failures when keys expire or hit quotas. Maintaining `server/src/config/capabilities.js` keeps capability names aligned with `cynbit.in/services` and guarantees a complete fallback brief.
- **`@google/genai` SDK (vs. legacy `@google/generative-ai`):** Verified against `ai.google.dev` documentation (`ai.models.generateContent` with `responseMimeType: "application/json"`, `responseSchema`, `systemInstruction`, and `GEMINI_MODEL` read from environment configuration).
- **HMAC-Signed Bearer Session with `ADMIN_PASSWORD` (vs. full RBAC/JWT user database):** Avoids over-engineering registration/password-reset flows for a single-team triage prototype while preserving constant-time verification.

---

## 8. Implementation

Built incrementally across 30+ Conventional Commits:
- **Backend (`server/src/`):** Startup env validation (`config/env.js`), Mongoose connection (`config/db.js`), `DiscoveryRequest` schema with 4 indexes (`models/DiscoveryRequest.js`), deterministic scoring & templates (`config/capabilities.js`, `services/recommendationService.js`), Gemini provider & fallback orchestrator (`services/aiBriefService.js`, `services/briefGenerator.js`), controllers, rate limiters, and error middleware.
- **Frontend (`client/src/`):** Accessible layout with working mobile drawer (`components/Layout.jsx`), React Hook Form + Zod schema (`utils/discoverySchema.js`), `fetch` API wrapper (`services/api.js`), 4-step wizard (`components/discovery/DiscoveryFlow.jsx`), result view (`components/discovery/BriefResult.jsx`), and admin triage (`pages/AdminPage.jsx`).

---

## 9. Reliability & Security

- **Server-Side Validation & Sanitization:** Every API payload is parsed with Zod; `sanitizePlainText` strips ASCII control characters and `<`/`>` tags; React renders plain text only (never HTML from AI output).
- **AI Isolation & Resilience:** User text is wrapped in `<user_submission>` JSON delimiters under a prompt-injection-resistant `systemInstruction`. A `10,000 ms` `AbortController` + `Promise.race` deadline bounds latency; any error, timeout, or invalid JSON triggers silent fallback to Layer 1 (`aiGenerated: false`).
- **Abuse & Duplicate Protection:** `helmet` security headers, `32kb` JSON limit, `express-rate-limit` on `/api/discovery` and `/api/admin/login`, hidden `website` honeypot field, button disable during submit, unique sparse `idempotencyKey` index, and 60-second `(email, description)` duplicate check.
- **Secrets & Error Handling:** All 7 env vars (`MONGODB_URI`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `NODE_ENV`, `PORT`) are validated at startup; `.env` is gitignored; error middleware strips stack traces and avoids logging PII.
- **CSV Safety:** `formatCsvCell()` neutralizes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters to prevent spreadsheet formula injection.

---

## 10. Testing Actually Performed

All checks below were executed against the codebase (`docs/qa.md`):
- **ESLint (`npm run lint`):** Passed (`0` errors, `0` warnings).
- **Production Build (`npm run build`):** Passed in `3.38 s`.
- **Vitest Unit Tests (`15/15` passed):** Input/env validation, CSV formula neutralization, deterministic capability mapping, Gemini schema parsing, malformed JSON handling, and timeout fallback.
- **Supertest + `MongoMemoryServer` API Tests (`8/8` passed):** `/api/health` (`200` and `503`), `POST /api/discovery` (`201` AI, `201` fallback, `400` validation/honeypot, `409` duplicate, `429` rate limit, `503` DB down), and `/api/admin/*` auth, filtering, status update, and CSV export.
- **Live Gemini SDK Fallback Check:** Invoked `GeminiBriefProvider` against `generativelanguage.googleapis.com` with `'deliberately-invalid-key'`; verified `API_KEY_INVALID` was caught cleanly and returned `aiGenerated: false` with a 4-point `AI Automation Suite` brief.
- **Playwright E2E (`2/2` passed):** Full flow + Back persistence + step focus + mobile drawer + `/admin` verification at `1440×900` and `375×812` with zero console errors.
- **Microsoft Edge Cross-Browser QA (`9/9` checks passed):** Verified `320px`/`768px` overflow, empty/invalid errors, simulated `503` retry banner, 700ms throttled loading indicator, `"Start over"`, and `/admin` persistence.
- **Live Render & MongoDB Atlas Verification (`https://cynbit-smart-project-discovery.onrender.com`):** Clean browser session confirmed `GET /api/health` (`200 OK`, `dbConnected: true` after `23.4 s` free-tier cold start), full 4-step live submission returning `201 Created` (`id: 6b1191b2784fe289149782ff`, `recommendedService: "CRM & Workflow Automation"`, `aiGenerated: true`), `375px` mobile zero overflow with working drawer `Close`, and `0` console errors.

---

## 11. Results (Measured Before vs. Prototype)

> **Scope Caveat:** `https://cynbit.in/` is a multi-section marketing homepage with third-party analytics (`GTM`), whereas `https://cynbit-smart-project-discovery.onrender.com/` is a focused single-page application. Scores are not directly equivalent site-to-site, but demonstrate the measurable impact of removing the `1.12 MB` icon font, fixing accessibility semantics, and lazy-loading routes.

| Metric | `https://cynbit.in/` (Desktop / Mobile) | Live Render Prototype (Desktop / Mobile) |
|---|---|---|
| **Performance** | `59` / `43` | **`92` / `96`** |
| **Accessibility** | `86` / `82` | **`100` / `100`** |
| **Best Practices** | `100` / `96` | **`100` / `100`** |
| **SEO** | `92` / `100` | **`100` / `100`** |
| **LCP** | `4.8 s` / `8.1 s` | **`1.2 s` / `2.2 s`** |
| **TBT** | `0 ms` / `670 ms` | **`0 ms` / `10 ms`** |
| **CLS** | `0.007` / `0.013` | `0.02` / `0` |
| **Total Page Weight** | `1,718 KiB` / `1,707 KiB` | **`149 KiB` / `149 KiB`** |

---

## 12. Honest Limitations

1. **Independent Prototype:** Built without access to Cynbit's internal CRM, email servers, or production repository.
2. **No Email Dispatch:** Briefs are stored in MongoDB and displayed immediately to the visitor/admin UI, but no confirmation email is sent.
3. **Single-Password Admin Auth:** Appropriate for an evaluation prototype; production use would require per-user accounts/SSO and audit logs.
4. **Free-Tier Cold Starts:** Render free services sleep when idle, causing initial requests to take 30–60 seconds.

---

## 13. Future Improvements

- Asynchronous CRM/webhook delivery (e.g., HubSpot/Zoho) and transactional brief emails.
- Admin notes, reviewer assignment, and team SSO authentication.
- Embedding this discovery stepper directly onto Cynbit's `/contact` and `/services` `"INQUIRE"` buttons with pre-selected goal state.

---

## 14. Conclusion

**Cynbit Smart Project Discovery** addresses the highest-priority gap uncovered in the Phase 1 audit by converting an unguided 5-field inquiry form into a fast, accessible, resilient 4-step workflow. Every architectural choice—deterministic capability rules, schema-validated Gemini enrichment with automatic fallback, single-origin Express/Vite deployment, and clean automated test coverage—prioritizes reliability and real user clarity over complexity.
