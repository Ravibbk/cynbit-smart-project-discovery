# Phase 1 Site Audit: Cynbit Technologies (`https://cynbit.in`)

**Prepared by:** Ravindra Kumar  
**Target Site:** `https://cynbit.in` (independently audited public production site; no access to Cynbit's repository, backend, analytics, or CRM)  
**Audit Date:** December 3, 2026  
**Viewports Tested:** Desktop (`1440×900`), Tablet (`768×1024`), Mobile (`375×812`)  
**Tools Used:** Google Chrome via Chrome DevTools MCP (DOM/accessibility snapshots, CSS computed styles, network/console inspection, performance trace), Lighthouse CLI v12+ (`--preset=desktop` and default mobile).

---

## 1. Executive Summary

Cynbit Technologies (`https://cynbit.in`) is a software solutions, AI automation, and SaaS product company based in Jaipur, Rajasthan (`32/115 Pratap Nagar, Jaipur, Rajasthan 302033`), built with Next.js App Router, Tailwind CSS v4, and `nginx/1.24.0`.

While the site presents strong visual branding and technical ambition, the audit identified three core gaps:
1. **Unguided Conversion & Problem-to-Capability Gap (Highest Business Impact):** Primary CTAs invite visitors to `"Start discovery"` and `/contact` promises `"Our team will analyze your requirements and prepare a tailored strategic overview before we connect."` Yet `/contact` (`"The Blueprint."`) is a generic 5-field contact form (`Full Name`, `Email Address`, optional `Company`, optional `Industry`, `Your Message`) with no guided problem intake, service category matching, timeline, or system-context capture. Visitors who understand their business problem—but not the technical solution—receive zero interactive guidance.
2. **Broken Mobile/Tablet Drawer & Mobile CTA Overlap:** At `768×1024` and `375×812`, opening the hamburger menu covers the fixed header and obscures/disables the `close` (`×`) button; at `375px`, the sticky bottom navigation bar (`HOME`, `SERVICES`, `PRODUCTS`, `BITELEVATE`, `CONTACT`) floats above the open drawer and partially obscures the `"View work"` secondary CTA on `/`.
3. **Mobile Performance & Accessibility Friction:** Mobile Lighthouse Performance scored **43** (`LCP 8.1 s`, `TBT 670 ms`, `Speed Index 12.9 s`), Desktop Performance scored **59** (`LCP 4.8 s`, `Speed Index 6.8 s`), largely driven by a `1,120 KiB` unsubsetted Material Symbols Outlined font, render-blocking CSS/font chains, `http/1.1` delivery across 44–48 requests, and `730–770 ms` document TTFB. Accessibility scored **82** (mobile) / **86** (desktop) due to form inputs missing `<label>` associations (`5` on `/contact`, `4` on `/products`, `8` on `/bitelevate`, `24` on `/internship`), contrast failures, skipped heading levels, and invalid `<ul>` children in the footer.

---

## 2. User Perspective Audit

### 2.1 Site Purpose, Target Audience & Desired Actions
The site serves **two distinct audiences simultaneously** from the homepage and top navigation:
1. **B2B Clients / Decision Makers:** Businesses looking for custom software, AI automation/agents, cloud/backend engineering, or digital marketing/SEO. Desired action: click `"Start discovery"` → submit `/contact` (`"SEND INQUIRY"`), or `"View work"` → `/case-studies`, or schedule a product demo on `/products`.
2. **Students / Early-Career Engineers:** Visitors looking for Cynbit's 60-day remote engineering internship (**BitElevate**, `/bitelevate`, paid ₹1,499 Cashfree enrollment) or university internship application (`/internship`).

### 2.2 5-Second Clarity Check
- **Hero Badge:** `"THE OPTIMISTIC ARCHITECT"`
- **Hero H1:** `"Architecting the future with [rotating phrase]"` (`"AI agents."`, `"Dashboards."`, `"SaaS platforms."`, `"Mobile apps."`, `"Web apps."`, `"Software dev."`, `"IT systems."`)
- **Hero Subtitle & Body:** Clarifies `"Cynbit Technologies: Leading AI Automation and Software Solutions Company in Jaipur, India"` and mentions `"autonomous AI agents, custom software development, and scalable business platforms"`.
- **Assessment:** The visual design and rotating H1 communicate a modern software/AI brand within 5 seconds, *but* the eyebrow (`"THE OPTIMISTIC ARCHITECT"`) and lead-in (`"Architecting the future with..."`) are abstract, and the immediate next major dark section on `/` promotes `"REMOTE SOFTWARE INTERNSHIP — BitElevate."` This dual positioning can dilute B2B buyer focus *(UX assumption based on section hierarchy)*.

### 2.3 Understandability of Service Categories for Non-Technical Visitors
On `/services` (`"Built for Scale Designed for Performance"`), offerings are grouped into three suites:
- **AI AUTOMATION SUITE:** `AUTONOMOUS AGENTS`, `LLM AUTOMATION`, `AI VOICE AGENTS`, `AI STACK INTEGRATION`
- **CUSTOM IT SERVICES:** `FULL-STACK DEV`, `BACKEND SYSTEMS`, `CLOUD INFRASTRUCTURE`, `LEGACY MIGRATION`
- **DIGITAL MARKETING:** `PERFORMANCE ADS`, `TECHNICAL SEO`, `CRM AUTOMATION`, `FUNNEL OPTIMIZATION`

Followed by `"Architectural tech stack."` (`LANGUAGES`, `FRAMEWORKS`, `AI & DATA`, `CLOUD & OPS`, `DATABASES`).
- **Assessment:** Labels like `LLM AUTOMATION`, `AI STACK INTEGRATION`, `BACKEND SYSTEMS`, and `LEGACY MIGRATION` assume technical familiarity. A non-technical founder who knows *"our sales team wastes hours copying leads between spreadsheets and WhatsApp"* or *"our old billing tool crashes when orders spike"* is not helped to map that business pain to `CRM AUTOMATION`, `AI AUTOMATION SUITE`, or `LEGACY MIGRATION` *(UX assumption based on observed terminology)*.

### 2.4 Path from Interest to Contact & Discovery Friction
- **Homepage & `/services` CTAs:** Every service suite card on `/services` has an `"INQUIRE"` button, and hero sections use `"Start discovery"` / `"START DISCOVERY PHASE"` → `/contact`. Clicking `"INQUIRE"` does not pre-select or pass which service suite the visitor was viewing into `/contact`.
- **Top Nav `"JOIN US"` Button Misdirection:** Clicking the prominent primary button `"JOIN US"` in the top navigation opens a newsletter modal (`"THE ARCHITECT'S DIGEST."` / `"Zero Noise. High Strategy."` / `BUSINESS EMAIL` / `"SUBSCRIBE NOW"`) rather than careers, internship, or project onboarding.
- **`/contact` (`"The Blueprint."`) Guidedness:**
  - Copy above the form claims: *"Tell us what you’re building. Our team will analyze your requirements and prepare a tailored strategic overview before we connect."*
  - Actual form fields observed: `FULL NAME` (required), `EMAIL ADDRESS` (required), `COMPANY (OPTIONAL)`, `INDUSTRY (OPTIONAL)`, `YOUR MESSAGE` (required textarea: `"How can we help you architect your next chapter?"`), `"SEND INQUIRY"`.
  - **Friction observed:**
    1. No structured goal selection, problem framing, existing-system context, or timeline field—the burden is 100% on the visitor to know what details Cynbit needs.
    2. No instant feedback, capability recommendation, or structured brief preview—the visitor submits into a black box.
    3. At `1440×900` on `/contact`, the hero section pushes both hero CTAs (`"Write us"`, `"Secure Voice Line"`) and `"The Blueprint."` form completely **below the fold**.
    4. Email inconsistency across the site: footer and `/contact` list `opportunities@cynbit.in`, `/contact` displays `opportunities@cynbit.in` and `support@cynbit.in` wrapped inside a single `mailto:opportunities@cynbit.in` link, while JSON-LD schema lists `contact@cynbit.in`.
    5. Copy typo on `/contact`: `"...scaling digitally, Our architects..."` (capitalized `"Our"`).

---

## 3. Routes Inventory (All Audited Live on `https://cynbit.in`)

| Route | HTTP Status | Observed Title | H1 | Directly Observed Issues |
|---|---|---|---|---|
| `/` | `200` | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur \| Cynbit Technologies` | `Architecting the future with [rotating]` | Duplicated brand suffix in `<title>`; missing `<link rel="canonical">`; `JOIN US` opens newsletter modal; below-fold sections start at `opacity: 0` before scroll trigger; 375px bottom nav overlaps `"View work"`. |
| `/services` | `200` | `AI Automation & Software Development Services \| Cynbit Technologies` | `Built for Scale Designed for Performance` | Hero `"Start discovery"` button partially clipped at bottom of `1440×900` viewport; generic `"INQUIRE"` CTAs without context carry-over. |
| `/contact` | `200` | `Contact Us \| Cynbit Technologies - AI & Software Solutions \| Cynbit Technologies` | `Start Your Next Project With Us` | Duplicated `<title>` suffix; nested `<main>` inside `<main>`; hardcoded homepage `og:url`/`og:title`; no canonical tag; 5 unassociated form labels; 2 missing `autocomplete`; form below fold at `1440×900`; email inconsistency; typo (`", Our"`). |
| `/products` | `200` | `Proprietary Software Suite \| Cynbit Studio, TenantEase & Revio \| Cynbit Technologies` | `The Cynbit Product Ecosystem` | 3 products (`Cynbit Studio`, `TenantEase`, `Revio`) + demo form; 4 unassociated form labels; 2 missing `autocomplete`. |
| `/case-studies` | `200` | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur` | `From Challenge to Scalable Solutions` | Generic homepage `<title>`; nested `<main>`; duplicate stock images reused across cards (`Pragya Healths` & `CarePlus Health`; `Urban Wardrobe` & `EliteVogue`). |
| `/bitelevate` | `200` | `BitElevate: Remote Internships & Real-World Projects \| Cynbit Technologies` | `Stop Watching Tutorials. Start Doing the Work.` | Nested `<main>`; 8 unassociated form labels; 2 missing `autocomplete`. |
| `/bitelevate/paths` | `200` | `Design Your Own Career \| Personalized Engineering Paths \| Cynbit Technologies` | `Architect your own future.` | Nested `<main>`; uses `i.pravatar.cc` placeholder avatars for mentors. |
| `/diaries` | `200` | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur` | `Student Diaries: Unheared Stories` | Generic homepage `<title>`; spelling typo in H1 (`"Unheared"`). |
| `/internship` | `200` | `Student Internship Application \| Cynbit Technologies \| Cynbit Technologies` | `Student Internship Application` | Separate from `/bitelevate`; duplicated `<title>` suffix; 24 unassociated form labels; 8 inputs missing `id`/`name`; 2 missing `autocomplete`. |
| `/story` | `200` | `Our Story \| The Vision Behind Cynbit Technologies \| Cynbit Technologies` | `Cynbit: The Story of a Vision` | Duplicated `<title>` suffix. |
| `/team` | `200` | `Core Team \| The Digital Architects Behind Cynbit \| Cynbit Technologies` | `Meet the Architects behind Cynbit` | LinkedIn anchor links on Mohak Saini, Ashutosh Upadhyay, and Dhawan Nama cards have empty accessible names. |
| `/careers` | `200` | `Careers \| Cynbit Technologies \| Cynbit Technologies` | `Explore the opportunities at Cynbit` | Duplicated `<title>` suffix. |
| `/impact` | `200` | `Social Impact \| BitElevate & Manav Seva Trust Partnership \| Cynbit Technologies` | `Cynbit for Society` | No broken links/errors observed. |
| `/blog` | `200` | `Insights & Ideas \| Cynbit Technologies \| Cynbit Technologies` | `Architecting knowledge.` | Duplicated `<title>` suffix; nested `<main>`; `"PREVIOUS PAGE"` links to `/blog?page=0` on page 1; 1 missing `autocomplete`. |
| `/navigation` | `200` | `Navigation Map \| Cynbit Technologies \| Cynbit Technologies` | `Digital Navigation Map` | Duplicated `<title>` suffix; footer `/internship` route omitted from sitemap directory. |

*(Every visited page also logged `[issue] Lazy-loaded images should have explicit dimensions (count: 1)` in Chrome DevTools Issues.)*

---

## 4. Developer Perspective Audit

### 4.1 Detected Tech Stack & Visual Design Language
- **Framework & Server:** Next.js App Router (`x-powered-by: Next.js`, `(marketing)` route group, `x-nextjs-prerender: 1`, `x-nextjs-cache: HIT`), served behind `nginx/1.24.0 (Ubuntu)`.
- **Styling:** Tailwind CSS v4.2.4.
- **Typography:** `Plus Jakarta Sans` (`--font-headline`, hero H1 `96px` weight `900`, letter-spacing `-4.8px`), `Manrope` (`--font-body`, `16px`), Google `Material Symbols Outlined`.
- **Palette Tokens (computed CSS):**
  - Background surface: `#f7fafa` (`--color-surface`)
  - Primary foreground text: `#181c1d` (`--color-on-surface`)
  - Primary brand accent: `#006067` (`--color-primary`, deep teal)
  - Warm highlight badge: `#ffddb3` (`--color-tertiary-fixed`) with `#291800` text
  - Muted border/outline: `#bdc9ca` (`--color-outline-variant`)
- **Analytics:** Google Tag Manager / GA4 (`G-LK6CQWCWX0`).

### 4.2 Lighthouse & Performance Metrics (`https://cynbit.in/`)
Measured using Lighthouse CLI (headless Chrome) on December 3, 2026:

| Metric | Desktop (`--preset=desktop`) | Mobile (Default Throttled) | Chrome DevTools MCP (`lighthouse_audit`)* |
|---|---|---|---|
| **Performance** | **59** | **43** | *(excluded by MCP tool)* |
| **Accessibility** | **86** | **82** | **82** (Desktop & Mobile) |
| **Best Practices** | **100** | **96** (`errors-in-console`) | **100** (Desktop & Mobile) |
| **SEO** | **92** (`robots.txt` invalid) | **100** | **100** (Desktop & Mobile) |
| **FCP** | `2.6 s` | `3.2 s` | — |
| **LCP** | `4.8 s` | `8.1 s` | `2,256 ms` (1× CPU trace) |
| **CLS** | `0.007` | `0.013` | `0.00` (1× CPU trace) |
| **TBT** | `0 ms` | `670 ms` | *(excluded by MCP tool)* |
| **Speed Index** | `6.8 s` | `12.9 s` | — |
| **TTI** | `4.8 s` | `8.6 s` | — |
| **Total Page Weight** | `1,718 KiB` (`1,759,648 B`) | `1,707 KiB` (`1,748,176 B`) | — |

*\*Chrome DevTools MCP's `lighthouse_audit` omits Performance/TBT, so Lighthouse CLI was run separately to capture verified Performance, FCP, LCP, CLS, TBT, and page weight.*

### 4.3 Assets, Network & Render-Blocking Resources
- **Largest Asset:** `Material Symbols Outlined` `.woff2` from `fonts.gstatic.com` = **`1,120 KiB`** transfer (`1,146,656` bytes `Content-Length`), representing ~65% of total homepage weight, chained off render-blocking Google Fonts CSS with no `<link rel="preconnect">`.
- **Second Largest Asset:** `googletagmanager.com/gtag/js?id=G-LK6CQWCWX0` = **`196 KiB`** transfer (`595 KiB` uncompressed), blocking mobile main thread (`390 ms` third-party block; `284 ms` trace main-thread).
- **Render-Blocking Resources:** 2 Next.js CSS bundles (`57ff0b2b25dad4bf.css` `31 KiB` transfer / `221 KiB` uncompressed, `2111bc7b10569bdd.css`) + Google Fonts CSS (`render-blocking-insight` est. savings `970 ms` desktop / `1,210 ms` mobile).
- **HTTP/1.1 Bottleneck:** `48` requests (desktop) / `44` requests (mobile) served over **`http/1.1`** instead of HTTP/2 (`modern-http-insight` est. savings `1,650 ms` desktop / `1,100 ms` mobile).
- **Server TTFB:** Root HTML document took `730 ms` (desktop Lighthouse) / `770 ms` (mobile Lighthouse).
- **DOM & Main Thread:** `873–874` DOM elements (max depth 16, marquee container repeated 5× with 36 children); mobile main-thread work `11.0 s` (`3.8 s` JS bootup, `95–99 KiB` unused JS).

### 4.4 Responsive, Validation, Accessibility & Link Findings
- **Responsive (`1440px`, `768px`, `375px`):**
  - Zero horizontal overflow (`scrollWidth <= innerWidth`) on `/`, `/services`, `/contact` at `768px` and `375px`.
  - **Broken Mobile/Tablet Drawer (`768px` & `375px`):** Opening the hamburger menu covers the fixed header and obscures the `close` (`×`) button (DevTools click timed out because the close control was non-interactive/covered); at `375px`, the sticky bottom nav floats over the open drawer, and at `768px` double vertical scrollbars appear.
  - **Mobile Bottom Nav Overlap (`375px`):** Sticky bottom pill (`~59.5px`) partially covers `"View work"` on `/` above the fold and stays over the lower viewport on `/contact` where inputs are `14px` (below `16px`, triggering iOS auto-zoom).
- **Form Validation:** `/contact` uses native browser HTML5 `required` / `type="email"` only; empty or invalid email submissions trigger native browser tooltips/focus without custom inline error UI or `aria-live` feedback.
- **Accessibility Failures (Lighthouse):**
  - Color contrast failures (`#6f7374` on `#f1f6f6` = 4.39, `#6e7273` on `#edf4f4` = 4.36, marquee `#e3e5e5` on `#f9fbfb` = 1.21, mobile inline link `"autonomous AI agents"` `#2d7c82` on `#e0ebef` = 4.00 without underline).
  - Unassociated form labels (`5` on `/contact`, `4` on `/products`, `8` on `/bitelevate`, `24` on `/internship`).
  - Nested interactive elements (`<a><button>...</button></a>` on hero CTAs).
  - Heading level skips (`h2` → `h4` in 4 homepage sections).
  - Footer `<ul>` wraps `<li>` items inside `<div>` elements.
  - Empty accessible names on `/team` LinkedIn links.
- **Broken Links / Console Errors:** No 4xx/5xx links observed across audited routes; `/blog` page 1 `"PREVIOUS PAGE"` links to `/blog?page=0`. Mobile Lighthouse logged `errors-in-console` (`best-practices: 96`); Chrome DevTools recorded image dimension and form label/autocomplete/id issues.

---

## 5. Ranked Problem Table

*Note: Business/conversion impacts and implementation effort estimates are engineering assumptions grounded in the observed site issues above.*

| Rank | Problem | Observed Evidence | User / Business Impact *(Inferred / Assumption)* | Effort (hrs) | Priority |
|---|---|---|---|---|---|
| 1 | **Unguided `/contact` flow & problem-to-capability gap** | `/contact` (`"The Blueprint."`) has only 5 generic fields (`Name`, `Email`, `Company`, `Industry`, `Message`), no problem/goal/timeline/system intake, no capability mapping, and `"INQUIRE"` buttons on `/services` drop context. | Non-technical visitors who know their business problem cannot tell which Cynbit service fits; leads arrive unstructured, increasing friction and lowering qualified discovery conversion *(assumption)*. | 18–24 hrs | **P0** |
| 2 | **Broken mobile/tablet hamburger menu & 375px CTA overlap** | At `768px` & `375px`, opening the menu covers the header and makes the `close` button unclickable/invisible; at `375px`, bottom nav floats over the drawer and `"View work"` CTA. | Mobile/tablet visitors can get trapped in the nav drawer and miss secondary CTAs on the hero screen *(assumption)*. | 3–4 hrs | **P0** |
| 3 | **Poor mobile performance (Lighthouse 43, LCP 8.1 s, TBT 670 ms)** | `1,120 KiB` Material Symbols font, no `preconnect`, 3 render-blocking CSS requests, 44–48 `http/1.1` requests (`1,100–1,650 ms` est. savings), `730–770 ms` TTFB, `196 KiB` GTM blocking `390 ms`. | High bounce rate on mobile networks before hero content and CTAs become interactive *(assumption)*. | 6–10 hrs | **P1** |
| 4 | **Form accessibility & validation defects across lead/intake forms** | Console flags `5` unassociated labels on `/contact` (`4` `/products`, `8` `/bitelevate`, `24` `/internship`), missing `autocomplete`, native-only validation, `14px` mobile inputs, nested `<main>`. | Screen-reader and keyboard users struggle to identify fields and errors; iOS Safari zooms on `14px` inputs *(assumption)*. | 4–6 hrs | **P1** |
| 5 | **Top-nav `"JOIN US"` CTA misdirection & dual-audience hero split** | Primary header CTA `"JOIN US"` opens a newsletter modal (`"THE ARCHITECT'S DIGEST."`) instead of onboarding/contact; `/` places BitElevate student internship immediately below ecosystem pillars. | B2B buyers clicking `"JOIN US"` expecting project onboarding or hiring hit a newsletter popup *(assumption)*. | 2–3 hrs | **P1** |
| 6 | **SEO & metadata hygiene defects** | Duplicated `"\| Cynbit Technologies"` suffix on 7 routes; `/case-studies` and `/diaries` use generic homepage `<title>`; `/contact` has homepage OG tags; missing `<link rel="canonical">`; invalid `robots.txt` (Desktop SEO 92). | Weakened search snippets, social share previews, and crawlability for high-intent service/case-study pages *(assumption)*. | 2–3 hrs | **P2** |
| 7 | **Accessibility structure & contrast violations (Score 82–86)** | Nested `<a><button>` CTAs, `h2`→`h4` skips, `<div>` inside footer `<ul>`, contrast failures (`4.36–4.39` and `1.21` marquee), empty LinkedIn link labels on `/team`. | Degrades screen-reader navigation and WCAG AA readability *(assumption)*. | 3–4 hrs | **P2** |
| 8 | **Minor content polish defects** | `/contact` typo (`", Our"`), `/diaries` H1 typo (`"Unheared"`), inconsistent emails (`opportunities@`, `contact@`, `support@`), placeholder `pravatar.cc` avatars on `/bitelevate/paths`, duplicate Unsplash images on `/case-studies`, `/blog?page=0` prev link. | Erodes perceived attention to engineering detail *(assumption)*. | 2 hrs | **P3** |
