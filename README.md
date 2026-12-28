# HARIHARASUDHAN R — Personal Portfolio & CMS (v3.2.0)

**Live Website:** [https://hariharasudhan-profile.vercel.app](https://hariharasudhan-profile.vercel.app)

A full-stack editorial personal portfolio for **Hariharasudhan R** (`Aspiring AI Engineer · B.Tech Artificial Intelligence and Data Science`) with a built-in, single-admin **Content Management System (CMS)** backed by Firebase Firestore, Google Sign-In, Supabase public comments, and server-side Gemini AI assistance.

## Key Features

- **Editorial Public Portfolio**
  - Responsive hero portrait cutout, about bio, career objectives, academic timeline, skills, expertise, published projects, certifications, canvas-based PDF resume viewer, and contact form.
  - Direct social links with custom brand logos: GitHub, LinkedIn, [X (@HARIHARASU21589)](https://x.com/HARIHARASU21589), [Bluesky (@sudhan008.bsky.social)](https://bsky.app/profile/sudhan008.bsky.social), [Reddit (u/sudhan0008)](https://www.reddit.com/user/sudhan0008/), and Email.
  - Contact form submissions are stored securely in Firebase Firestore (`contact_messages`) and mirrored to Supabase (`public.profile_feedback`), alongside a live **Public Comments & Rating** section powered by Supabase RPC (`get_public_comments`).
- **58 Color Themes & Liquid Glass UI**
  - **48 Anime Character Themes** across 8 iconic series (6 characters each): **Solo Leveling**, **Naruto**, **Black Clover**, **Jujutsu Kaisen**, **Death Note**, **Attack on Titan**, **One Piece**, and **Demon Slayer**.
  - **10 Drive Palettes** curated from the custom palette collection.
  - **Liquid Glass** frosted translucent aesthetic across cards, headers, modals, and the Admin CMS, plus live theme-aware custom scrollbar and glowing scroll progress bar.
- **54 Languages (22 Indian + 32 Global)**
  - Searchable **Choose Language** modal covering all 22 scheduled Indian languages (Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, Sanskrit, Kashmiri, Konkani, Maithili, Manipuri, Bodo, Dogri, Nepali, Santali, Sindhi) and 32 Global languages with RTL support where applicable.
- **48 Anime Effects, Fonts Studio & Motion Backdrops (Admin Studio)**
  - Separated into 6 dedicated Admin sidebar tabs: **Color Themes**, **Scroll Effects**, **Popup Effects**, **Style Effects**, **Fonts Studio**, and **Motion BG**.
  - 48 anime character presets for scroll reveals, popup/modal transitions, Liquid Glass card styles, Google Font pairings, and 60fps HTML5 `<canvas>` animated backdrops that tint dynamically to your active theme and honor `prefers-reduced-motion`.
- **Ask AI Assistant**
  - Floating visitor chat drawer (**Ask AI**) answered server-side via the Gemini API and grounded strictly in published portfolio content.
- **Canvas PDF Viewer**
  - Resume and certificate PDFs render via `pdfjs-dist` onto `<canvas>` so previews work reliably across browsers and embedded frames.
- **Portal-Based Modals**
  - All dialogs (**Resume Preview**, **Project Details**, **Language Picker**, and Admin pickers) render through React portals above the full viewport so popups are never clipped behind hero elements.
- **Single-Admin CMS (`/admin`, `/admin/login`)**
  - Locked exclusively to the single configured verified Google account in the frontend, Express API (`verifyIdToken`), and `firestore.rules` (admin email is never displayed on the login or access-denied UI).
  - **30-minute automatic inactivity lock** (`Lock 30m`) protects idle admin sessions.
  - Manage profile, hero, about, education, skills, projects, galleries, certifications, resume, social links, section order/visibility, studio themes/effects/fonts, media library, and contact inbox + Supabase public comments.
- **SEO, Performance & Agentic Browsing**
  - **Google Search Console Ready:** Verified HTML file, `public/robots.txt`, `public/sitemap.xml`, canonical URL, Open Graph/Twitter tags, and JSON-LD `Person` structured data.
  - **Agentic Browsing Discoverability:** Exposes `public/llms.txt` and `public/.well-known/ai-catalog.json` (excluded from SPA rewrites in `vercel.json`).
  - **PageSpeed Optimizations:** Non-blocking/deferred Google Fonts with `<noscript>` fallbacks, `<link rel="preconnect">` hints for Firebase/Firestore/Supabase, lazy-loaded Admin CMS (`React.lazy` + `Suspense`), improved WCAG AA contrast (`--ink-muted` / `--ink-subtle`), and composited `.fx-card` transform transitions.
  - **Vercel Security Headers & Firewall:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `HSTS`, and Vercel Firewall `bot_protection` set to `log` mode so PageSpeed Insights, search crawlers, and AI agents are not blocked with HTTP 429 checkpoints.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, `pdfjs-dist`
- **Backend**: Node.js 22, Express, TypeScript (`server.ts`), Zod, `@google/genai`, `firebase-admin` (ID token verification)
- **Database & Auth**: Firebase Firestore & Firebase Auth (Google Sign-In) with `firestore.rules` + Supabase (`public.profile_feedback` & `get_public_comments()` RPC)
- **Hosting & CI/CD**: Vercel (Production + Security Headers + Firewall) and GitHub Actions (`ci.yml`, `release-and-package.yml`)

## Environment Setup

Copy `.env.example` to `.env` and configure:

- `GEMINI_API_KEY` — required server-side for **Ask AI**, admin copywriting helper, and contact triage.
- `PORT` — optional server port (defaults to `3000`).
- `VITE_FIREBASE_*` — Firebase client configuration environment variables (set locally in `.env` and in Vercel Project Environment Variables; no hardcoded `firebase-applet-config.json` is committed).
- Supabase client settings via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (if overridden).

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start development server (Express + Vite middleware on port 3000)
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build production frontend bundle to dist/
npm start          # Run production Node.js server (node server.ts)
```

## Security Notes

- Admin access is restricted to the single verified Google account configured in `src/lib/firebase.ts`, `server.ts`, and `firestore.rules`, with a **30-minute automatic inactivity lock**.
- Admin email is hidden from the public login/access-denied screens.
- HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `COOP`, `HSTS`) are enforced via `vercel.json`.
- Never commit `.env` files, API keys, or private credentials to version control.
- See [SECURITY.md](./SECURITY.md) for the full security policy and vulnerability reporting details.

## License

This project is licensed under the [MIT License](./LICENSE).
