# HARIHARASUDHAN R — Personal Portfolio & CMS (v3.2.0)

**Live Website:** [https://hariharasudhan-profile.vercel.app](https://hariharasudhan-profile.vercel.app)

A full-stack editorial personal portfolio for **Hariharasudhan R** (`Aspiring AI Engineer · B.Tech Artificial Intelligence and Data Science`) with a built-in, single-admin **Content Management System (CMS)** backed by Firebase Firestore, Google Sign-In, and server-side Gemini AI assistance.

## Key Features

- **Editorial Public Portfolio**
  - Responsive hero portrait cutout, about bio, career objectives, academic timeline, skills, expertise, published projects, certifications, canvas-based PDF resume viewer, and contact form.
  - Direct social links with custom brand logos: GitHub, LinkedIn, [X (@HARIHARASU21589)](https://x.com/HARIHARASU21589), [Bluesky (@sudhan008.bsky.social)](https://bsky.app/profile/sudhan008.bsky.social), [Reddit (u/sudhan0008)](https://www.reddit.com/user/sudhan0008/), and Email.
  - Contact form submissions are stored securely in Firebase Firestore (`contact_messages`) and mirrored to Supabase (`public.profile_feedback`), alongside a live **Public Comments & Rating** section powered by Supabase RPC (`get_public_comments`).
- **100 Color Themes & Liquid Glass UI**
  - **50 Default Themes** (including Liquid Glass presets, classic dark, developer code palettes such as Dracula, Tokyo Night, Nord, Catppuccin, Gruvbox, One Dark, Solarized, GitHub Dark/Light, and crisp editorial light themes).
  - **20 Anime-Inspired Themes** (Naruto, One Piece, Demon Slayer, Attack on Titan, Jujutsu Kaisen, Dragon Ball, Bleach, Solo Leveling, Studio Ghibli, Cyberpunk Edgerunners, and more).
  - **30 Character-Power Themes** — 10 **Solo Leveling**, 10 **Naruto**, and 10 **Jujutsu Kaisen** palettes inspired by each character's signature power and aura, filterable by series.
  - **Liquid Glass** frosted translucent aesthetic across cards, headers, modals, and the Admin CMS, plus live theme-aware custom scrollbar and glowing scroll progress bar.
- **54 Languages (22 Indian + 32 Global)**
  - Searchable **Choose Language** modal covering all 22 scheduled Indian languages (Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, Sanskrit, Kashmiri, Konkani, Maithili, Manipuri, Bodo, Dogri, Nepali, Santali, Sindhi) and 32 Global languages with RTL support where applicable.
- **55 Google Font Styles & 13 Default Font Pairings**
  - Switch instantly across 55 curated & anime-inspired font styles inside the **Effects & Fonts** studio (accessible both on the public site and inside the Admin CMS) or choose from 13 default Font Pairings via popup pickers.
- **90 Effects & 32 Live Animated Backdrops**
  - 30 scroll-reveal animations, 30 modal/popup transitions, and 30 card/backdrop styles (including 20 anime-based additions per category).
  - 32 smooth 60fps HTML5 `<canvas>` animated backgrounds (*Neural Network*, *Starfield Drift*, *Code Rain*, *Aurora Flow*, *Floating Petals*, *Synth Waves*, *Arise Shadows*, *Chakra Spiral*, *Crimson Sharingan*, *Black Flash*, *Unlimited Void*, *Shrine Cleave*, *Hinokami Embers*, *Water Breathing*, *Senbonzakura*, *Gear 5 Clouds*, *Titan Shift*, *Saiyan Ki Surge*, *Transmutation*, *Sandevistan*, and more) that tint dynamically to your active theme and honor `prefers-reduced-motion`.
- **Ask AI Assistant**
  - Floating visitor chat drawer (**Ask AI**) answered server-side via the Gemini API and grounded strictly in published portfolio content.
- **Canvas PDF Viewer**
  - Resume and certificate PDFs render via `pdfjs-dist` onto `<canvas>` so previews work reliably across browsers and embedded frames.
- **Portal-Based Modals**
  - All dialogs (**Effects & Fonts**, **Color Themes**, **Resume Preview**, **Project Details**) render through React portals above the full viewport so popups are never clipped behind hero elements.
- **Single-Admin CMS (`/admin`, `/admin/login`)**
  - Locked exclusively to the verified administrator Google account (`sudhanramesh450@gmail.com`) in the frontend, Express API (`verifyIdToken`), and `firestore.rules`.
  - Manage profile, hero, about, education, skills, projects, galleries, certifications, resume, social links, section order/visibility, popup-based Font Pairing & Default Theme pickers, separated Admin Studio tabs (**Color Themes**, **Scroll Effects**, **Popup Effects**, **Style Effects**, **Fonts Studio**, **Motion BG**), media library, and contact inbox + Supabase public comments.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, `pdfjs-dist`
- **Backend**: Node.js 22, Express, TypeScript (`server.ts`), Zod, `@google/genai`, `firebase-admin` (ID token verification)
- **Database & Auth**: Firebase Firestore & Firebase Auth (Google Sign-In) with hardened security rules (`firestore.rules`)

## Environment Setup

Copy `.env.example` to `.env` and configure:

- `GEMINI_API_KEY` — required server-side for **Ask AI**, admin copywriting helper, and contact triage.
- `PORT` — optional server port (defaults to `3000`).

Firebase client settings live in `firebase-applet-config.json` (generated by Firebase provisioning).

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start development server (Express + Vite middleware on port 3000)
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build production frontend bundle to dist/
npm start          # Run production Node.js server (node server.ts)
```

## Security Notes

- Admin access is restricted to the single verified Google email configured in `src/lib/firebase.ts`, `server.ts`, and `firestore.rules`.
- Review `firestore.rules` before sharing or deploying broadly.
- Never commit API keys or secrets to version control.
- See [SECURITY.md](./SECURITY.md) for the full security policy and vulnerability reporting details.

## License

This project is licensed under the [MIT License](./LICENSE).
