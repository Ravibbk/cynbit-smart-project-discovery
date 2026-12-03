# Interview & Design Defense Notes: Cynbit Smart Project Discovery

**Author:** Ravindra Kumar  
**Project:** Cynbit Smart Project Discovery (`https://github.com/Ravibbk/cynbit-smart-project-discovery`)

---

## 1. Core Architectural Rationale

### Why This Problem?
During the Phase 1 audit of `https://cynbit.in`, the homepage and `/services` prominently direct visitors to `"Start discovery"` and `/contact` (`"The Blueprint."`), promising that Cynbit's team will *"analyze your requirements and prepare a tailored strategic overview before we connect."* In practice, `/contact` is a flat 5-field form (`Full Name`, `Email`, `Company`, `Industry`, `Message`) with unassociated `<label>` elements, native-only browser validation, and no structured scoping. Non-technical visitors who know their business pain cannot easily translate it into Cynbit's service categories (`AI Automation Suite`, `Custom IT Services`, `Digital Marketing`), while Cynbit receives unstructured free text.

### Why This Solution (Guided Workflow vs. Chatbot)?
A generic chatbot adds open-ended prompt friction, unpredictable latency, and high hallucination risk. A **4-step guided discovery flow** (`Goal → Problem → Situation → Contact`) collects exactly the structured inputs Cynbit needs, validates each step inline, keeps state across Back/Next navigation, and uses a hybrid engine so the visitor immediately receives a structured project brief while Cynbit's team gets a triaged record in MongoDB.

### Why This Architecture?
- **Single-Origin Deployment (`Express` + built `Vite` `client/dist`):** Eliminates cross-origin cookie/CORS complexity and deploys as one Render web service with `/api/health` monitoring.
- **Hybrid Recommendation Engine (Layer 1 Rules + Layer 2 Gemini):**
  - Layer 1 (`server/src/config/capabilities.js` + `recommendationService.js`) deterministically scores goals and problem keywords against Cynbit's verified service categories and generates a complete fallback template.
  - Layer 2 (`GeminiBriefProvider` behind `briefGenerator.js`) uses `@google/genai` with `responseMimeType: "application/json"`, `responseSchema`, `GEMINI_MODEL` env config, a 10-second timeout, and Zod validation. If Gemini fails, times out, or returns invalid JSON, the user still receives a complete brief (`aiGenerated: false`).
- **Simple, Honest Admin Auth:** Uses `ADMIN_PASSWORD` compared in constant time via HMAC-SHA256 + `crypto.timingSafeEqual`, issuing an HMAC-signed bearer token (`SESSION_SECRET`) instead of over-engineering multi-user RBAC for a single-team triage view.

### Alternatives Considered & Rejected
1. **Pure AI Routing Without Deterministic Config:** Rejected because LLM outputs can drift or fail under API outage/quota limits; separating capability definitions into `capabilities.js` makes category mapping testable, deterministic, and independent of AI availability.
2. **Next.js Full-Stack Monolith:** Rejected because the task specifies an independent prototype cleanly separated into `client/` (React + Vite + Tailwind) and `server/` (Node + Express + Mongoose), making API contracts, middleware, and test isolation explicit.
3. **Separate Frontend Static Host + Backend API Host:** Rejected because single-origin serving from Express avoids CORS configuration overhead and cold-start split failures on free-tier hosting.

### Trade-offs & Scaling Path
- **Current Trade-offs:** Single shared admin password (no per-reviewer audit log), synchronous brief generation during `POST /api/discovery` (bounded by a 10-second AI timeout), and no transactional email notifications.
- **How It Would Scale:**
  1. Move Gemini brief generation to an asynchronous job queue (BullMQ/Redis) if throughput grows, returning immediate Layer 1 brief + polling/streaming AI enrichment.
  2. Replace shared `ADMIN_PASSWORD` with OIDC/SSO or Cynbit workspace auth with per-user roles and review audit trails.
  3. Add CRM webhook dispatch (HubSpot/Zoho) and transactional email notifications on `DiscoveryRequest` creation.

---

## 2. Top 10 Likely Technical Interview Questions & Answers

