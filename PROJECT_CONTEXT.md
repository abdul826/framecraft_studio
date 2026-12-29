# FrameCraft Studio — Project Context & Developer Handoff

**Workspace:** `Wedding-Portfolio`  
**Working brand:** FrameCraft Studio (temporary, admin-configurable)  
**Current stage:** Frontend and backend implemented and connected (Redux Toolkit / RTK Query). Backend verified against MongoDB Atlas; Cloudinary uploads still need a valid `CLOUDINARY_API_SECRET` to be verified end-to-end.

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
- `client/src/data/siteConfig.js` (nav items and fallback brand text) and `mockMedia.js` (decorative admin-login visual). Sample project/homepage data was removed; all content comes from the API.

## 4. Implemented public pages

- `/`: `HomePage.jsx` with hero video/slideshow design, poster fallback, About preview, featured projects, services preview, portfolio preview and safe contact CTA.
- `/portfolio`: gallery with category query filter, Load More and loading/empty/error UI.
- `/portfolio/:slug`: project detail, mixed media UI, lightbox, video placeholder/fallback, related projects.
- `/services`: initial 10 service presentations, no fixed prices.
- `/about`: studio bio and philosophy placeholder.
- `/contact`: WhatsApp/phone/email/social presentation; invalid placeholder phone numbers must never become live links.
- `/privacy`: placeholder policy requiring real business/legal review.
- `*`: branded 404.

## 5. Admin CMS (connected to the API)

- `/admin/login`, `/admin` dashboard, `/admin/projects` (+ `/new`, `/:id/edit`), `/admin/media`, `/admin/categories`, `/admin/services`, `/admin/homepage`, `/admin/about`, `/admin/settings`.
- All admin pages use RTK Query (`client/src/store/api/*`) against `/api/v1`. Routes under `/admin` are wrapped by `client/src/app/RequireAdmin.jsx` (session check via `GET /auth/me`); the API enforces authorization independently.
- Media uploads: signed direct-to-Cloudinary (`POST /admin/media/upload-authorize` -> browser uploads with progress -> `POST /admin/media/complete`).
- Public pages (`/`, `/portfolio`, `/portfolio/:slug`, `/services`, `/about`, `/contact`, `/privacy`) read from the API; `client/src/lib/adapters.js` maps API payloads to the existing UI component props.

## 6. Backend (`server/`)

- Express 5 + Mongoose 9 + Zod 4, ESM. Entry: `src/server.js` (`npm start` / `npm run dev`), app: `src/app.js`. Modules in `src/modules/{auth,categories,services,projects,site,media}` (model + controller + routes).
- Auth: bcrypt hashes, JWT in HttpOnly cookie `fc_session`, double-submit CSRF (`fc_csrf` cookie + `x-csrf-token` header; token also returned by `/auth/login` and `/auth/me`), login/mutation rate limits. No public registration.
- Admin provisioning: set `ADMIN_EMAIL` / `ADMIN_PASSWORD` (min 12 chars) in `server/.env`, run `npm run provision:admin`, then remove `ADMIN_PASSWORD`. Emergency recovery with DB access: `npm run provision:admin -- --reset-password`.
- Forgot password: `POST /auth/forgot-password` (always the same response; emails the admin a link `CLIENT_URL/admin/reset-password?token=…`) and `POST /auth/reset-password`. The reset JWT lives `PASSWORD_RESET_MINUTES` (default 30), is signed with a key derived from the admin's current password hash (so it is single-use), and a reset sets `passwordChangedAt`, which revokes all earlier sessions. Rate limited. Email delivery is chosen with `MAIL_PROVIDER` (`smtp` default, `resend`, `brevo`; `src/modules/auth/mailer.js`). API providers use HTTPS and work on free hosts that block SMTP ports (e.g. Render free); switching to SMTP on a paid plan later only needs env changes. Variables: `MAIL_FROM`, `RESEND_API_KEY`, `BREVO_API_KEY`, `SMTP_*`. Without any configured provider, non-production prints the email text (including the link) to the server console and production does not send. Client pages: `/admin/forgot-password`, `/admin/reset-password` (the token is stripped from the URL immediately).
- Public APIs only return published projects in active categories. Renamed project slugs keep working through `previousSlugs`. `GET /sitemap.xml` lists public pages and published projects (uses `SITE_URL`).
- Zod schemas must not use `.default()` on fields that are also used for PATCH (Zod 4 applies defaults inside `.partial()`); Mongoose model defaults handle creation.
- Tests: `server`: `npm test` (in-memory MongoDB via `mongodb-memory-server`); `client`: `npm test` (unit tests) and `npm run test:e2e` (Playwright with Edge against an isolated in-memory API, `server/e2e/server.mjs`; set `E2E_BROWSER=chromium` on CI).

## 7. Verification status and remaining work

- Verified: server tests (24), client unit tests (10), Playwright E2E (7), client build, live login/logout/CRUD/Cloudinary upload against Atlas. Real SMTP delivery of the reset email is not verified yet (needs SMTP credentials in `server/.env`).
- **Not verified:** real Cloudinary uploads (a valid `CLOUDINARY_API_SECRET` is required; ping returned "api_secret mismatch" on the last check), production deployment, prerendered SEO.
- SPA SEO limits: page title/description/canonical/Open Graph are set client-side (`client/src/lib/useSeo.js`); crawlers that do not run JavaScript will not see them. Prerendering/SSR is a future decision.
- Rate limits: IP-based limiters plus per-account (email-keyed) limiters on login (8 failed attempts / 15 min, successes not counted) and forgot-password (3 / hour). The per-account ones are needed because behind the Vercel `/api` rewrite the client IP seen by Render is not stable (12 wrong logins in a row never hit the IP limit in production). A drawback: someone who knows the admin email can lock that login for 15 minutes; the owner can still reset the password by email or via `provision:admin -- --reset-password`.
- Deployment (free tier): frontend on Vercel (`client/`, `client/vercel.json`) and API on Render (`render.yaml`, service `framecraft-studio-api`). Vercel proxies `/api/*` and `/sitemap.xml` to Render, so the browser only talks to the Vercel origin and login cookies stay first-party; set `VITE_API_BASE_URL=/api/v1` on Vercel. `vercel.json` also sets a strict CSP whose `script-src` contains the SHA-256 (LF newlines) of the inline theme script in `client/index.html` — `client/tests/deploy-config.test.js` fails if the script changes without updating the hash. Render free blocks SMTP, so use `MAIL_PROVIDER=resend` there. Edit the Render URL in `vercel.json` if the service gets a different hostname. `npm run test:e2e:prod` (in `client`) exercises the built app with the same headers and a same-origin `/api` proxy.
- Before launch: set `NODE_ENV=production`, `COOKIE_SECURE=true`, `TRUST_PROXY` (1 with Render only, 2 with the Vercel proxy), correct `CLIENT_URL`/`SITE_URL`/`VITE_SITE_URL`, MongoDB and Cloudinary backups, allow Render in the Atlas IP access list, and have the privacy policy reviewed by the studio owner.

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
