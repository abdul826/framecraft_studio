# FrameCraft Studio — Product Requirements Document (PRD)

**Version:** 1.0 | **Status:** Proposed implementation baseline | **Product:** Photography, videography & editing portfolio + CMS | **Working brand:** FrameCraft Studio (replaceable)

## 1. Executive summary

Build a premium, mobile-first, portfolio-first website for an emerging photographer/editor based in **Indore, Madhya Pradesh**, also serving **Bhopal and nearby areas** as projects permit. Visitors browse real projects and services, then discuss requirements and quotations by **phone or WhatsApp**. The owner independently manages all content through a secure admin CMS. No fixed public pricing, checkout, customer accounts, or automatic booking in v1.

### 1.1 Confirmed decisions

- Temporary name **FrameCraft Studio**; configurable brand name/logo for future rebranding.
- Services: wedding, pre-wedding, cinematography, event, portrait/outdoor, product, automobile/car/bike, brand/commercial, reels/short video production, and photo/video editing; admin can add more without code changes.
- Audience: individuals, couples, families, local businesses, brands and other potential customers.
- Primary goal: show high-quality work and encourage direct WhatsApp/phone conversations; prices vary per job and are not published by default.
- Both **light and dark themes**, manual toggle, system-default on first visit, preference persisted locally; public site and CMS.
- Dynamic hero configurable as **video or image slideshow** by admin, with fallback image, mobile optimization, image/video performance limits and reduced-motion static alternative.
- Hybrid portfolio: category filters, project detail pages, photos and videos, fullscreen viewer, homepage featured projects, draft/publish workflow.
- Owner manages website content, media, categories, services, hero, about, contact details and social links from a complete CMS.
- Modular React/Vite + Express + MongoDB monorepo; production-oriented security and extensibility.

### 1.2 Proposed decisions (architecture defaults, revisable)

- Single owner/admin account at launch; role system can be expanded later.
- Cloudinary (or comparable managed image/video CDN) for media; provider selected before integration. Store metadata and provider IDs in MongoDB, not original binaries.
- Inquiry CTA opens WhatsApp or phone; no inquiry database/form in MVP unless later requested.
- Admin editable SEO fields and published content, with destructive-action confirmation and safe media deletion.
- Dark cinematic visual direction with an equally polished light editorial theme.

## 2. Goals, non-goals, success criteria

### Goals
1. Showcase genuine work with compelling visuals and useful project context.
2. Make relevant services discoverable and easy to browse by category.
3. Convert interested visitors into WhatsApp/phone conversations.
4. Let the owner add/update/publish projects, services and homepage content without developer help.
5. Deliver fast, accessible, responsive pages with clean metadata and maintainable architecture.

### Non-goals (v1)
- Online payments, fixed package checkout, booking-calendar availability, customer registration, subscriptions, public reviews submitted by visitors, AI features, or marketplace functionality.
- Automated quote calculations, customer CRM, and complex multi-tenant administration.

### Success / acceptance signals
- Owner can publish a complete project from dashboard and see it on the public portfolio without redeployment.
- Visitors can navigate categories, open a project, view permitted media, and initiate contact.
- Public endpoints never expose draft content or private admin data.
- Production build succeeds and agreed manual/automated checks are recorded as pass/fail (not assumed).

## 3. Users and permissions

| Persona | Needs | Permissions |
|---|---|---|
| Visitor | Browse portfolio, understand services, contact studio | Read published public content only |
| Owner/Admin | Manage media, projects, services, categories, branding and contacts | Authenticated CMS CRUD, publish/unpublish, site settings |
| Developer/Maintainer | Maintain deployment and integrations | Infrastructure access outside public website; not a customer-facing role |

Only the owner has a dashboard account in v1. Public users do **not** log in.

## 4. Information architecture and routes