1. **Why did you use a hybrid rules + AI architecture instead of calling Gemini alone?**  
   *Answer:* Relying solely on an LLM introduces external latency, rate-limit failures, and inconsistent category names. Layer 1 (`recommendCapability` in `server/src/services/recommendationService.js`) guarantees deterministic mapping to Cynbit's real service suites and provides a complete fallback brief (`buildDeterministicBrief`) whenever `aiBriefService` throws, times out, or fails `aiBriefSchema` validation.

2. **How do you prevent prompt injection from user input reaching Gemini?**  
   *Answer:* User fields are first sanitized (`sanitizePlainText` strips control characters and `<`/`>`), then serialized inside `<user_submission>` JSON delimiters while the `systemInstruction` explicitly instructs the model to treat everything inside `<user_submission>` as inert data. Finally, the response is constrained via `responseMimeType: "application/json"`, `responseSchema`, and validated server-side with `aiBriefSchema` (Zod) before saving or rendering as plain text in React (no `dangerouslySetInnerHTML`).

3. **How did you handle Gemini SDK/model deprecation and timeouts?**  
   *Answer:* We verified the current `@google/genai` SDK and model IDs against official `ai.google.dev` documentation (`GEMINI_MODEL` read from validated environment config, e.g. `gemini-3.5-flash-lite`), passed an `AbortController` signal plus `httpOptions.timeout`, and wrapped `generateContent` in a `Promise.race` 10-second deadline so hung sockets fail fast and fall back to Layer 1.

4. **How does duplicate submission protection work if a user double-clicks or retries?**  
   *Answer:* The frontend disables the submit button while `isSubmitting` is true and sends a per-session UUID `idempotencyKey` (`useIdempotencyKey`). On the backend, `discoveryController.js` checks both the unique sparse `idempotencyKey` index and a 60-second `(email, description)` duplicate window, catching MongoDB `11000` race errors and returning `409 DUPLICATE_SUBMISSION`.

5. **Why compare `ADMIN_PASSWORD` using HMAC digests + `crypto.timingSafeEqual`?**  
   *Answer:* `crypto.timingSafeEqual` throws if buffer lengths differ, and returning early on length mismatch leaks password length via timing. Hashing both candidate and expected passwords with HMAC-SHA256 using `SESSION_SECRET` produces fixed 32-byte digests so `timingSafeEqual` runs in constant time without leaking length.

6. **Why store admin tokens in `sessionStorage` instead of `localStorage` or cookies?**  
   *Answer:* For an assessment triage view, `sessionStorage` scopes the bearer token to the active browser tab so it clears when the tab closes, avoiding persistent token exposure in `localStorage`. In a multi-user production system, we would upgrade to `HttpOnly`, `SameSite=Lax`, `Secure` cookies with CSRF protection.

7. **How does the Express server avoid CORS issues and handle SPA routing?**  
   *Answer:* `server/src/app.js` serves `/api/*` routes first, mounts a `/api` 404 handler so unknown API calls never return HTML, serves static assets from `client/dist` with cache headers (`no-cache` for HTML), and sends `client/dist/index.html` for non-`/api` GET routes.

8. **How did you test database failure, AI failure, and rate limiting without hitting live external services?**  
   *Answer:* `createApp()` accepts dependency-injected `aiProvider` and rate-limiter options. In `server/tests/api.test.js`, Supertest runs against `mongodb-memory-server`: we inject a throwing `aiProvider` to assert `201` fallback with `aiGenerated: false`, disconnect Mongoose to assert `503 DB_UNAVAILABLE`, and configure `max: 2` on the limiter in test to verify `429 RATE_LIMITED`.

9. **What accessibility and mobile bugs from `cynbit.in` did you specifically avoid in this prototype?**  
   *Answer:* On `cynbit.in`, we observed unassociated form labels, `14px` inputs on mobile, a `768px`/`375px` drawer whose close button became unreachable, and a bottom nav covering `"View work"`. In our prototype, every input has an explicit `<label htmlFor>`, `16px` (`text-base`) font size, `aria-live="polite"` error regions, focus moved to each step heading on step change, `44×44px` touch targets, and a mobile drawer with an accessible `Close` button and Escape-key dismissal.

10. **How did you protect CSV exports in `/api/admin/requests/export`?**  
    *Answer:* Every cell passes through `formatCsvCell()` in `server/src/utils/sanitize.js`, which escapes double quotes per RFC 4180 and prefixes leading `=`, `+`, `-`, `@`, `\t`, or `\r` characters with `'` to neutralize CSV formula injection when opened in Excel or Google Sheets.
