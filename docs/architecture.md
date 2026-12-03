# Phase 3 Product & Technical Specification: Cynbit Smart Project Discovery

**Author:** Ravindra Kumar  
**Date:** December 3, 2026  
**Target Capability:** Guided Project Discovery & Hybrid Recommendation Prototype (inspired by `https://cynbit.in`)

---

## 1. Product Goal & Design Direction

### 1.1 Problem Addressed
As verified in [audit.md](./audit.md), `https://cynbit.in` routes primary CTAs (`"Start discovery"`) to `/contact` (`"The Blueprint."`), which promises a *"tailored strategic overview"* but offers only 5 unguided text fields (`Full Name`, `Email`, `Company`, `Industry`, `Message`) with unassociated `<label>`s and native-only HTML5 validation. Non-technical visitors who know their business problem cannot tell which Cynbit suite fits (`AI Automation Suite`, `Custom IT Services`, `Digital Marketing`), and mobile users experience drawer close-button occlusion and bottom-nav CTA overlap at `375px`–`768px`.

### 1.2 Solution Summary
**Cynbit Smart Project Discovery** is a standalone full-stack prototype demonstrating how Cynbit could replace raw inquiry friction with a fast, accessible, 4-step guided intake that outputs a structured project brief and stores qualified leads for team triage.

### 1.3 Visual & UX Direction
- **Palette (derived from `cynbit.in` CSS tokens):**
  - Surface background: `#f7fafa` (`--color-surface`)
  - Elevated card surface: `#ffffff` with `#bdc9ca` subtle hairline borders
  - Primary foreground ink: `#181c1d` (`--color-on-surface`), muted secondary `#4a5557` (WCAG AA compliant ≥ 4.5:1)
  - Primary brand teal: `#006067` (`--color-primary`, hover `#004b51`, white `#ffffff` text)
  - Warm accent pill: `#ffddb3` (`--color-tertiary-fixed`) with `#291800` text
- **Typography:** `Plus Jakarta Sans` (headings) + `Manrope` (body, minimum `16px` on form inputs to prevent mobile iOS zoom).
- **Iconography & Performance:** Tree-shaken `lucide-react` SVG icons instead of the `1,120 KiB` icon font; lazy-loaded `/discover` and `/admin` routes; zero decorative blobs, glassmorphism, or emoji icons.
- **Accessibility & Mobile Fixes Built In:**
  - Responsive header with working mobile/tablet drawer and an explicit, reachable `Close` button (`44×44px` minimum touch target).
  - No sticky bottom nav overlapping hero CTAs on `375px`.
  - Programmatic `<label htmlFor>` on every control, `aria-live="polite"` validation feedback, focus moved to the step heading on every step change, keyboard-only operability, and `prefers-reduced-motion` support.

---

## 2. User Flow Specification

### 2.1 Entry Point (`/`)
A focused demo landing page mimicking Cynbit's editorial rhythm, featuring:
- Concrete hero invitation: *"Tell us what you're trying to solve."* with a primary `"Start project discovery"` button navigating to `/discover`.
- Brief capability overview translating Cynbit's verified `/services` categories into plain business outcomes.
- No fabricated metrics, client testimonials, or Cynbit logos.

### 2.2 Guided 4-Step Discovery Flow (`/discover`, Lazy-Loaded)
State persists across step navigation (`Back` / `Next`) in React Hook Form + component state. Clicking `Next` or `Back` validates the current step (when advancing) and moves keyboard focus to the new step's `<h1>`/`<h2>` heading.