### Public pages
| Route | Purpose | Required content |
|---|---|---|
| `/` | Landing/home | Dynamic hero, intro, featured projects, services preview, portfolio preview, contact CTA |
| `/portfolio` | Browse work | Category filters, project cards, image/video indicators, pagination/load-more, empty state |
| `/portfolio/:slug` | Project story | Title, category, optional description/location, cover, ordered gallery, video embeds, contact CTA |
| `/services` | Service discovery | Active service cards, description, optional sample work, contact CTA |
| `/about` | Photographer/studio introduction | Owner-provided bio, profile image, approach, service coverage |
| `/contact` | Direct contact | Phone, WhatsApp, optional email, location/service area, social links; no public pricing |
| `/privacy` | Privacy disclosure | Actual data practices and contact details; text approved before launch |
| `*` | Not found | Branded 404 and navigation home |

### Admin pages
| Route | Purpose |
|---|---|
| `/admin/login` | Secure admin sign-in |
| `/admin` | Overview with content counts and quick actions |
| `/admin/projects` | Search/filter projects, create/edit/delete, draft/publish, reorder/feature |
| `/admin/projects/new`, `/admin/projects/:id/edit` | Project editor and gallery manager |
| `/admin/categories` | CRUD and ordering |
| `/admin/services` | CRUD and ordering |
| `/admin/media` | Upload/preview/choose/remove media; reference awareness |
| `/admin/homepage` | Hero mode, media, headline, subtitle, CTAs, featured projects |
| `/admin/about` | About text and profile image |
| `/admin/settings` | Brand, contact, socials, service areas, SEO defaults |

Route naming can be refined during implementation, but the capabilities above are in scope.

## 5. Core user journeys

**Visitor:** Open homepage → hero/featured work → portfolio category → project detail → WhatsApp or call CTA. If WhatsApp is unavailable, phone contact remains visible.

**Admin first setup:** Sign in → configure studio branding/contact → create categories/services → upload media → create draft project → preview → publish → verify public page.

**Admin update:** Edit published project → save → public content updates; unpublish removes from public lists and direct public detail route. Deleting media referenced by published projects must be prevented or require replacement.

## 6. Functional requirements

### FR-01 Theme and layout
- Light/dark toggle on public and admin views; first visit follows OS preference; manual choice stored in browser.
- No flash of wrong theme where practicable. Both themes maintain readable contrast, visible focus and accessible controls.
- Mobile navigation, responsive galleries and touch-friendly viewer controls.

### FR-02 Hero CMS
- Admin selects `video` or `slideshow` mode and uploads/selects media.
- Editable headline, subtitle, primary/secondary CTA labels and destinations (allowlisted internal or trusted contact destinations).
- Video uses poster/fallback image; autoplay only muted/inline where browser permits, with controls or pause option when motion is present.
- On reduced-motion preference, render static poster rather than autoplaying motion. On mobile/slow connection, prefer poster or optimized media.
- Slideshow supports multiple ordered images and accessible pause/previous/next controls; empty hero configuration falls back to safe branded static layout.

### FR-03 Portfolio and project detail
- Published project fields: title, slug, category, short summary, optional story/location, cover, ordered media array, featured flag, sort order, SEO title/description.
- Media items can be photos or video, with alt text/caption, dimensions/size where available and optional poster.
- Filter by active category, show meaningful empty states; no drafts or unpublished categories publicly exposed.
- Fullscreen viewer with close, keyboard Escape, next/previous and accessible labels. Avoid downloading all high-resolution assets up front.
- Unique stable slugs; preserve or redirect old slugs if changed after publication.

### FR-04 Services and categories
- Admin CRUD, active/inactive state, display order and slug; new categories/services do not require code changes.
- Service may optionally link to a related category or selected projects.
- Deleting a category used by projects must be blocked until reassigned or explicitly handled.

### FR-05 About, contacts, brand and social links
- Owner edits brand name/logo, about/bio/profile, service locations, phone/WhatsApp/email, and social URLs.
- Validate telephone and URL fields; show contact actions only when valid and configured.
- WhatsApp click creates a prefilled generic inquiry message (editable in CMS) without collecting visitor data in the app.
- No fixed prices displayed unless scope changes.

