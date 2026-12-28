# FrameCraft Studio — Project Context & Developer Handoff

**Workspace:** `Wedding-Portfolio`  
**Working brand:** FrameCraft Studio (temporary, admin-configurable)  
**Current stage:** Frontend implemented and manually reviewed; backend and real API integration pending.

## 1. Business and product decisions

- Portfolio-first website for a photographer, videographer, cinematographer and editor based in **Indore, Madhya Pradesh**, serving **Bhopal and nearby areas**.
- Target clients: individuals, couples, families, wedding/event clients, automobile owners, local businesses, brands and creators.
- Initial services: Wedding, Pre-Wedding, Cinematography, Events, Portrait/Outdoor, Product, Automobile, Brand/Commercial, Reels/Short Video, Photo/Video Editing. Admin must be able to add services and categories later.
- Primary conversion: **WhatsApp or phone discussion**. No fixed public prices, customer registration, checkout, subscriptions or automatic booking calendar in v1.
- Owner manages projects, images/videos, categories, services, homepage hero, About, contacts, social links and SEO fields through a private CMS.
- Both **Light and Dark modes**, system default, manual toggle and persisted browser preference.
- Hero supports **video or slideshow**, fallback poster, mobile optimization and reduced-motion alternative.
- Hybrid portfolio: category filters, individual project detail pages, mixed media galleries, featured projects, draft/publish separation.

## 2. Approved reference files

- `prd.md`: Product Requirements Document, authoritative requirements and proposed `/api/v1` contracts.
- `stitch-design.zip`: Original Google Stitch UI/UX export (large; keep local, **do not commit to Git**).
- Both reference files have been treated as **read-only** throughout implementation. Do not modify or overwrite them.
- Stitch generated 19 screens (9 public including separate mobile homepage, 10 admin) plus a design system. The export contains prototype HTML and duplicated image assets; use it as a visual reference, not production source code.

## 3. Current frontend stack

- `client/`: React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first theme tokens), React Router 7, Lucide React, JavaScript/JSX.
- Design system: Playfair Display headings, Inter body; cinematic dark palette (`#0B0B0D`, `#C6A77A`) and editorial light palette (`#FAF9F6`, `#735A34`).
- `client/src/app/router.jsx`: public/admin routing.
- `client/src/app/ThemeProvider.jsx`: system-aware Light/Dark mode, `framecraft-theme` localStorage key, anti-flash initialization in `client/index.html`.
- `client/src/layouts/`: `PublicLayout` and `AdminLayout`, responsive navigation and theme toggle.
- `client/src/components/ui/`: reusable buttons, badges, fields, toggles, dialogs, toast, skeletons, empty/error states.
- `client/src/components/home/`, `public/`, `admin/`: domain UI components.
- `client/src/assets/mock/`: 12 deduplicated, optimized WebP placeholder images (~0.92 MB total).
- Minimal demo content in `client/src/data/siteConfig.js`, `homepageData.js`, `siteData.js`, `mockMedia.js`. These are **not real customer projects**.

## 4. Implemented public pages

- `/`: `HomePage.jsx` with hero video/slideshow design, poster fallback, About preview, featured projects, services preview, portfolio preview and safe contact CTA.
- `/portfolio`: gallery with category query filter, Load More and loading/empty/error UI.
- `/portfolio/:slug`: project detail, mixed media UI, lightbox, video placeholder/fallback, related projects.
- `/services`: initial 10 service presentations, no fixed prices.
- `/about`: studio bio and philosophy placeholder.
- `/contact`: WhatsApp/phone/email/social presentation; invalid placeholder phone numbers must never become live links.
- `/privacy`: placeholder policy requiring real business/legal review.
- `*`: branded 404.

## 5. Implemented Admin CMS UI (not yet connected)

- `/admin/login`, `/admin` dashboard.
- `/admin/projects`, `/admin/projects/new`, `/admin/projects/:id/edit`.
- `/admin/media`, `/admin/categories`, `/admin/services`.
- `/admin/homepage`, `/admin/about`, `/admin/settings`.
- Forms, preview states, draft/publish controls, upload UI and dialogs are **frontend-only**. Real authentication, authorization, CRUD persistence and media uploads are **not implemented**. Do not claim the CMS is production-secure until backend integration is tested.

## 6. Verification completed and limitations

- Antigravity reported `npm run build` passing after frontend implementation, with a non-blocking JS chunk-size warning (~514 kB before gzip). Route-level lazy loading/code splitting remains recommended.
- Antigravity reported HTTP responses for SPA routes and unchanged SHA-256 hashes for `prd.md` and `stitch-design.zip`.
- Developer manually checked the website UI in localhost and reported no red browser-console errors; earlier verified theme toggle, persistence, navigation, mobile drawer, modal, toast and example toggle.
- **Not yet established:** complete automated end-to-end tests, real database persistence, secure admin sessions, production SEO, media hosting and deployment readiness.

## 7. Next work: backend + Redux Toolkit / RTK Query

- Create `server/` with Express, MongoDB Atlas/Mongoose, validation, security middleware, modular controllers/services and `/api/v1` endpoints from `prd.md`.
- Models: `AdminUser`, `Category`, `Service`, `MediaAsset`, `Project`, `SiteSettings`.
- Implement admin-only authentication (hashed password, HttpOnly cookie/session, CSRF defense, rate limiting, server-side authorization); no public registration.
- Implement public published-only read APIs; protected admin CRUD, draft/publish and reference-safe media management.
- Proposed media provider: Cloudinary, subject to credentials/provider choice. Never store original large media binaries in MongoDB.
- Integrate existing React UI using Redux Toolkit and RTK Query, with loading/error/empty states and correct cache invalidation; remove development-only notices only when corresponding real features work.
- Preserve approved Stitch appearance and existing working frontend. Use incremental build and API checks inside the overall implementation workflow.
- Backend master prompt is stored separately in the project (`backend-prompt`); inspect it for any secrets before committing. The prompt is instructions, not evidence that backend code has been implemented.

## 8. Security and Git rules

- Root `.gitignore` must exclude `.env`, `.env.*` except safe examples, `node_modules/`, `dist/`, ZIP archives, credentials, private keys and logs in both frontend/backend.
- Keep real MongoDB URI, passwords, Cloudinary keys, JWT secrets and admin credentials **only in local server environment configuration**, never in Git, public prompts, frontend code or screenshots.
- Before every push inspect `git status`, `git add -n .`, `git diff --cached --name-only`, `git diff --cached --check`, and tracked files; also manually scan staged content for secrets. `.gitignore` does not protect files already tracked or secrets embedded in normal source files.
- `prd.md` can be committed after checking for sensitive data; `stitch-design.zip` must remain local and be transferred separately if needed.
- Do not automatically deploy. Report actual test results and any blocked credential-dependent tests.

## 9. Instructions for the next coding agent

1. First read `PROJECT_CONTEXT.md` and `prd.md`; inspect the **actual** current codebase and `backend-prompt` before editing.
2. Summarize the current implementation and identify discrepancies with this handoff; **actual code takes precedence over this summary**.
3. Protect `prd.md` and `stitch-design.zip`; check file hashes before/after work. Avoid unrelated destructive edits.
4. Do not invent credentials, client data, test results, or Cloudinary/MongoDB success.
5. Implement backend and frontend API integration using the approved contracts, and verify each major checkpoint.
6. Finish with a detailed execution report **and** a short point-wise **FRAMECRAFT STUDIO — FULL-STACK HANDOFF SUMMARY** listing completed work, actual tests, blocked tests, changed files and next steps.
