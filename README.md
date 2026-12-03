# Cynbit Smart Project Discovery   ----   live demo : https://cynbit-smart-project-discovery.onrender.com

An independent full-stack prototype demonstrating how **Cynbit Technologies** (`https://cynbit.in`) can turn unstructured contact inquiries into guided project discovery briefs mapped to Cynbit's real service suites.

> **Scope Note:** This is an independent prototype built by **Ravindra Kumar** for the Cynbit Technologies Phase 2 Full Stack Developer Intern assessment. It does **not** modify Cynbit's production site and assumes no access to Cynbit's repository, analytics, or CRM.

- **GitHub Repository:** `https://github.com/Ravibbk/cynbit-smart-project-discovery`
- **Live Deployed URL:** *Pending Phase 7 Render deployment (will be verified and linked once deployed).*

---

## Problem Statement

An empirical audit of `https://cynbit.in` ([docs/audit.md](./docs/audit.md)) found that primary CTAs (`"Start discovery"`) direct visitors to `/contact` (`"The Blueprint."`), which promises a *"tailored strategic overview"* before connecting—yet presents only 5 flat fields (`Full Name`, `Email Address`, optional `Company`, optional `Industry`, `Your Message`) with:
- Unassociated form labels (`5` flagged in Chrome DevTools on `/contact`), missing `autocomplete` attributes, and native-only HTML5 validation.
- No guided goal, existing-system, or timeline intake for non-technical visitors who understand their business problem but not Cynbit's service terminology (`LLM Automation`, `Legacy Migration`, `Technical SEO`, `CRM Automation`).
- Responsive defects on `768px`/`375px` (`cynbit.in` mobile menu drawer obscures its close button; `375px` sticky bottom nav overlaps `"View work"` on `/`) and mobile Lighthouse Performance **43** (`LCP 8.1 s`, `1,120 KiB` icon font).

## Improvement Built

**Cynbit Smart Project Discovery** replaces a raw message box with:
1. A focused **entry landing page (`/`)** explaining Cynbit's six capability suites in plain business terms.
2. A **4-step guided discovery workflow (`/discover`)**: `Goal` → `Problem` → `Situation` → `Contact`, preserving answers on `Back`, moving keyboard focus to each step heading, and displaying a structured brief immediately on completion.
3. A **hybrid recommendation & brief engine**: deterministic Layer 1 rule mapping (`server/src/config/capabilities.js`) paired with Layer 2 Gemini structured JSON generation (`@google/genai` + Zod validation + 10s timeout + automatic Layer 1 fallback).
4. **MongoDB persistence & protected Team Triage (`/admin`)**: status workflow (`new`, `reviewing`, `contacted`, `closed`), search/filter/pagination, and formula-safe CSV export.
5. **Accessible, lightweight frontend**: WCAG AA contrast, `44px+` touch targets, `16px` mobile inputs, working mobile drawer `Close` button, route lazy-loading, and Lucide SVG icons.

---

## Architecture Diagram

```text
Browser (React 19 + Vite + Tailwind v4)
  ├── /            Landing entry & capability overview
  ├── /discover    Lazy-loaded 4-step React Hook Form + Zod wizard
  └── /admin       Lazy-loaded Team Triage dashboard
        │
        │ Same-origin REST (/api/*)
        ▼
Express 5 Server (Helmet CSP, 32 KB limit, rate limiting, Zod validation)
  ├── POST /api/discovery
  │     ├── Honeypot + Idempotency / 60s duplicate guard
  │     ├── Layer 1: Deterministic Goal + Keyword Scoring -> Fallback Brief
  │     ├── Layer 2: GeminiBriefProvider (@google/genai, GEMINI_MODEL, 10s timeout, Zod)
  │     └── Saves DiscoveryRequest -> MongoDB Atlas (Mongoose)
  ├── GET  /api/health
  └── /api/admin/* (constant-time ADMIN_PASSWORD + HMAC-SHA256 Bearer token)
```

---

## Tech Stack & Reasons