### FR-06 Admin CMS
- Dashboard with counts for published/draft projects, active services/categories, and quick links.
- Create/edit/delete with form validation, save feedback, loading/error states, confirm destructive actions.
- Draft/published status, featured toggles, ordered galleries and media preview.
- Media upload progress, validation, retry messaging, and safe replacement/deletion rules.
- Admin changes should be reflected publicly without redeploying.

### FR-07 Authentication and authorization
- Admin-only login/logout/session-check; no public signup endpoint.
- Recommended: password hash (Argon2id or bcrypt), server-issued session/JWT in Secure/HttpOnly/SameSite cookie as deployment permits, short-lived access, and CSRF protection appropriate to cookie design.
- Enforce authorization on every admin endpoint server-side; rate-limit login and avoid exposing whether an admin username exists.
- Admin account provisioned securely outside public registration; reset/recovery procedure must be defined before launch.

### FR-08 SEO and sharing
- Unique title/description/canonical for public pages, project slugs, social sharing metadata and image, sitemap, robots directives.
- Never index admin pages or unpublished projects. Structured data only for verified business facts.
- React SPA SEO rendering strategy must be chosen: prerender/static generation or SSR for key public routes if crawlability requires it; verify actual rendered metadata before launch.

## 7. Data architecture (proposed Mongoose collections)

**AdminUser**: `_id`, `email` (unique), `passwordHash`, `role='admin'`, `isActive`, `lastLoginAt`, timestamps. Never serialize password hash.

**Category**: `_id`, `name`, `slug` (unique), `description?`, `coverMediaId?`, `sortOrder`, `isActive`, timestamps.

**Service**: `_id`, `name`, `slug` (unique), `summary`, `description?`, `coverMediaId?`, `relatedCategoryIds[]`, `sortOrder`, `isActive`, timestamps.

**MediaAsset**: `_id`, `provider`, `providerAssetId` (unique), `type=image|video`, `secureUrl`, `thumbnailUrl?`, `posterUrl?`, `width?`, `height?`, `duration?`, `bytes`, `altText?`, `caption?`, `uploadedBy`, timestamps. Restrict URL hosts to approved media provider.

**Project**: `_id`, `title`, `slug` (unique), `summary`, `description?`, `location?`, `categoryId`, `coverMediaId`, `mediaItems[{mediaId, sortOrder, caption?, altText?}]`, `status=draft|published`, `isFeatured`, `sortOrder`, `seoTitle?`, `seoDescription?`, `publishedAt?`, timestamps. Require cover and at least one valid media item for publish.

**SiteSettings** (singleton): `brandName`, `logoMediaId?`, `tagline?`, `serviceAreas[]`, `phone?`, `whatsapp?`, `email?`, `socialLinks`, `about{headline,bio,profileMediaId?}`, `hero{mode,headline,subtitle,videoMediaId?,posterMediaId?,slideshowMediaIds[],ctaPrimary,ctaSecondary}`, `featuredProjectIds[]?`, `seoDefaults`, `updatedAt`.

Indexes: unique slugs and admin email; project `status/categoryId/publishedAt`; service/category active sort; media provider ID. Use reference validation and sanitize fields before output.

## 8. API contracts (proposed `/api/v1`)

### Public, read-only
| Method | Endpoint | Result |
|---|---|---|
| GET | `/site` | Public-safe branding, hero, about/contact/social settings |
| GET | `/categories` | Active categories |
| GET | `/services` | Active services |
| GET | `/projects?category=slug&featured=true&page=1&limit=12` | Paginated published project summaries |
| GET | `/projects/:slug` | Published project details or 404 |