| Step | Heading | Fields & Constraints | Validation Rules |
|---|---|---|---|
| **1. Goal** | `What are you trying to accomplish?` | Single-select radio cards (8 options):<br>• `build_product`: Build a new website or product<br>• `add_ai`: Add AI to an existing product<br>• `automate_process`: Automate a repetitive process<br>• `modernize_system`: Modernize an existing system<br>• `cloud_scaling`: Improve cloud infrastructure or scaling<br>• `grow_presence`: Grow search or digital presence<br>• `connect_systems`: Connect multiple systems<br>• `not_sure`: Not sure yet | Required selection (`goal`). |
| **2. Problem** | `Describe the problem in your own words` | `description` textarea with live character counter (`0 / 1000`), plain placeholder example, clear inline errors. | Required, trimmed length `30–1000` characters. |
| **3. Situation** | `Tell us about your current setup` | • `hasExistingSystem`: `yes` / `no` radio toggle<br>• `existingSystemDetails`: optional text (max 300 chars, e.g., current stack/tools)<br>• `companySize`: `solo`, `2-10`, `11-50`, `51-200`, `200+`<br>• `timeline`: `asap`, `1-3-months`, `3-6-months`, `exploring` | `hasExistingSystem`, `companySize`, and `timeline` required; `existingSystemDetails` optional. |
| **4. Contact** | `Where should we send your brief?` | • `name` (required, 2–100 chars)<br>• `email` (required valid work email)<br>• `company` (required, 2–120 chars)<br>• `phone` (optional, max 30 chars)<br>• Hidden honeypot field (`website`) | Zod schema validation on blur/submit; submit disabled during request; duplicate click prevented via client `idempotencyKey`. |

### 2.3 Result Screen
Displays the generated brief returned by `POST /api/discovery`:
- **Recommended Cynbit Capability** badge + reasoning
- **Project Summary**
- **Suggested Approach** (3–5 concrete bullet points)
- **Recommended Next Step**
- Plain confirmation note: *"Your brief has been saved for the Cynbit team to review."* (no fabricated response-time SLA)
- `"Start over"` button resetting state cleanly.
- Full UI states: loading spinner with accessible status text, inline validation errors, network/server error state with `"Try again"` preserving form values, and silent fallback when `aiGenerated: false` (since the brief remains complete).

---

## 3. Hybrid Recommendation & Brief Engine

```
User Payload ─▶ Zod Validation + Sanitization + Honeypot + Idempotency Check
                      │
                      ▼
        Layer 1: Deterministic Engine (server/config/capabilities.js)
        - Maps goal + keyword signals + situation -> Cynbit Capability Category
        - Produces guaranteed complete fallback brief
                      │
                      ▼
        Layer 2: AI Brief Generator (server/services/aiBriefService.js)
        - Provider-agnostic interface (briefGenerator.js)
        - @google/genai SDK + GEMINI_MODEL env var + 10s timeout
        - Strict JSON responseSchema + prompt-injection isolation
        - Zod schema validation + HTML stripping
                      │
          ┌───────────┴───────────┐
          │ Valid AI JSON         │ Timeout / API Error / Invalid JSON
          ▼                       ▼
   aiGenerated: true       Fallback to Layer 1 Brief (aiGenerated: false)
          └───────────┬───────────┘
                      ▼
        Save DiscoveryRequest in MongoDB ─▶ Return 201 JSON to client
```

### 3.1 Layer 1 Capability Mapping (`server/config/capabilities.js`)
Mapped strictly to capabilities verified on `https://cynbit.in/services`:
1. **`AI Automation Suite`** *(Autonomous Agents, LLM Automation, AI Voice & Stack Integration)* — primary for `add_ai`, `automate_process`, and AI/LLM/agent/chatbot/RAG/document-parsing keywords.
2. **`Full-Stack Product Engineering`** *(Custom IT Services — Full-Stack Web & SaaS Development)* — primary for `build_product` and MVP/web-app/portal/SaaS/dashboard keywords.
3. **`System Modernization & Backend Architecture`** *(Custom IT Services — Backend Systems & Legacy Migration)* — primary for `modernize_system` and legacy/slow/monolith/refactor/database keywords.
4. **`Cloud Infrastructure & Scaling`** *(Custom IT Services — Cloud Infrastructure)* — primary for `cloud_scaling` and AWS/GCP/Docker/uptime/latency/scaling/CI-CD keywords.
5. **`Digital Marketing & Technical SEO`** *(Digital Marketing — Technical SEO, Performance Ads & Funnel Optimization)* — primary for `grow_presence` and SEO/traffic/ranking/conversion/funnel/ads keywords.
6. **`CRM & Workflow Automation`** *(Digital Marketing & Ops — CRM Automation & System Integration)* — primary for `connect_systems` and CRM/ERP/webhook/API-sync/HubSpot/Zoho/spreadsheet keywords.

