# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this portfolio or its CMS, please report it privately instead of opening a public issue:

- **Email**: `sudhanramesh450@gmail.com`
- Please include a clear description of the issue and steps to reproduce.

## Security Architecture

- **Single-Admin Authentication & Session Hygiene**
  - Administrative routes (`/admin`, `/api/ai/write`, `/api/ai/triage-message`) are locked exclusively to a single verified Google account via Firebase Authentication (`email_verified == true`).
  - The admin email address is intentionally hidden from the public **Admin Login** and **Access Denied** UI screens (`AdminLogin.tsx`).
  - **30-Minute Automatic Inactivity Lock**: Active Admin Panel sessions automatically lock after 30 minutes of user inactivity (`AuthContext.tsx`, `AdminDashboard.tsx`, `AdminLogin.tsx`).
  - Backend API routes verify Firebase ID tokens using `firebase-admin` before processing any privileged request.
- **Environment-Based Configuration**
  - Firebase client configuration is loaded strictly from `VITE_FIREBASE_*` environment variables with null-safety guards (`isFirebaseConfigured` in `src/lib/firebase.ts`).
  - Legacy static config files (`firebase-applet-config.json`, `firebase-blueprint.json`) have been permanently removed from the repository.
- **Firestore Security Rules (`firestore.rules`)**
  - Public visitors can only read published portfolio content (`status == 'published'`). Draft projects are strictly admin-only.
  - Contact form submissions allow validated public `create` only (`read == false`, strict field allowlist, bounded string lengths, and server-time `createdAt`). Public `get`, `list`, `update`, and `delete` on `/contact_messages` are completely denied for PII isolation.
  - Every write rule enforces schema validation, bounded string/array lengths, safe URL protocols (`https:`, `http:`, `mailto:`, or relative `/`), and immutable timestamps.
- **Supabase Row-Level Security (`public.profile_feedback`)**
  - Public visitors can submit comments and contact inquiries (`INSERT` with strict length and rating checks).
  - Public comment listing uses the `SECURITY DEFINER` RPC `public.get_public_comments()`, which returns only `type = 'comment'` rows and excludes `email` and private `contact` messages.
- **HTTP Security Headers & Edge Firewall (`vercel.json`)**
  - Production responses enforce:
    - `X-Frame-Options: DENY` (clickjacking mitigation)
    - `X-Content-Type-Options: nosniff` (MIME-sniffing prevention)
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Cross-Origin-Opener-Policy: same-origin-allow-popups` (origin isolation compatible with Firebase Google Sign-In popups)
    - `Strict-Transport-Security` (HTTPS enforcement via Vercel)
  - SPA rewrite rules explicitly exclude `api/`, `assets/`, `.well-known/`, `llms.txt`, `robots.txt`, `sitemap.xml`, `favicon.ico`, and Google Search Console verification files.
  - Vercel Firewall `bot_protection` is set to `log` mode (monitoring enabled) to avoid blocking legitimate search engine crawlers, PageSpeed Insights audits, and AI discovery requests with HTTP 429 checkpoints.
- **API & Secret Protection**
  - `GEMINI_API_KEY` is used strictly server-side inside `server.ts` and is never exposed to the client bundle.
  - Public `/api/ai/chat` requests are validated with Zod schemas (supporting all 54 Indian & Global portfolio languages) and protected by per-IP rate limiting.
  - All modals and pickers render via React portals without `dangerouslySetInnerHTML`, and external media/links are sanitized by protocol allowlists.
  - Do not commit `.env` files, API keys, or private credentials to version control.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 3.x     | Yes       |
| 2.x     | Yes       |