| Layer | Choice | Reason |
|---|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 | Fast builds, route code-splitting via `React.lazy`, minimal runtime weight (`89 kB` gzip core bundle). |
| **Forms & Validation** | React Hook Form + Zod (client & server) | Shared validation constraints, `aria-live` step errors, zero re-render lag on character counters. |
| **Icons** | `lucide-react` | Tree-shaken inline SVGs instead of a `1.12 MB` icon font. |
| **Backend** | Node.js 22 + Express 5 | Serves both `/api/*` and `client/dist` from one origin on Render (no CORS complexity). |
| **Database** | MongoDB + Mongoose | Flexible document storage for structured briefs (`brief` subdocument) + indexed query/status filtering. |
| **AI Layer** | `@google/genai` (`GEMINI_MODEL` env var) | Official Node.js SDK supporting strict `responseMimeType: "application/json"` and `responseSchema`, wrapped behind a provider interface with deterministic fallback. |
| **Testing** | Vitest, Supertest, `mongodb-memory-server`, Playwright | Full unit, API integration, and real-browser E2E coverage across desktop and mobile. |

---

## Local Setup

```bash
# 1. Clone and install dependencies
git clone https://github.com/Ravibbk/cynbit-smart-project-discovery.git
cd cynbit-smart-project-discovery
npm ci

# 2. Configure environment variables (copy template and fill values)
cp .env.example .env

# 3. Start development servers (Express :3000 + Vite :5173)
npm run dev

# Or run production build locally from Express
npm run build
npm start
```

### Environment Variables (Names Only)

Defined and validated at startup in `server/src/config/env.js`:
- `MONGODB_URI`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`
- `NODE_ENV`
- `PORT`

---

## API Overview & Data Model

### Endpoints
- `GET /api/health` — Returns server uptime and MongoDB connection status (`200` / `503`).
- `POST /api/discovery` — Validates payload, checks honeypot & idempotency key, runs hybrid brief engine, persists `DiscoveryRequest`, returns `201` `{ id, recommendedService, brief, aiGenerated, createdAt }`.
- `POST /api/admin/login` — Verifies `ADMIN_PASSWORD` in constant time (`crypto.timingSafeEqual`) and returns signed HMAC bearer token.
- `GET /api/admin/requests` — Protected; supports `search`, `status`, `page`, `limit`.
- `PATCH /api/admin/requests/:id` — Protected; updates `status` (`new` | `reviewing` | `contacted` | `closed`).
- `GET /api/admin/requests/export` — Protected; exports filtered records as CSV with spreadsheet formula neutralization.

### `DiscoveryRequest` Schema
`name`, `email`, `company`, `phone`, `goal`, `description`, `existingSystem { hasExistingSystem, details }`, `timeline`, `companySize`, `recommendedService`, `brief { summary, recommendedService, reasoning, suggestedApproach[], nextStep }`, `aiGenerated`, `status`, `idempotencyKey`, `createdAt`, `updatedAt`.  
Indexes: `{ createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ email: 1, createdAt: -1 }`, `{ idempotencyKey: 1 }` (`unique, sparse`).

---

## Testing & Verification

```bash
npm run lint       # ESLint across client and server
npm run build      # Vite production build
npm test           # Vitest unit + Supertest API tests (23 tests)
npm run test:e2e   # Playwright desktop (1440px) & mobile (375px) flow tests
```

See [docs/qa.md](./docs/qa.md) for the full manual + automated QA checklist and Lighthouse scores.

---

## Deployment Notes (Render Free Tier)

Configured in [`render.yaml`](./render.yaml) as a single Node web service (`npm ci && npm run build` → `npm start`, health check `/api/health`).

> **Free-Tier Cold Start Note:** Render free web services spin down after inactivity, so the first request after idle periods may take **30–60 seconds**. Before sharing or evaluating the live URL, hit `GET /api/health` once to warm up the instance.

---

## Design Decisions, Trade-offs & Future Improvements

- **Hybrid rules + AI vs. pure LLM:** Ensures predictable capability categories and uninterrupted completion when AI keys fail or time out.
- **Single shared admin password:** Intentional simplicity for a single-team triage prototype; easily upgraded to SSO/RBAC later.
- **Realistic future improvements:** Transactional email confirmations, CRM webhook delivery (HubSpot/Zoho), async background enrichment for high volume, and per-reviewer audit logs.

---

## Screenshots (Real Running Prototype)

### Landing Entry (`1440×900`)
![Landing page](./docs/screenshots/landing-desktop.png)

### Mobile Discovery Flow (`375×812`)
![Mobile discovery](./docs/screenshots/discover-mobile-375.png)

### Generated Structured Project Brief
![Project brief result](./docs/screenshots/brief-result.png)

### Protected Team Triage Dashboard (`/admin`)
![Admin triage dashboard](./docs/screenshots/admin-dashboard.png)