When `goal === "not_sure"`, keyword scoring against `description` + `existingSystemDetails` determines the strongest category, defaulting to `Full-Stack Product Engineering` when no strong signal matches.

### 3.2 Layer 2 Gemini Integration (`@google/genai`)
- Verified against official `ai.google.dev` Node.js documentation: uses `@google/genai` (`GoogleGenAI`, `Type`) with `ai.models.generateContent`.
- Reads `GEMINI_MODEL` from validated environment config (default documented in `.env.example`: `gemini-3.5-flash-lite`, easily swappable without code edits).
- Uses `systemInstruction` treating the user submission strictly as inert data wrapped in `<user_submission>` tags (prompt-injection safe).
- Requests `responseMimeType: "application/json"` with `responseSchema` matching `{ summary, recommendedService, reasoning, suggestedApproach, nextStep }`.
- Enforces a `10,000 ms` timeout (`AbortSignal` / `Promise.race`) and validates parsed output with Zod (`suggestedApproach` array of 3–5 strings) plus plain-text sanitization (strips HTML tags; React renders plain text only).

---

## 4. Backend API, Data Model & Security

### 4.1 Endpoints
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns `{ status, dbConnected, uptimeSeconds, timestamp }` (`503` if DB disconnected when required). |
| `POST` | `/api/discovery` | Public (rate-limited) | Validates payload, checks honeypot & idempotency key, runs hybrid engine, persists to MongoDB, returns `201` with brief + `id` + `aiGenerated`. |
| `POST` | `/api/admin/login` | Public (strict rate limit) | Verifies `ADMIN_PASSWORD` with `crypto.timingSafeEqual`, returns HMAC-SHA256 signed bearer token (`SESSION_SECRET`, 8h expiry). |
| `GET` | `/api/admin/requests` | Bearer Token | Paginated list (`page`, `limit`), `status` filter, text `search` across name/email/company/description/recommendedService. |
| `PATCH` | `/api/admin/requests/:id` | Bearer Token | Updates `status` (`new` \| `reviewing` \| `contacted` \| `closed`). |
| `GET` | `/api/admin/requests/export` | Bearer Token | Downloads filtered requests as CSV with CSV-formula-injection neutralization. |

### 4.2 MongoDB Schema (`DiscoveryRequest`)
- Fields: `name`, `email`, `company`, `phone`, `goal`, `description`, `hasExistingSystem`, `existingSystemDetails`, `timeline`, `companySize`, `recommendedService`, `brief` (`{ summary, recommendedService, reasoning, suggestedApproach, nextStep }`), `aiGenerated` (Boolean), `status` (`new` \| `reviewing` \| `contacted` \| `closed`, default `new`), `idempotencyKey` (sparse unique index), `createdAt`, `updatedAt`.
- Indexes: `{ createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ email: 1, createdAt: -1 }`, `{ idempotencyKey: 1 }` (`unique: true, sparse: true`).

### 4.3 Security Controls
- Startup environment validation (`MONGODB_URI`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `NODE_ENV`, `PORT`).
- `helmet` security headers (configured with CSP permitting self + Google Fonts), `express.json({ limit: '32kb' })`, `express-rate-limit` on `/api/discovery` and `/api/admin/login`.
- Server-side Zod validation + control-character/angle-bracket sanitization; silent honeypot trap (`website` field must be empty); duplicate submission protection via `idempotencyKey` + 60-second same-email+description check.
- Safe error middleware returning structured JSON without stack traces or PII logging.

---

## 5. Deployment Architecture

Single Render Web Service (`render.yaml`):
- **Build command:** `npm ci && npm run build` (installs dependencies and builds `client/dist`).
- **Start command:** `npm start` (runs Express server on `PORT`, serving `/api/*` and static `client/dist` with SPA fallback from one origin — zero CORS configuration required in production).
- **Database:** MongoDB Atlas M0 free tier.
- **Health check:** `GET /api/health`.