### Admin/auth
| Method | Endpoint | Action |
|---|---|---|
| POST | `/auth/login` | Authenticate admin, set session cookie |
| POST | `/auth/logout` | Invalidate/clear session |
| GET | `/auth/me` | Current admin identity or 401 |
| GET/POST | `/admin/projects` | List drafts/all; create project |
| GET/PATCH/DELETE | `/admin/projects/:id` | Read/update/delete project |
| PATCH | `/admin/projects/:id/status` | Publish/unpublish with validation |
| GET/POST | `/admin/categories` | List/create categories |
| PATCH/DELETE | `/admin/categories/:id` | Edit/delete category |
| GET/POST | `/admin/services` | List/create services |
| PATCH/DELETE | `/admin/services/:id` | Edit/delete service |
| GET/PATCH | `/admin/site` | Read/update site settings |
| POST | `/admin/media/upload-authorize` | Validate requested media upload and issue short-lived signed upload instructions, if provider supports |
| POST | `/admin/media/complete` | Verify completed upload/provider metadata before storing media record |
| GET/DELETE | `/admin/media/:id` | Inspect/delete unused asset with reference checks |

Use standard JSON response envelope: `{ "data": ..., "meta": ... }` on success; `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }` on error. HTTP 400 invalid syntax, 401 unauthenticated, 403 forbidden, 404 absent/unpublished, 409 conflict, 413 too large, 429 rate-limited, 500 unexpected. Do not leak internal stacks or credentials.

## 9. Media and performance architecture

- Use managed storage/CDN for photos/videos; server controls authorization and signs/validates uploads. Never expose a provider API secret to the browser.
- Allowlist MIME types and verify file signatures/provider metadata. Enforce configurable per-file limits; exact size/duration limits are decided after sample media and provider selection.
- Generate responsive image variants and modern formats when available; serve appropriate sizes, use lazy loading below fold, explicit aspect ratios, placeholders, and descriptive alt text.
- For video, use adaptive delivery/optimized streaming where provider supports; never force full-resolution downloads as background. Provide poster and reduced-motion fallback.
- Protect against orphaned assets: reference checks, staged deletion or cleanup job. Do not remove assets still used by published content.
- Set caching policy for versioned media and avoid shipping original camera-resolution files directly to visitors.

## 10. Security, privacy and reliability

- HTTPS in production; secrets in server environment, never in Vite variables or Git; `.env.example` contains names only.
- Restricted credentialed CORS (if cookie auth), cookie configuration per deployment, CSRF defense, Helmet/security headers, request validation, sanitized rich text, no unsafe HTML injection.
- Rate limiting on login, uploads and mutation endpoints; request size limits, audit-worthy admin changes, safe logging (no credentials/tokens).
- Media usage rights: only publish content the owner is authorized to show, especially wedding/event subjects and minors; provide takedown/update process.
- Privacy page accurately states analytics, cookies, hosting/media providers and contact methods actually used; no fabricated legal compliance claims.
- Backups for MongoDB and media, restore procedure, monitoring and error alerts; avoid destructive deployment without rollback plan.
- Public endpoints must never expose admin emails, draft projects, provider private IDs/secrets, or other private fields.

## 11. UI/UX design system

**Direction:** premium cinematic storytelling, strong photo hierarchy, restrained motion, uncluttered navigation, generous whitespace, editorial typography.

- **Dark theme:** charcoal/black surfaces, warm neutral text, understated accent.
- **Light theme:** off-white/neutral surfaces, dark readable text, same accent and layout rhythm.
- Responsive breakpoints chosen from actual content; mobile-first; avoid horizontal overflow.
- Components: navbar/theme toggle, hero, project card/grid/filter, service card, image/video viewer, CTA strip, footer, admin sidebar, upload zone, content editor, confirmation modal, toast, skeleton and empty state.
- Keyboard-operable controls, visible focus, semantic landmarks, image descriptions, accessible form labels, reduced-motion support, sufficient contrast.
- No fabricated testimonials, awards, project counts or client names in production content. Use clearly labeled placeholders until real assets arrive.

## 12. Frontend and backend structure

```
FrameCraft-Studio/
  prd.md
  stitch-design.zip                 # after UI design export
  client/
    src/
      app/                          # router, providers, theme
      components/                   # reusable UI
      features/                     # portfolio, services, site, auth, admin
      pages/                        # public and admin pages
      lib/                          # API client, utilities
      assets/
    .env.example
  server/
    src/
      config/
      modules/                      # auth, projects, categories, services, media, site
      middleware/
      utils/
      app.js
      server.js
    .env.example
  .gitignore
```

Use modular route/controller/service/model/validation layers where complexity justifies it. Keep public and admin API contracts explicit. Avoid unnecessary microservices.

## 13. Validation and edge cases

- Empty portfolio/category: clear empty state, no broken UI.
- Deleted/inactive category: prevent accidental orphan projects; handle old links gracefully.
- Missing/failed video: show fallback poster and retain CTAs.
- No hero media: show safe static default.
- Slow network: skeletons, optimized thumbnails and retry for failed loads.
- Invalid upload, oversized media, duplicate slug, missing cover, unauthorized access: actionable admin error, no partial publication.
- Session expiry during edit: prompt re-login and preserve unsaved draft locally where safe.
- WhatsApp/phone not configured: hide broken buttons and show another configured contact method.
- Unpublished project direct URL: 404; never leak draft data.
- Reduced motion: disable autoplay/slideshow auto-advance by default.

## 14. Testing and acceptance criteria

### Public
- [ ] All public pages render at common mobile, tablet and desktop widths.
- [ ] Both themes work, respect system preference and persist manual choice.
- [ ] Video/slideshow hero switches from CMS; poster fallback and reduced-motion behavior work.
- [ ] Category filtering and project detail routing work for published content.
- [ ] Gallery viewer works with keyboard, touch and close controls.
- [ ] WhatsApp/phone CTAs open correct destinations; no fixed prices shown.
- [ ] Missing content, failed media and 404 states are usable.

### Admin
- [ ] Only authenticated admin can access dashboard and mutation APIs.
- [ ] Login, logout, expired session and failed login paths work.
- [ ] Admin can CRUD categories/services and projects; status and featured controls work.
- [ ] Drafts never appear publicly; publish requires valid cover/gallery/category.
- [ ] Admin can upload, reorder and remove unused media; referenced media deletion is guarded.
- [ ] Admin can edit hero, about, contact/social, branding and SEO settings.
- [ ] Validation errors are clear and destructive actions require confirmation.

### Release checks
- [ ] `npm run build` passes for frontend; backend starts with valid env configuration.
- [ ] API integration tests cover success, validation, unauthorized access and conflicts.
- [ ] Responsive layout, accessibility keyboard paths and real-device media behavior reviewed.
- [ ] Public metadata/canonical/sitemap verified in actual rendered pages.
- [ ] No secrets in Git tracked files, client bundle, logs or screenshots.
- [ ] Production HTTPS, domain, CORS/cookies, storage and backup settings verified.
- [ ] Client approves all published content and media permissions.

**Testing rule:** These are targets, not claims of tests already performed.

## 15. Delivery phases and approval gates

1. **PRD approval:** Review this document; confirm remaining business and architecture assumptions.
2. **Stitch UI/UX:** Create design prompt, review public + admin screens, export `stitch-design.zip`.
3. **Workspace:** Save approved `prd.md` and Stitch assets; inspect design before code.
4. **Frontend:** Implement responsive pages with mock data; review UX and build.
5. **Backend:** Implement data models, auth, media integration and APIs; test.
6. **Integration:** Replace mocks, verify owner publishing and public browsing.
7. **Production readiness:** Security, accessibility, SEO, performance, backups and deployment review.
8. **Launch:** Deploy only after owner approval; verify live contact links and CMS workflows.

Do not move to the next phase before the current phase is reviewed.

## 16. Outstanding configuration before implementation

These are **not blockers for drafting this PRD** but must be settled before corresponding work:

- Real business/studio name, logo, colors and copy.
- Real contact phone/WhatsApp, email, social URLs and service-area wording.
- Owner-approved photos/videos and permission to publish them.
- Selected media provider, upload limits, storage budget and hosting providers.
- Admin initial account provisioning and password recovery method.
- Final privacy disclosure and whether analytics are enabled.
- SEO rendering strategy for public dynamic project pages.

**Recommended next step:** Review and approve this PRD as the baseline, then generate the detailed Google Stitch UI/UX prompt. Do not start implementation yet.
