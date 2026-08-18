# Backend Master Plan — RV Studio Platform API

> Status: **Design only. No backend code is to be written from this document until Phase 1 is approved.**
> Source of truth for the future Node.js backend project.
> Derived from a file-level analysis of the existing `rvstudio-p-admin` React/Vite/TypeScript admin dashboard (76 passing Vitest tests, 31 test files, at time of writing).
> Anything that could not be determined from the existing code is explicitly marked **UNKNOWN / REQUIRES DECISION**.

---

## 1. Executive Summary

The RV Studio platform currently consists of a single React/Vite/TypeScript admin dashboard that talks **directly** to Firebase Firestore (via a browser SDK) and Cloudinary (via unsigned uploads). There is no backend. A public photography website is planned and will consume the same content.

This plan defines a standalone Node.js + TypeScript backend that becomes the only writer/reader of business data, serving two consumers:

1. **Admin dashboard** — authenticated CRUD, moderation, media management, imports/exports.
2. **Public website** — anonymous, cacheable, published-content-only reads plus form submissions.

The dominant architectural constraint is **infrastructure replaceability**: Firestore → MongoDB → PostgreSQL, Cloudinary → S3/other, Firebase Auth → JWT/other, all without touching domain, application, controller or API contracts. Every decision below is filtered through that constraint.

Key recommendations:

| Decision | Recommendation | Section |
| --- | --- | --- |
| Framework | **Fastify 5 + TypeScript** | 6 |
| Language | TypeScript, strict | 7 |
| Architecture | Clean Architecture, feature modules, domain-specific repositories | 8–10 |
| Validation | Zod, one schema per DTO, shared with OpenAPI generation | 24 |
| DB (phase 1) | Firestore behind repository interfaces, **restructured into per-entity collections** | 12, 40 |
| Media | `MediaProvider` port + Cloudinary adapter, signed uploads, usage tracking | 16, 17, 29–31 |
| Auth | `AuthProvider` port + Firebase Admin SDK token verification, custom claims for roles | 14, 15 |
| Pagination | Offset/page for admin, opaque cursor for public feeds | 25 |
| Public API | Separate `/api/v1/public/*` namespace, DTO-filtered, cache-first, aggregated `/public/home` | 21, 35 |

Six pre-existing architectural problems were found in the admin that the backend must fix; they are listed in §3.4 and tracked as risks in §48.

---

## 2. Existing Project Analysis

### 2.1 Stack and tooling

- React 19, Vite 8, TypeScript ~6, React Router 7, Firebase JS SDK 12. Scripts: `dev`, `build` (`tsc -b && vite build`), `lint` (ESLint 10), `preview`, `test` (`vitest run`). No backend dependency of any kind.
- Layered structure already matches Clean Architecture: `src/features/<feature>/{domain,data,presentation}`, `src/infrastructure/{firebase,cloudinary,mock}`, `src/app/{config,providers,router}`, `src/core/{errors,permissions,types}`, `src/shared/{ui,components,layouts,data}`.
- Repository interfaces live in `domain/repositories`; mock implementations in `data/repositories`; Firestore adapters in `src/infrastructure/firebase`. A single `RepositoryProvider` performs composition-root wiring and falls back to mocks when Firebase config is absent.
- Control documents already exist and are actively maintained: `PLAN.md`, `TASKS.md`, `PROGRESS.md`, `CHANGELOG.md`, `BUGS.md`, `ARCHITECTURE.md`, `REQUIREMENTS.md`, `UIUX.md`, plus `docs/requirements/phase-NN-*.md`.

### 2.2 Data access reality (critical)

- All content (except media assets) is stored in **one Firestore collection `contentRecords`** with an envelope `{ contentType, name, status?, payload, createdAt, updatedAt }`. Document ID is `${contentType}-${uuid}` on create; imports/singletons use caller-supplied IDs.
- Media metadata lives in a separate flat collection `mediaAssets`.
- **All filtering, searching, sorting and pagination happen client-side after reading the entire collection.** There are no Firestore composite indexes and no `where`/`orderBy`/`limit` usage in the read path. A 15-second in-memory cache and in-flight dedupe partially mask the cost.
- `firestore.rules` grants read/write on `mediaAssets` and `contentRecords` to a **single hard-coded email** (`request.auth.token.email == 'rvstudioin@gmail.com'`); everything else is denied. There are no roles or custom claims server-side.
- Cloudinary uploads are **unsigned** from the browser using a public preset. `remove(publicId)` deliberately throws — there is **no delete path for physical media today**.
- `getUsages()` on the Firestore media repository always returns `[]` — media usage tracking exists only in the mock (`MediaUsageIndex`).

### 2.3 Feature status

| Area | Status | Evidence |
| --- | --- | --- |
| Media library (list, filter, sort, paginate, upload, queue, archive, publish) | **IMPLEMENTED** (Firestore + Cloudinary) | `MediaLibraryPage`, `MediaAssetRepository`, `uploadQueue`, `CloudinaryMediaStorageService` |
| Media usage tracking / delete-guard | **PARTIALLY IMPLEMENTED** — mock only, Firestore returns `[]`; Cloudinary delete throws | `FirestoreMediaAssetRepository.getUsages`, `MediaUsageIndex` |
| Portfolio projects (CRUD, publish, archive, search, filter, sort, paginate) | **IMPLEMENTED** | `FirestorePortfolioProjectRepository`, `PortfolioPage` |
| Portfolio categories + subcategories | **PARTIALLY IMPLEMENTED** — mock-only repository | `MockPortfolioCategoryRepository` wired unconditionally |
| Portfolio clients | **PARTIALLY IMPLEMENTED** — static seed array in context, no repository | `RepositoryProvider` exposes `portfolioClients` |
| Home composition (sections, ordering, draft/publish) | **PARTIALLY IMPLEMENTED** — mock-only repository | `MockHomePageRepository` wired unconditionally |
| Carousels (CRUD, reorder, 9-position overlay, live preview, ≤10 active, import/export) | **IMPLEMENTED** | `CarouselsPage`, `FirestoreCarouselRepository` |
| Recent Works (tiles, layouts, section config, import/export) | **IMPLEMENTED** | `RecentWorksPage`, `FirestoreRecentWorksRepository` |
| Services (CRUD, filters, views, section config, import/export) | **IMPLEMENTED** | `ServicesPage`, `FirestoreServiceRepository` |
| Packages (CRUD incl. delete, section config, import/export) | **IMPLEMENTED** | `PackagesPage`, `PackageDataExchange` |
| Videos (CRUD, categories, sources, import/export) | **IMPLEMENTED** | `VideosPage`, `FirestoreVideoRepository` |
| Blog (articles, categories, publish/archive) | **IMPLEMENTED** (no delete, no import) | `BlogPage`, `FirestoreBlogRepository` |
| People / team (CRUD, reorder, delete) | **IMPLEMENTED** | `PeoplePage`, `FirestorePeopleRepository` |
| About Us (copy, highlights, team block, import/export) | **IMPLEMENTED** | `AboutUsPage`, `FirestoreAboutRepository` |
| Testimonials (CRUD, moderation, reorder, filters, import/export) | **IMPLEMENTED** | `TestimonialsPage`, `FirestoreTestimonialRepository` |
| Contact enquiries inbox (read/replied/archive) | **IMPLEMENTED** — no public submission endpoint exists | `ContactPage`, `FirestoreContactRepository` |
| Contact details (emails, phones, addresses, social links) | **IMPLEMENTED** | `ContactDetailsPage` |
| SEO settings (site-level) | **PARTIALLY IMPLEMENTED** — mock-only repository | `MockSeoRepository` wired unconditionally |
| Per-entity SEO (`{title, description, canonical}`) | **IMPLEMENTED** as an inconsistent inline object on 7 entities | see §11.3 |
| Authentication | **PARTIALLY IMPLEMENTED** — Firebase email/password, single hard-coded admin email, client-side check | `FirebaseAuthProvider` |
| Authorization | **PARTIALLY IMPLEMENTED** — 12 permission keys, 3 roles, all client-side; role hardcoded to `admin` on login | `core/permissions/permissions.ts` |
| Import/export (JSON + CSV, review-before-write dialog) | **IMPLEMENTED** for carousels, recent works, services, packages, videos, testimonials, about | `DataExchangeDialog`, `*DataExchange.ts` |
| Audit logging | **MISSING** | no activity log anywhere |
| Public website APIs | **MISSING** | no public consumer exists yet |
| Bulk actions (multi-select) | **MISSING** | only single-record actions and reorder exist |
| Duplicate / restore-from-archive / preview-token | **MISSING** | archive exists; restore is only "publish again" |
| Scheduled publishing | **MISSING** | `publishedAt` is set on publish only (blog) |
| Slug uniqueness enforcement | **PARTIALLY IMPLEMENTED** — only `MockPeopleRepository` and `MockCarouselRepository` check | no server-side constraint |
| Offline handling | **PARTIALLY IMPLEMENTED** — error/retry states per page, no queueing | `ErrorState`, `LoadingState` |
| Tests | **IMPLEMENTED** for domain/mocks (31 files) | no adapter, router, auth, or DOM tests |

### 2.4 Architecture problems found (must be fixed by the backend)

1. **Single-collection storage with client-side querying** does not scale and cannot be indexed; every list view reads the whole collection.
2. **Secrets/authorization at the edge**: authorization is a hard-coded email in security rules plus a client-side check; the browser holds full write access to all content.
3. **Media lifecycle is incomplete**: no physical delete, no usage index, so orphaned Cloudinary assets accumulate and referenced media can be removed from the library.
4. **No audit trail** for content changes.
5. **Inconsistent SEO**: seven entities carry an ad-hoc `seo?: {title, description, canonical}` while site-level SEO is a separate mock-only record; no slug/canonical validation or uniqueness.
6. **Reorder is a non-atomic N-write loop** (`reorder` issues sequential updates), so concurrent reorders can interleave.

---

## 3. Implemented vs Missing — backend impact summary

| Bucket | Items |
| --- | --- |
| **IMPLEMENTED** (backend must preserve behaviour and contracts) | media library, portfolio projects, carousels, recent works, services, packages, videos, blog, people, about, testimonials, enquiries inbox, contact details, import/export flows, status lifecycle `draft/published/archived`, ordering fields |
| **PARTIALLY IMPLEMENTED** (backend must complete) | portfolio categories/clients, home composition, SEO settings, media usage, auth/authz, slug uniqueness, offline error semantics |
| **PLANNED** (documented in `PLAN.md`, not built) | bulk operations, deeper responsive/a11y coverage, remaining sections adopting the import dialog |
| **MISSING** (new backend capability) | audit logging, public APIs, public form submission with rate limiting, signed uploads, media delete, redirects, caching, scheduled publishing |
| **UNKNOWN / REQUIRES DECISION** | public website routes and page composition; whether bookings differ from enquiries; multi-admin requirements; hosting target; whether the public site is SSR/SSG or SPA; retention policy for enquiries |

---

## 4. Architecture Goals

1. **Infrastructure independence** — domain and application layers import no SDKs. Swapping Firestore/Cloudinary/Firebase Auth touches only `infrastructure/`.
2. **Contract stability** — HTTP contracts are versioned and decoupled from storage documents; DTO ⇄ domain mapping is explicit.
3. **Two-audience separation** — admin and public APIs are separate namespaces with separate DTOs, auth, caching and rate limits.
4. **Server-authoritative rules** — validation, authorization, slug uniqueness, publish rules, media-usage guards and ordering are enforced server-side only.
5. **Auditable** — every admin mutation is attributable.
6. **Operable** — structured logs, request IDs, health checks, predictable errors, no stack traces on the wire.
7. **Incrementally adoptable** — the admin can migrate feature-by-feature from direct Firestore access to the API without a big-bang cutover.

Non-goals for v1: multi-tenancy, GraphQL, real-time subscriptions, a visual page builder, i18n content variants.

---

## 5. Technology Decision

| Concern | Choice | Rationale |
| --- | --- | --- |
| Runtime | Node.js 22 LTS | native fetch, stable ESM, long support window |
| Language | TypeScript (strict, ESM) | shared mental model with the admin; compile-time contracts |
| HTTP | Fastify 5 | see §6 |
| Validation | Zod 3 + `fastify-type-provider-zod` | one schema drives runtime validation, TS types and OpenAPI |
| DB (v1) | Firebase Firestore via **firebase-admin** | reuses existing data; admin SDK bypasses browser rules and enables real queries/indexes |
| Media (v1) | Cloudinary Admin/Upload API via signed requests | already the media host; adds delete + signature support the browser lacks |
| Auth (v1) | Firebase Auth ID-token verification via firebase-admin | existing accounts keep working; custom claims carry roles |
| Logging | Pino (built into Fastify) + request IDs | structured JSON logs, low overhead |
| Testing | Vitest + Supertest-style inject + Firestore emulator | matches admin tooling; no prod credentials in tests |
| Docs | `@fastify/swagger` + `swagger-ui`, generated from Zod schemas | contract stays in sync with code |
| Container | tsyringe or a hand-rolled composition root | see §10.4 — **REQUIRES DECISION**, default: hand-rolled |

---

## 6. Node.js Framework Decision — **Fastify**

| Criterion | Express 5 | Fastify 5 | NestJS 11 |
| --- | --- | --- | --- |
| Clean Architecture fit | neutral (you build it) | neutral (you build it) | opinionated DI/modules; can fight Clean Architecture boundaries |
| Feature modules | manual routers | first-class encapsulated plugins with scoped hooks | first-class modules |
| TypeScript quality | types are bolted on | native types + type providers (Zod) | excellent but decorator/metadata heavy |
| Validation + OpenAPI | manual | schema-first, OpenAPI generated from the same schemas | class-validator + Swagger decorators |
| Performance | baseline | ~2–3× Express throughput, low-overhead JSON serialization | Express/Fastify underneath + DI overhead |
| Learning/maintenance cost for a small team | lowest | low | highest (modules, providers, decorators, DI lifecycles) |
| Testability | fine | `app.inject()` needs no socket | fine but heavier bootstrap |
| Migration risk | low | low | framework lock-in via decorators in every layer |

**Decision: Fastify.**

Why:

- The project's defining requirement is that **frameworks must not leak into business logic**. NestJS encourages decorators and DI tokens across layers, which is exactly the coupling we are trying to avoid; with Fastify, controllers are thin functions in `presentation/` and everything below is plain TypeScript.
- Fastify plugins map cleanly onto the existing **feature-module** structure (`media`, `portfolio`, `carousel`, …) with encapsulated hooks (auth, rate limits) per module.
- Schema-first routing means **validation, response serialization and OpenAPI come from one Zod schema**, removing an entire class of contract drift.
- Public read endpoints are serialization-heavy; Fastify's fast JSON path directly benefits the public website.
- The team already runs Vitest; `app.inject()` gives full HTTP tests with no server socket and no extra tooling.

Express was rejected as offering nothing Fastify does not, with weaker typing. NestJS was rejected as over-scoped for ~20 modules of mostly-CRUD, and as an architectural lock-in risk.

---

## 7. TypeScript Decision

TypeScript, `strict: true`, `noUncheckedIndexedAccess`, ESM, path aliases per module.

- **Type safety across a port-heavy design**: every port (`MediaProvider`, `AuthProvider`, `XRepository`) is an interface; adapters are compile-time checked against it, which is what makes provider swaps safe.
- **DTO contracts**: Zod schemas infer request/response types, so a contract change fails the build rather than production.
- **Shared vocabulary with the admin**: entity shapes, status unions and permission keys already exist in TS and can be ported nearly verbatim (`draft|published|archived`, `PermissionKey`, `PaginatedResult<T>`).
- **Refactor safety** for the planned DB/media/auth migrations, which are large mechanical changes.
- Optional future win: publish a `@rvstudio/api-contracts` package (Zod + inferred types) consumed by both the admin and the public site.

---

## 8. Clean Architecture

```
presentation/   HTTP: routes, controllers, DTOs, mappers, OpenAPI schemas
application/    use cases, orchestration, transactions, authorization checks, port usage
domain/         entities, value objects, domain services, repository & provider PORTS, domain errors
infrastructure/ adapters: Firestore repos, Cloudinary provider, Firebase auth, cache, logger
```

Direction of dependencies: `presentation → application → domain`, `infrastructure → domain`. Nothing points into `presentation`. The domain imports nothing outside itself.

Composition happens once, at startup, in `app/container`.

---

## 9. Feature Architecture

One module per business capability, each with the four layers and its own Fastify plugin:

`auth`, `admins`, `media`, `home`, `carousel`, `recent-works`, `portfolio`, `services`, `packages`, `videos`, `blog`, `about`, `team`, `testimonials`, `contact`, `enquiries`, `social-links` (owned by `contact`), `seo`, `settings`, `activity-log`, `public` (read-only aggregation façade).

Rules:

- A module may depend on another module's **domain ports and DTOs**, never on its infrastructure.
- Cross-module reads go through an application service, not a foreign repository (e.g. `about` reads team members through `TeamQueryService`).
- The `public` module owns no data: it composes other modules' query services and maps to public DTOs.
- Do not create empty folders. A module gets `domain/entities` only when it has entities of its own.

---

## 10. Dependency Rules

1. `domain/**` may not import `firebase-admin`, `cloudinary`, `fastify`, `zod`, or any adapter.
2. `application/**` may import `domain/**` only; ports are injected as constructor arguments.
3. `infrastructure/**` implements `domain` ports; it may import SDKs. Adapters must never return SDK objects (e.g. Firestore `DocumentSnapshot`, Cloudinary responses) beyond their own boundary.
4. `presentation/**` may import `application/**` and DTO/mappers only; controllers never touch repositories.
5. Enforcement: ESLint `import/no-restricted-paths` (or `eslint-plugin-boundaries`) with layer zones, run in CI. A violation is a build failure, not a review comment.
6. **Ports are defined by the consumer** (domain), not by the adapter.

### 10.4 DI container — REQUIRES DECISION

Options: (a) hand-rolled composition root mirroring the admin's `RepositoryProvider` (zero magic, explicit, recommended default); (b) `tsyringe` (decorators, less boilerplate, adds reflect-metadata). Recommendation: start with (a); revisit if the wiring file exceeds ~300 lines.

---

## 11. Domain Model

Only entities evidenced by the existing project (or required by the architecture) are included. Every entity carries `createdAt`, `updatedAt` and, where noted, audit fields `createdBy`, `updatedBy`.

### 11.1 Identity & access

| Entity | Purpose | Key fields | Notes |
| --- | --- | --- | --- |
| `AdminUser` | Backend representation of an authenticated operator | `id` (provider UID), `email`, `displayName`, `role`, `status: active\|disabled`, `lastLoginAt` | Replaces today's hard-coded email allow-list |
| `Role` | Named permission bundle | `key: super_admin\|admin\|editor\|media_manager`, `permissions: PermissionKey[]` | Static config in v1, table later |
| `Permission` | Capability string | `module.action` | Extends the admin's 12 read keys with write/publish/delete |
| `Session` | Verified request principal (not persisted) | `userId`, `email`, `role`, `permissions`, `tokenExpiresAt` | Built per request from the auth port |

### 11.2 Media

| Entity | Purpose | Fields |
| --- | --- | --- |
| `MediaAsset` | Provider-agnostic record of one stored file | `id`, `provider` (`cloudinary\|s3\|…`), `providerAssetId` (Cloudinary `public_id`), `resourceType: image\|video`, `mimeType`, `format`, `fileName`, `originalName`, `publicUrl`, `thumbnailUrl`, `width?`, `height?`, `duration?`, `fileSize`, `checksum?`, `folder?`, `tags: string[]`, `title`, `altText`, `caption?`, `description?`, `status: draft\|published\|archived`, `createdBy`, `createdAt`, `updatedAt` |
| `MediaUsage` | Reverse index of references | `mediaId`, `entityType`, `entityId`, `field`, `createdAt` | Written transactionally with the referencing entity |
| `MediaFolder` | Optional logical grouping | `id`, `name`, `path`, `parentId?` | **Only if the UI needs it** — the current admin filters by tag, not folder. Default: model `folder` as a string on the asset; promote to an entity only when folder CRUD appears |

`MediaTag` and `MediaMetadata` are **not** separate entities: tags are a string array and metadata is intrinsic to the asset. Lifecycle: `draft → published → archived → (hard delete only when unused)`.

### 11.3 Content

| Entity | Purpose | Required | Optional | Relationships | Status | SEO | Media |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Carousel` | Hero slide | `name, slug, title, source, overlayAlignment, order, enabled, status` | `subtitle, keyword, description, ctaLabel, ctaUrl` | — | draft/published/archived | yes | 1 (media or external URL) |
| `RecentWorks` | Home tile composition (singleton `recent-works-main`) | `title, projectIds, items, layout, maxItems, featuredOnly, status` | `subtitle, description` | → `PortfolioProject`, → `MediaAsset` | draft/published/archived | via section | many (tiles) |
| `RecentWorksSectionConfig` | Section copy | `eyebrow, titlePrefix, titleEm, viewAllLabel, viewAllLink` | — | — | — | — | — |
| `PortfolioCategory` | Top-level grouping | `name, slug, status(active/archived)` | `subcategories[]` | ← projects | active/archived | yes (add) | optional cover |
| `PortfolioSubcategory` | Optional second level | `name, slug` | — | embedded in category | — | optional | — |
| `PortfolioClient` | Optional client | `name, slug, status` | — | ← projects | active/archived | no | optional logo |
| `PortfolioProject` | A shoot/story | `title, slug, categoryId, description, galleryMediaIds, featured, status` | `subcategoryId, clientId, location, date, coverMediaId, seo` | → category/subcategory/client/media | draft/published/archived | yes (+`ogImageMediaId`) | cover + gallery |
| `Service` | Offering | `title, slug, tagline, description, features, order, status` | `icon, featuredMediaId, galleryMediaIds, ctaLabel, ctaUrl, seo` | ← packages | draft/published/archived | yes | featured + gallery |
| `ServiceSectionConfig` | Section copy | `eyebrow, titlePrefix, titleEm` | — | — | — | — | — |
| `Package` | Priced bundle | `serviceId, name, slug, description, currency, pricingType, items[], status` | `price, locationSurcharge, validity, terms, seo` | → service | draft/published/archived | yes | optional |
| `PackageItem` | Deliverable line | `content, order` | — | embedded | — | — | — |
| `PackageLocationPricing` | Location-specific price | `packageId, locationLabel, surcharge, currency, order` | `notes` | → package | — | — | — | *(promotes today's single `locationSurcharge` number; see §11.5)* |
| `PackagesSectionConfig` | Section copy | `title, subtitle` | — | — | — | — | — |
| `Video` | Video entry | `title, slug, description, categoryId, source, status` | `thumbnailMediaId, relatedPortfolioProjectIds, seo, duration, tags` | → category, → projects | draft/published/archived | yes | thumbnail (+ Cloudinary asset when `source.type=cloudinary`) |
| `VideoCategory` | Grouping | `name, slug` | `description` | ← videos | — | optional | — |
| `BlogArticle` | Post | `title, slug, excerpt, content, categoryId, author, status` | `featuredMediaId, relatedProjectIds, relatedVideoIds, publishedAt, tags, seo` | → category/media/projects/videos | draft/published/archived | yes | featured |
| `BlogCategory` | Grouping | `name, slug` | `description` | ← articles | — | optional | — |
| `AboutPage` | Singleton `about-main` | `eyebrow, title, headingLine1, headingEm, headingLine2, subtitle, paragraphs[], highlights[], team, status` | `story, mission, vision, ctaLabel, ctaLink, est, imagePublicId, imageUrl` | → team members, → media | draft/published | yes (add) | 1 hero |
| `AboutHighlight` | Stat block | `label, value, order` | — | embedded | — | — | — |
| `TeamMember` (`Person`) | Team profile | `name, slug, role, shortBio, bio, order, status` | `portraitMediaId, socialLinks, seo` | ← about team block | draft/published/archived | yes | portrait |
| `Testimonial` | Client quote | `name, role, quote, featured, order, status` | `projectId, portraitMediaId, sourceLabel, sourceUrl, rating, videoUrl` | → project/media | draft/published/archived | no | portrait/video |
| `ContactDetails` | Singleton `contact-details` | `businessName, emails[], phones[], addresses[], socialLinks[], status` | `tagline, hours` | — | draft/published | no | no |
| `SocialLink` | Dynamic platform link | `platform, label, url, order` | `icon, enabled` | embedded in contact details | — | no | optional icon |
| `Enquiry` (`ContactEnquiry`) | Inbound message | `name, email, message, source, status, receivedAt` | `phone, internalNotes, meta(ip, userAgent, referer)` | — | unread/read/replied/archived | no | no |
| `BookingRequest` | Shoot request | `name, email, phone, serviceId?, packageId?, preferredDate, location, message, status` | — | → service/package | new/contacted/confirmed/cancelled | no | no | **REQUIRES DECISION** — no UI exists today; model only if the public site has a booking form |
| `HomePage` | Ordered section composition | `sections[], status` | `publishedAt` | → carousels/projects | draft/published | via SEO module | — |
| `SeoSettings` | Site-level defaults | `siteTitle, siteDescription, canonicalBaseUrl, robotsPolicy, sitemapEnabled` | `defaultSocialImageMediaId` | — | — | — | 1 |
| `SeoMetadata` | Reusable per-entity SEO (new) | `entityType, entityId, slug` | `seoTitle, metaDescription, canonicalUrl, robots, keywords[], og*, twitter*, schemaType` | polymorphic | — | — | `ogImageMediaId` |
| `Redirect` | Slug change support (new) | `fromPath, toPath, statusCode(301/302), enabled` | `reason, createdBy` | — | — | — | — |
| `ActivityLog` | Audit entry (new) | `actorId, action, entityType, entityId, at, requestId` | `before, after, ip, userAgent` | — | — | — | — |
| `SiteSettings` | Global switches | `maintenanceMode, defaultCurrency, timezone, contactRecipients[]` | — | — | — | — | — | **REQUIRES DECISION** — no UI today |

### 11.4 Entities deliberately NOT created

`MediaTag`, `MediaMetadata` (attributes, not entities); `CarouselSection` (carousels are ordered items, the home composition owns placement); `PortfolioItem` (gallery entries are `MediaAsset` references); `ServiceMedia`, `VideoTag`, `BlogTag` (arrays on the parent until tag management UI exists); `Page`/`PageSection` (no page-builder exists — `HomePage` is the only composed page).

### 11.5 Notable domain decisions

- **Optionality in portfolio is preserved**: `clientId`, `subcategoryId`, `coverMediaId` are optional; media exists independently of any project. This directly matches the "Prewedding → Disha & Dishant" and "Product → Adani → Tap/Shower" examples: category is required, everything below is optional.
- **Location pricing** is promoted from a single `locationSurcharge: number` to a `PackageLocationPricing` collection so locations are data, never code. The legacy scalar maps to a single row labelled "Default".
- **Testimonials gain `videoUrl`** (requirement mentions video testimonials; the current entity has no video field) — flagged as an additive change.
- **SEO is centralised** (§18) while entity-level `seo?` fields remain readable for backward compatibility during migration.

---

## 12. Database Architecture

- v1 keeps **Firestore** but abandons the single-collection design in favour of one collection per aggregate (§40). This is the only way to use indexes, `where`, `orderBy`, `limit` and cursors.
- All access goes through **domain-specific repository interfaces**. A generic `Repository<T>` is rejected as the primary abstraction because real queries (media usage, slug uniqueness, ordered reorder, status+category filters) are not expressible generically; a small generic base may still back the simple CRUD parts.
- Cross-document invariants (reorder, publish + audit, media usage) use Firestore transactions/batched writes; the repository port exposes a `UnitOfWork`/`runInTransaction` abstraction so Mongo/Postgres can implement it natively.

---

## 13. Repository Architecture

```
Controller → UseCase → RepositoryPort (domain) → FirestoreXRepository (infrastructure) → Firestore
                                               ↘ MongoXRepository (later)
                                               ↘ PostgresXRepository (later)
```

Port conventions:

- Methods are named for business intent (`listPublished`, `findBySlug`, `reorder`, `countReferencing`), not for storage operations.
- All list methods take a typed query object and return `PaginatedResult<T>` (reused from the admin: `{ items, page, pageSize, total, totalPages }`), plus `nextCursor?` for public feeds.
- Repositories return **domain entities**, never storage documents.
- Each port ships with: a Firestore adapter, an **in-memory adapter for tests** (mirroring today's mock repositories), and later Mongo/Postgres adapters.
- Uniqueness (slug) is enforced in the repository via a dedicated index document/unique index, surfaced as `ConflictError('DUPLICATE_SLUG')`.

---

## 14. Authentication Architecture

```
Admin React ──ID token──▶ authenticate hook ──▶ AuthService ──▶ AuthProvider (port)
                                                                 └▶ FirebaseAuthProvider (firebase-admin verifyIdToken)
                                                                 └▶ JwtAuthProvider (later)
```

- Port: `AuthProvider { verifyToken(raw): Promise<AuthenticatedPrincipal>; getUser(id): Promise<AuthUser>; setRole(id, role): Promise<void>; revokeSessions(id): Promise<void> }`.
- `AuthenticatedPrincipal { providerUserId, email, emailVerified, claims }` — a plain domain type. **Firebase `UserRecord`/`DecodedIdToken` must never leave the adapter.**
- `AuthService` maps a principal to an `AdminUser` + `Session` (role, permissions, status). A verified token for a disabled/unknown admin is rejected with `FORBIDDEN`, replacing today's hard-coded email check.
- The admin dashboard keeps Firebase client sign-in; it simply sends `Authorization: Bearer <idToken>`. Token refresh stays a client concern.
- Public endpoints are anonymous; a future `AUTH_PROVIDER=jwt` swap changes only the adapter and `.env`.
- **REQUIRES DECISION**: whether the backend also issues its own session cookie (needed if the public site ever authenticates users). Default: no, bearer tokens only.

---

## 15. Authorization Architecture

- Permission strings extend today's read-only keys with actions: `media.read|write|delete`, `portfolio.read|write|publish|delete`, `carousel.*`, `recent-works.*`, `services.*`, `packages.*`, `videos.*`, `blog.*`, `about.*`, `team.*`, `testimonials.*`, `contact.read|write`, `enquiries.read|write`, `seo.read|write`, `settings.write`, `media.usage.read`, `activity.read`, `admins.write`.
- Roles → permissions (config-driven, one source of truth shared with the admin UI):
  - `super_admin`: all.
  - `admin`: all except `admins.write`, `settings.write`.
  - `editor`: read + write + publish on content modules; no delete, no media delete.
  - `media_manager`: full media, read-only content.
- Enforcement is a per-route `requirePermission('portfolio.publish')` preflight hook; use cases additionally receive the `Session` for record-level rules (e.g. only `super_admin` may hard-delete media).
- Roles are carried in Firebase **custom claims**, set by the backend (`admins.write`), verified on every request. Claims are never trusted without `verifyIdToken`.
- Only one role (`super_admin`) is active at launch; the permission model is complete internally so no refactor is needed later.

---

## 16. Media Architecture

```
Admin React ─▶ POST /admin/media/upload-signature ─▶ MediaService ─▶ MediaProvider.createUploadSignature()
Admin React ─▶ direct upload to Cloudinary ────────────────────────────────────▶ Cloudinary
Admin React ─▶ POST /admin/media (register result) ─▶ MediaService ─▶ MediaRepository ─▶ DB
```

- `MediaProvider` port: `createUploadSignature(input)`, `finalize(providerResult)`, `remove(providerAssetId)`, `buildDerivedUrl(providerAssetId, transform)`, `probe(providerAssetId)`.
- `CloudinaryProvider` is the only adapter in v1; `S3Provider`/`LocalProvider` implement the same port later. Cloudinary transformation strings live **only** inside the adapter; the domain asks for semantic sizes (`thumbnail`, `card`, `hero`).
- `MediaService` (application) owns: registration, metadata updates, archive, delete-with-usage-guard, usage queries, batch orchestration.
- The database is the source of truth for metadata and relationships; Cloudinary only stores bytes. **Cloudinary folders are not the business taxonomy.**
- Payload discipline: list responses return `id, thumbnailUrl, title, type, status, width, height, fileSize`; full URLs/derivatives are computed on demand.

### 16.1 Media library capabilities (parity + gaps)

Parity with today: upload, preview (image/video), search, filter by type/status/tag, sort, paginate, select existing media, archive, publish.
New: batch upload (§30), folders (optional), usage inspection (§31), replace-asset, bulk tag/archive, hard delete with guard, duplicate detection by checksum.

---

## 17. Cloudinary Abstraction

Rules:

1. No file outside `infrastructure/media/cloudinary/**` may import the Cloudinary SDK or reference `cloudinary.*` APIs.
2. Cloudinary response objects are mapped to `StoredMediaResult` immediately; no `public_id`/`secure_url` naming escapes the adapter (`providerAssetId`/`publicUrl` are the domain names).
3. `provider` and `providerAssetId` are stored on every asset so a migration can rewrite URLs per provider without touching references.
4. The current browser-side **unsigned** preset upload is replaced by **signed** uploads (§29) — this also unlocks deletion, which the browser adapter cannot do today (`remove()` throws).
5. Cloudinary failures map to `PROVIDER_ERROR` (502) with a stable `details.provider` field; they never surface raw SDK errors.

---

## 18. SEO Architecture

One reusable model, applied by entity type:

```
SeoMetadata {
  entityType, entityId, slug,
  seoTitle?, metaDescription?, canonicalUrl?, robots?, keywords[]?,
  ogTitle?, ogDescription?, ogImageMediaId?,
  twitterTitle?, twitterDescription?, schemaType?
}
```

- Applies to: `Page(home/about/contact)`, `PortfolioCategory`, `PortfolioProject`, `BlogArticle`, `BlogCategory`, `Service`, `Package`, `Video`, `TeamMember`. Carousel and media SEO are **optional** and only stored when the site actually renders them (carousel already has `seo?` in the admin; keep it, do not extend).
- **Slug rules**: lowercase, `[a-z0-9-]`, 3–80 chars, generated from the title when omitted, unique **per entity type** (not globally), reserved list (`admin, api, assets, static, public, sitemap.xml, robots.txt, 404`).
- **Slug update** creates a `Redirect` from the old path to the new one (301) when the entity was previously published. Slug changes on drafts do not create redirects.
- **Duplicate slug** → `409 DUPLICATE_SLUG` with `details.suggestion` (`title-2`).
- **Canonical URL** defaults to `SeoSettings.canonicalBaseUrl + path`; explicit canonicals must be absolute, `https`, and same-origin unless `allowExternalCanonical` is set (**REQUIRES DECISION**, default: reject external).
- **Unpublished/deleted content**: public SEO endpoints return 404; sitemap and `robots` exclude them; redirects are consulted before 404 is returned.
- Validation: `seoTitle` ≤ 60 chars (warn, not error), `metaDescription` ≤ 160 (warn), robots ∈ the admin's existing `RobotsPolicy` union, `ogImageMediaId` must reference an existing published asset.

---

## 19. Content Management

Terminology is preserved from the admin: **`draft` | `published` | `archived`** for content; `draft | published` for singletons (`AboutPage`, `ContactDetails`, `HomePage`); enquiries keep `unread | read | replied | archived`; portfolio categories/clients keep `active | archived`.

Lifecycle rules:

| Transition | Endpoint | Rules |
| --- | --- | --- |
| create draft | `POST .../` | status forced to `draft`; slug validated |
| update draft | `PATCH .../:id` | allowed in any status; publishing state unchanged |
| publish | `POST .../:id/publish` | requires `*.publish`; validates required fields + SEO + referenced media exist; sets `publishedAt`, `publishedBy` |
| unpublish | `POST .../:id/unpublish` | returns to `draft`; public caches purged |
| archive | `POST .../:id/archive` | hidden from admin default lists and all public reads |
| restore | `POST .../:id/restore` | archived → `draft` (never straight to published) |
| delete | `DELETE .../:id` | soft by default; hard delete only for `super_admin` and only when unreferenced |
| duplicate | `POST .../:id/duplicate` | copies to a new `draft` with `-copy` slug — only for entities where the admin needs it (**REQUIRES DECISION**, no UI today) |
| schedule | — | **MISSING/PLANNED**; design leaves room via `publishAt` but v1 does not implement it |

Publishing is always explicit; public APIs never return `draft` or `archived` content.

---

## 20. Admin API Architecture

- Namespace: `/api/v1/admin/**`. Every route: authenticated, permission-checked, audited, never cached (`Cache-Control: no-store`).
- Standard collection contract (§25–28) on every list endpoint: `page`, `pageSize`, `search`, `status`, `sortBy`, `sortOrder`, plus module filters.
- Standard sub-resources: `/publish`, `/unpublish`, `/archive`, `/restore`, `/reorder`, `/duplicate` (only where meaningful), `/import`, `/export`.
- Import/export mirrors the existing `DataExchangeDialog` flow: `POST .../import/validate` (dry run, returns row-numbered errors + a summary) then `POST .../import` (idempotent upsert by stable ID). Export supports `format=json|csv`.
- Reorder is a single atomic call: `PATCH .../reorder { ids: string[] }` executed in one transaction, replacing today's N sequential writes.

---

## 21. Public API Architecture

- Namespace: `/api/v1/public/**`. Anonymous, `GET` only (except form submissions), aggressively cached, rate-limited.
- Returns **published content only**, mapped through dedicated public DTOs that strip: `status`, `createdBy/updatedBy`, `internalNotes`, audit fields, provider IDs, draft-only fields, and any admin-only metadata.
- Internal database IDs are replaced by slugs in URLs where a slug exists; IDs are still returned when the frontend needs a stable key.
- SEO block is included per resource; `/public/seo/:path` resolves page-level SEO and redirects.
- Pagination is cursor-based for feeds (blog, portfolio, videos) to keep responses stable while content changes.
- Every public response carries `Cache-Control: public, max-age=60, stale-while-revalidate=300` and an `ETag`.

### 21.1 Aggregated home endpoint — decision

`GET /api/v1/public/home` **returns a composed payload**: `carousel[]`, `recentWorks{section, items[]}`, `aboutPreview`, `servicesPreview[]`, `testimonials[]`, `contactSummary`, `seo`. Rationale: the public homepage otherwise needs 6+ round trips on first paint; the composition is read-only, already modelled in `HomePage.sections`, and fully cacheable. Business data is not duplicated — the endpoint composes the same query services used by the granular endpoints, which remain available for other pages.

---

## 22. API Standards

- Base: `/api/v1`; namespaces `/auth`, `/admin/**`, `/public/**`, `/internal/health`.
- JSON only; UTF-8; ISO-8601 UTC timestamps; `Content-Type: application/json` except uploads.
- Success:

```json
{ "success": true, "data": {}, "meta": { "requestId": "…", "page": 1, "pageSize": 20, "total": 42, "totalPages": 3 } }
```

- Error:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": { "fields": [{ "path": "slug", "message": "…" }] } }, "meta": { "requestId": "…" } }
```

- Headers: `X-Request-Id` (echoed), `X-RateLimit-*`, `ETag`/`If-None-Match` on public reads.
- Idempotency: `POST .../import`, `/upload/complete`, `/public/enquiries` accept an `Idempotency-Key` header; replays return the original result.
- Verbs: `PATCH` for partial updates (matches the admin's `Partial<Draft>` repositories); `PUT` is not used.

---

## 23. Error Standards

| Code | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | Schema/business validation failed (`details.fields[]`) |
| `UNAUTHORIZED` | 401 | Missing/invalid/expired token |
| `FORBIDDEN` | 403 | Authenticated but lacking permission, or disabled admin |
| `NOT_FOUND` | 404 | Resource or route missing |
| `CONFLICT` | 409 | Generic state conflict (e.g. stale version) |
| `DUPLICATE_SLUG` | 409 | Slug taken (`details.suggestion`) |
| `MEDIA_IN_USE` | 409 | Delete blocked (`details.usages[]`) |
| `INVALID_STATUS` | 422 | Illegal lifecycle transition |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | File type not allowed |
| `PAYLOAD_TOO_LARGE` | 413 | Body/file over limit |
| `RATE_LIMITED` | 429 | Throttled (`Retry-After`) |
| `PROVIDER_ERROR` | 502 | Cloudinary/auth provider failure |
| `DATABASE_ERROR` | 503 | Datastore unavailable/timeout |
| `INTERNAL_ERROR` | 500 | Unexpected (message is generic) |

The domain error hierarchy extends today's `AppError` (`validation|not_found|conflict|storage`) with `unauthorized`, `forbidden`, `rate_limited`, `provider`, `database`. A single error-mapping plugin converts domain errors to HTTP; stack traces are logged, never serialized.

---

## 24. Validation

- **Zod** everywhere: `body`, `params`, `query`, headers where relevant, and file metadata. Schemas live in `presentation/dto` and are the single source for OpenAPI.
- Layered: (1) schema/shape → 400; (2) domain invariants in entities/use cases (slug rules, publish preconditions, rating 1–5, pricing requires price, ≤10 active carousels, package item ordering) → 422/409; (3) referential checks (media exists, category exists, service exists) → 422 with the offending field.
- Frontend validation is never trusted; imports are validated row-by-row with the same row-numbered messages the admin already shows (`"… is required at row 3"`).
- URL fields: parsed with `new URL()`, scheme restricted to `https` (allow `http` only in development), plus SSRF checks (§32) for any URL the backend will fetch.

---

## 25. Pagination — decision

| Strategy | Firestore | Mongo | Postgres | Verdict |
| --- | --- | --- | --- | --- |
| Offset/page (`page`, `pageSize`, `total`) | supported but `offset` costs reads | `skip` | `OFFSET` | **Admin default** — the admin UI already shows "Page 1 of N" and page-size selectors (5/10/20) |
| Cursor (`cursor`, `limit`, `nextCursor`) | native (`startAfter`) | `_id`/sort-key based | keyset | **Public default** — stable, cheap, no `count()` |

Decision: support both behind one repository query type. Admin list endpoints return `meta.total/totalPages`; public feeds return `meta.nextCursor` and omit `total` (an optional `total` may be added per endpoint when cheap). Cursors are **opaque base64** of `{ sortValue, id }`, never a raw Firestore snapshot, so Mongo/Postgres can implement them identically. `pageSize` max 100, default 20.

---

## 26–28. Search, Filtering, Sorting

One shared query contract on every collection endpoint:

```
?page=1&pageSize=20
&search=term
&status=draft|published|archived|all
&sortBy=<field>&sortOrder=asc|desc
&<moduleFilter>=value
&cursor=<opaque>   (public feeds)
```

- **Search** v1: case-insensitive prefix/substring match on a denormalized `searchTokens` field (Firestore cannot do full text). Every writable entity maintains lowercase tokens of its searchable fields on save. **Future**: swap in Algolia/Typesense/Postgres FTS behind a `SearchPort` — flagged as a known limitation, not a blocker.
- **Filters** are whitelisted per module (e.g. media: `type`, `tag`, `folder`, `status`, `updatedSince`; portfolio: `categoryId`, `subcategoryId`, `clientId`, `featured`; packages: `serviceId`; videos: `categoryId`, `sourceType`; blog: `categoryId`, `author`, `tag`). Unknown filter keys → 400 (fail loud, no silent ignore).
- **Sorting** whitelisted per module, default `updatedAt desc` (matching the admin), plus `order asc` for manually ordered collections. Every sort field must have a matching index (§40).

---

## 29. Upload Architecture

Chosen flow: **signed direct-to-provider upload** (large files never traverse Node.js).

```
1. POST /api/v1/admin/media/upload-signature   { fileName, mimeType, size, folder?, tags? }
   → { uploadUrl, fields{...}, signature, expiresAt, uploadToken }
2. Browser PUT/POST directly to Cloudinary (XHR progress → existing uploadQueue states)
3. POST /api/v1/admin/media                    { uploadToken, providerAssetId, publicUrl, width, height, bytes, format, duration?, checksum? }
   → MediaAsset (persisted, status=draft)
```

- The `uploadToken` is a short-lived signed token binding the signature to the admin, file name, declared mime type and max size; step 3 rejects mismatches, so a client cannot register an arbitrary asset.
- Server-side re-verification: step 3 calls `MediaProvider.probe(providerAssetId)` to confirm the asset exists and that the reported type/size match. Declared MIME types are never trusted.
- Fallback proxied upload (`POST /admin/media/upload`, multipart, ≤10 MB) exists for environments where direct upload is blocked; it uses the same service path.
- Limits: images ≤ 15 MB, videos ≤ 200 MB (**REQUIRES DECISION** — confirm against Cloudinary plan); allowed types `image/jpeg|png|webp|avif`, `video/mp4|quicktime|webm`.
- Orphan cleanup: assets signed but never registered are swept by a scheduled job after 24 h using the provider's `created_at` and the absence of a DB record.

---

## 30. Batch Upload

- Client requests N signatures in one call: `POST /admin/media/upload-signature/batch { files: [...] }` → per-file signatures with a shared `batchId`.
- Files upload independently and in parallel (client-side concurrency ~3), each reporting progress into the existing `uploadQueue` reducer states (`queued → uploading → processing → completed | failed | cancelled`, with `retry`).
- Registration is batched: `POST /admin/media/batch { batchId, items[] }` → **207-style partial success** body:

```json
{ "success": true,
  "data": { "batchId": "…", "succeeded": [{ "index": 0, "asset": { } }],
            "failed": [{ "index": 2, "fileName": "x.mov", "error": { "code": "UNSUPPORTED_MEDIA_TYPE", "message": "…" } }] },
  "meta": { "total": 5, "succeededCount": 4, "failedCount": 1 } }
```

- One failed file never fails the batch. Failures are retryable per item (idempotent by `providerAssetId`).
- Duplicate detection by `checksum` (client-computed SHA-256, re-verified from provider metadata when available): duplicates return the existing asset with `meta.duplicate = true` instead of creating a second record.
- Rollback: registration failure leaves the provider asset orphaned; it is queued for the cleanup sweep rather than deleted inline (deletion could race a successful retry).

---

## 31. Media Usage

- Model: a normalized `mediaUsages` collection `{ mediaId, entityType, entityId, field, createdAt }` (queryable both directions), rather than an array embedded in the asset. Rationale: an asset used by dozens of entities would otherwise grow unbounded and be hard to update transactionally.
- Usage rows are written **in the same transaction** as the referencing entity save, by a shared `MediaReferenceService` that diffs previous vs next media IDs for known fields (`coverMediaId`, `galleryMediaIds`, `featuredMediaId`, `portraitMediaId`, `thumbnailMediaId`, `source.mediaId`, `imagePublicId`, `ogImageMediaId`).
- `GET /admin/media/:id/usage` answers "where is this used?" with `{ entityType, entityId, title, field, adminPath }` so the UI can link straight to the record.
- Delete rules:
  - archive: always allowed;
  - soft delete: allowed, asset hidden but bytes retained;
  - **hard delete: blocked with `409 MEDIA_IN_USE` and the usage list** unless `?force=true` **and** the caller is `super_admin`, in which case references are nulled and the action is audited.
- A nightly reconciliation job rebuilds usage rows and reports orphaned provider assets and dangling references (repairs today's `getUsages() → []` gap).

---

## 32. Security

| Control | Requirement |
| --- | --- |
| AuthN | Bearer ID token verified via provider on every admin request; clock skew tolerance ≤ 60 s |
| AuthZ | Permission check per route + record-level checks in use cases; disabled admins rejected |
| CORS | Explicit allow-list from env (admin origin, public site origin); credentials off; no wildcard in production |
| Rate limiting | Global per-IP; stricter buckets for `/auth/*`, `/public/enquiries`, `/public/bookings`, `/admin/media/upload-signature` |
| Spam/abuse | Public forms: honeypot field, min submit time, per-IP and per-email quotas, optional Turnstile/reCAPTCHA (**REQUIRES DECISION**) |
| Input | Zod validation everywhere; HTML fields sanitized server-side with an allow-list (the admin already ships `sanitizeHtml`; the backend must repeat it, never trust the client) |
| Headers | `helmet`-equivalent: HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, CSP for the docs UI |
| Body limits | JSON ≤ 1 MB; multipart ≤ configured file cap; `pageSize` ≤ 100 |
| File validation | Extension + declared MIME + provider-probed type must agree; SVG rejected (or sanitized) by default |
| SSRF | Any backend-fetched URL (video oEmbed, webhook callbacks, external thumbnails) resolved and checked against a private-IP deny list; redirects capped; scheme `https` only |
| Webhooks | Signature verification (Cloudinary `X-Cld-Signature` + timestamp window); replay protection; unverified requests dropped with 401 and logged |
| Secrets | Only in env/secret manager; never in the repo; **never `VITE_`-prefixed**; Cloudinary API secret and Firebase service account exist only on the server |
| Errors | Sanitized; no stack traces, provider payloads or query text on the wire |
| Audit | Every mutation logged with actor, entity, request ID |
| Enquiry data | PII minimised; retention policy **REQUIRES DECISION**; internal notes never exposed publicly |

Explicit non-trust list: frontend validation, Cloudinary metadata, Firebase claims without verification, external URLs, uploaded MIME types, `Idempotency-Key` uniqueness across tenants.

---

## 33. Middleware (Fastify hooks/plugins)

| Middleware | Scope | Purpose |
| --- | --- | --- |
| requestId | global | Generate/echo `X-Request-Id`; bind to logger and audit entries |
| logger (Pino) | global | Structured request/response logs; redacts `authorization`, `cookie`, PII fields |
| cors | global | Origin allow-list per environment |
| helmet | global | Security headers |
| bodyLimit | global | Payload caps |
| rateLimit | global + per-route buckets | Abuse protection |
| authenticate | `/admin/**`, `/auth/me` | Verify token → `request.session` |
| authorize(permission) | per admin route | Permission enforcement |
| validate (Zod type provider) | per route | Request/response schema enforcement |
| idempotency | selected POSTs | Replay-safe imports/uploads/form posts |
| cacheControl/ETag | `/public/**` | Cache headers + conditional responses |
| multipart | media fallback upload only | Streamed file handling |
| errorHandler | global | Domain error → HTTP mapping, sanitization |
| notFound | global | Consistent 404 body |

No middleware is added without a row in this table.

---

## 34. Audit Logging

- Collection `activityLogs`: `{ id, actorId, actorEmail, action, entityType, entityId, before?, after?, requestId, ip, userAgent, at }`.
- `action` examples: `content.create`, `content.update`, `content.publish`, `content.unpublish`, `content.archive`, `content.restore`, `content.delete`, `media.upload`, `media.delete`, `media.replace`, `import.apply`, `admin.role.change`, `settings.update`.
- Written asynchronously (fire-and-forget with a bounded queue) so auditing never blocks a request; failures are logged, not surfaced.
- `before`/`after` store diffs of changed fields only, with a size cap; secrets, tokens and full media binaries are never stored.
- Retention **REQUIRES DECISION** (suggest 180 days, then archive/export).
- Read API: `GET /api/v1/admin/activity-logs` (permission `activity.read`), filterable by entity, actor and date.

---

## 35. Caching

- v1 uses **in-process LRU + HTTP caching**; **no Redis** (single instance, low traffic, avoids premature ops burden).
- Layers: (1) `Cache-Control` + `ETag` on public responses (CDN/browser); (2) in-process cache for hot read models (`/public/home`, services, portfolio categories, SEO settings) keyed by `entity:version`; (3) repository-level short TTL for singletons.
- Invalidation is **event-driven**: publish/unpublish/archive/delete/reorder bump a per-module `contentVersion`, which is part of the cache key and the `ETag`. No time-based guessing.
- A `CachePort` (`get/set/del/bumpVersion`) is defined from day one so a `RedisCache` adapter can be dropped in when horizontal scaling arrives, with no call-site changes.
- Admin responses are never cached.

---

## 36. Performance

- **Eliminate the admin's full-collection reads** by moving to per-entity collections with indexed `where`/`orderBy`/`limit`.
- **N+1 avoidance**: batch media hydration (`getByIds`) for gallery-heavy responses; join-like reads use a single `in` query (chunked at 30 for Firestore) rather than per-item lookups.
- **Response shaping**: list DTOs are lean (no gallery arrays, no long descriptions); detail DTOs are complete; public DTOs omit admin fields entirely.
- Compression (gzip/br) on responses > 1 KB; `ETag` short-circuits repeat public reads.
- Reorder/publish/import use batched writes; imports are chunked (≤ 400 writes per batch for Firestore).
- Budgets (targets to verify in Phase 14): public cached read p95 < 100 ms, uncached < 400 ms; admin list p95 < 500 ms; upload signature < 150 ms.
- Cost control: Firestore reads per admin list ≈ `pageSize` (today it is the whole collection).

---

## 37. Testing

| Level | Scope | Tooling |
| --- | --- | --- |
| Unit | entities, value objects, use cases with in-memory ports, mappers, validators | Vitest |
| Contract/schema | Zod DTOs, error shapes, OpenAPI snapshot | Vitest |
| Repository | Firestore adapters against the **Firestore emulator** | Vitest + `firebase-tools` emulator |
| API/integration | routes via `app.inject()` with in-memory or emulator adapters | Vitest |
| Authorization | matrix of role × endpoint expecting 200/403 | Vitest |
| Provider integration | Cloudinary adapter against a sandbox account, tagged and excluded from CI default | Vitest (opt-in) |
| Security | rate limits, oversized payloads, bad tokens, SSRF vectors | Vitest |

Rules: no production credentials in tests; provider tests are isolated and skippable; every bug gets a regression test (mirrors the admin's `BUGS.md` practice); coverage gate on `domain/` and `application/` (suggest 85%).

---

## 38. Environment Configuration

```
NODE_ENV=development|test|production
PORT=8080
API_PREFIX=/api/v1
LOG_LEVEL=info
CORS_ORIGINS=https://admin.example.com,https://www.example.com

DATABASE_PROVIDER=firestore|mongo|postgres
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
# or GOOGLE_APPLICATION_CREDENTIALS=/path/to/sa.json
FIRESTORE_EMULATOR_HOST=          # tests only

AUTH_PROVIDER=firebase|jwt
AUTH_TOKEN_AUDIENCE=
JWT_SECRET=                       # only when AUTH_PROVIDER=jwt
SUPER_ADMIN_EMAILS=               # bootstrap only, replaced by AdminUser records

MEDIA_PROVIDER=cloudinary|s3|local
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=
CLOUDINARY_WEBHOOK_SECRET=

RATE_LIMIT_GLOBAL_PER_MINUTE=120
RATE_LIMIT_PUBLIC_FORM_PER_HOUR=5
MAX_IMAGE_UPLOAD_MB=15
MAX_VIDEO_UPLOAD_MB=200
CACHE_TTL_PUBLIC_SECONDS=60
```

Rules: schema-validated at boot (Zod) with fail-fast on missing/invalid values; `.env.example` committed, `.env` never; no secret is ever exposed to Vite (`VITE_*` stays limited to public Firebase web config and Cloudinary cloud name); production secrets come from the platform's secret manager.

---

## 39. Folder Structure

```
src/
  app/
    server.ts                  Fastify bootstrap
    config/                    env schema + typed config
    container/                 composition root (ports → adapters)
    plugins/                   cors, helmet, rate-limit, swagger, error handler
    routes/                    route registration (admin/, public/)
  modules/
    auth/          { domain, application, infrastructure, presentation }
    admins/
    media/
    home/
    carousel/
    recent-works/
    portfolio/
    services/
    packages/
    videos/
    blog/
    about/
    team/
    testimonials/
    contact/         (details + social links)
    enquiries/
    seo/
    settings/
    activity-log/
    public/          presentation + application only (composes other modules)
  shared/
    domain/          value objects (Slug, Email, Url, Pagination, Status)
    application/     UnitOfWork, CachePort, Clock, IdGenerator, SearchPort
    infrastructure/  firestore client, cloudinary client, cache, logger
    errors/          AppError hierarchy + HTTP mapping
    utils/
test/
  helpers/           in-memory adapters, fixtures, emulator setup
docs/
  backend-master-plan.md   (this file)
  openapi.json             (generated)
```

Modules only contain the layers they actually need.

---

## 40. Firestore Data Model (v1)

**Change from today**: replace the single `contentRecords` collection with per-aggregate collections. Migration is a one-time script that reads `contentRecords`, unwraps `payload`, and writes typed documents (`contentType` becomes the collection name).

| Collection | Doc ID | Notes |
| --- | --- | --- |
| `adminUsers` | provider UID | role, status |
| `mediaAssets` | auto | provider, providerAssetId, checksum, searchTokens |
| `mediaUsages` | `${mediaId}_${entityType}_${entityId}_${field}` | deterministic ID prevents duplicates |
| `carousels` | auto/slug | `order`, `enabled`, `status` |
| `recentWorks` | `recent-works-main` | singleton + `items[]` |
| `sectionConfigs` | `recent-works` \| `services` \| `packages` | small singletons grouped in one collection |
| `portfolioCategories` | auto | embedded `subcategories[]` (bounded, always read together) |
| `portfolioClients` | auto | |
| `portfolioProjects` | auto | `categoryId`, `status`, `featured`, `updatedAt` |
| `services` / `packages` | auto | `packages.serviceId` |
| `packageLocationPricing` | auto | `packageId` |
| `videos` / `videoCategories` | auto | |
| `blogArticles` / `blogCategories` | auto | `publishedAt` |
| `teamMembers` | auto | `order` |
| `testimonials` | auto | `order`, `featured` |
| `aboutPage` | `about-main` | singleton |
| `contactDetails` | `contact-details` | singleton |
| `enquiries` | auto | `status`, `receivedAt` |
| `bookingRequests` | auto | only if §11.3 decision is yes |
| `seoMetadata` | `${entityType}_${entityId}` | plus `slugIndex` sub-usage |
| `slugIndex` | `${entityType}_${slug}` | uniqueness guard, written in the same transaction |
| `redirects` | auto | `fromPath` unique |
| `seoSettings` | `site` | singleton |
| `siteSettings` | `site` | singleton (if adopted) |
| `activityLogs` | auto | `entityType+entityId`, `at` |
| `counters` | per module | `contentVersion` for cache keys |

Indexes (composite): `(status, order)`, `(status, updatedAt desc)`, `(categoryId, status, updatedAt desc)`, `(serviceId, status, order)`, `(featured, status, updatedAt desc)`, `(entityType, entityId)` on usages/SEO, `(status, publishedAt desc)` for blog, `searchTokens array-contains + status`.

Query patterns, ordering, uniqueness, transactions and concurrency:

- **Reorder**: one transaction writing `order` for all affected IDs, guarded by a `version` field on the parent collection counter → concurrent reorders fail with `409 CONFLICT` rather than interleaving.
- **Publish**: transaction writing entity + SEO + slug index + version bump; audit written after commit.
- **Slug uniqueness**: create/update reserves `slugIndex/${entityType}_${slug}` in the same transaction; failure → `DUPLICATE_SLUG`.
- **Media usage**: entity save diff + usage row writes in one transaction.
- **Bulk operations**: chunked batched writes with per-item results (partial success), never a single all-or-nothing batch across hundreds of items.
- **Optimistic concurrency**: every mutable entity carries `version: number`; `PATCH` may send `If-Match: <version>`; mismatch → `409 CONFLICT` (stale data).
- **Denormalization**: entity list DTOs store `categoryName`, `serviceName`, `coverThumbnailUrl` to avoid N+1 reads; a background repair job fixes them after renames.

---

## 41. Future MongoDB Migration

- Collections map nearly 1:1; embedded arrays stay embedded; `slugIndex` becomes a unique compound index `(entityType, slug)`; `mediaUsages` becomes a compound-indexed collection.
- Cursor pagination reuses the same opaque `{sortValue,id}` keyset.
- Transactions require a replica set; `UnitOfWork` maps to sessions.
- Work required: new repository adapters + a data migration script. **Zero changes** to domain, application, DTOs, routes or the frontend.

## 42. Future PostgreSQL Migration

- Tables per aggregate; embedded arrays become child tables (`package_items`, `about_highlights`, `contact_phones`, …) or `jsonb` where they are always read whole (**decide per entity at migration time**).
- Native uniqueness constraints replace `slugIndex`; foreign keys replace application-level referential checks (checks remain for provider-agnostic behaviour).
- Full-text search replaces `searchTokens` via `SearchPort`.
- Keyset pagination is native. Transactions map directly to `UnitOfWork`.
- Work required: adapters + migration + index design. Business logic untouched.

## 43. Future Authentication Migration

- Implement `JwtAuthProvider` (or Auth0/Clerk adapter) satisfying `AuthProvider`; switch `AUTH_PROVIDER`.
- `AdminUser` records already hold identity and role, so accounts survive the swap; only `providerUserId` mapping changes.
- Admin frontend change is limited to how it obtains a token, not how it calls the API.

## 44. Future Media Provider Migration

- Implement `S3Provider` (presigned PUT + CloudFront URLs) or a self-hosted provider satisfying `MediaProvider`.
- Existing assets keep `provider: 'cloudinary'`; new uploads use the new provider — **both coexist** because URL building is provider-scoped.
- Optional bulk re-host job copies bytes and rewrites `provider`, `providerAssetId`, `publicUrl` while references (media IDs) stay stable — the reason references must never be URLs.

---

## 45. API Endpoint Catalog

Auth column: `Public` = anonymous, `Admin` = bearer token required. Role column shows the minimum permission.

### Auth & admins

| Module | Method | Endpoint | Auth | Permission | Purpose | Pagination | Status codes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Auth | POST | `/api/v1/auth/session` | Public | — | Exchange/verify provider token, return session profile | — | 200, 401, 403 |
| Auth | GET | `/api/v1/auth/me` | Admin | — | Current session, role, permissions | — | 200, 401 |
| Auth | POST | `/api/v1/auth/logout` | Admin | — | Revoke refresh tokens | — | 204, 401 |
| Admins | GET | `/api/v1/admin/admins` | Admin | `admins.write` | List admin users | page | 200, 403 |
| Admins | POST | `/api/v1/admin/admins` | Admin | `admins.write` | Invite/register admin, set role | — | 201, 409 |
| Admins | PATCH | `/api/v1/admin/admins/:id` | Admin | `admins.write` | Change role/status | — | 200, 404 |

### Media

| Method | Endpoint | Permission | Purpose | Filters | Codes |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/v1/admin/media` | `media.read` | List assets | `search,type,status,tag,folder,updatedSince,sortBy,sortOrder,page,pageSize` | 200 |
| GET | `/api/v1/admin/media/:id` | `media.read` | Asset detail | — | 200, 404 |
| POST | `/api/v1/admin/media/upload-signature` | `media.write` | Signed direct upload params | — | 200, 400, 415 |
| POST | `/api/v1/admin/media/upload-signature/batch` | `media.write` | N signatures, one `batchId` | — | 200, 400 |
| POST | `/api/v1/admin/media` | `media.write` | Register uploaded asset | — | 201, 400, 409 |
| POST | `/api/v1/admin/media/batch` | `media.write` | Register batch (partial success) | — | 200, 400 |
| POST | `/api/v1/admin/media/upload` | `media.write` | Fallback proxied upload (multipart) | — | 201, 413, 415 |
| PATCH | `/api/v1/admin/media/:id` | `media.write` | Update title/alt/caption/tags/folder | — | 200, 404 |
| POST | `/api/v1/admin/media/:id/replace` | `media.write` | Swap bytes, keep ID and references | — | 200, 404 |
| POST | `/api/v1/admin/media/:id/publish` \| `/archive` | `media.write` | Lifecycle | — | 200, 422 |
| DELETE | `/api/v1/admin/media/:id` | `media.delete` | Delete (guarded by usage) | `?force=true` (super_admin) | 204, 409 `MEDIA_IN_USE` |
| GET | `/api/v1/admin/media/:id/usage` | `media.read` | Where used | — | 200, 404 |
| POST | `/api/v1/admin/media/bulk` | `media.write` | Bulk tag/archive/publish/delete | — | 200 (partial) |

### Content modules (uniform shape)

Applies to `carousels`, `recent-works`, `portfolio/categories`, `portfolio/clients`, `portfolio/projects`, `services`, `packages`, `videos`, `video-categories`, `blog/articles`, `blog/categories`, `team`, `testimonials`.

| Method | Endpoint | Permission | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/admin/<module>` | `<module>.read` | List (search/filter/sort/paginate) |
| GET | `/api/v1/admin/<module>/:id` | `<module>.read` | Detail |
| POST | `/api/v1/admin/<module>` | `<module>.write` | Create draft |
| PATCH | `/api/v1/admin/<module>/:id` | `<module>.write` | Partial update |
| DELETE | `/api/v1/admin/<module>/:id` | `<module>.delete` | Delete (soft; hard for super_admin) |
| PATCH | `/api/v1/admin/<module>/reorder` | `<module>.write` | Atomic reorder `{ids[]}` — only ordered modules (carousels, services, packages, team, testimonials, recent-works tiles, home sections) |
| POST | `/api/v1/admin/<module>/:id/publish` \| `/unpublish` \| `/archive` \| `/restore` | `<module>.publish` | Lifecycle |
| POST | `/api/v1/admin/<module>/import/validate` \| `/import` | `<module>.write` | Dry-run then apply (JSON/CSV) — modules that already have import in the admin |
| GET | `/api/v1/admin/<module>/export?format=json\|csv` | `<module>.read` | Export |

Module-specific additions:

| Endpoint | Permission | Purpose |
| --- | --- | --- |
| `POST /api/v1/admin/portfolio/categories/:id/subcategories` (+ `PATCH`/`DELETE .../:subId`) | `portfolio.write` | Subcategory management (today mock-only) |
| `GET/PUT /api/v1/admin/home` , `POST /api/v1/admin/home/publish` , `PATCH /api/v1/admin/home/sections/reorder` | `home.write` / `home.publish` | Home composition (today mock-only) |
| `GET/PUT /api/v1/admin/recent-works/section` | `recent-works.write` | Section copy |
| `GET/PUT /api/v1/admin/services/section` , `/api/v1/admin/packages/section` | `services.write` | Section copy |
| `GET/PUT /api/v1/admin/about` , `POST /api/v1/admin/about/publish` | `about.write` | About singleton |
| `GET/PUT /api/v1/admin/contact/details` , `POST /api/v1/admin/contact/details/publish` | `contact.write` | Contact details singleton |
| `GET/PUT /api/v1/admin/social-links` | `contact.write` | If split from contact details (**REQUIRES DECISION**; default: keep embedded) |
| `GET /api/v1/admin/enquiries` , `PATCH /:id` , `POST /:id/read\|replied\|archive` | `enquiries.read/write` | Inbox |
| `GET/PUT /api/v1/admin/seo/settings` | `seo.write` | Site SEO (today mock-only) |
| `GET/PUT /api/v1/admin/seo/:entityType/:entityId` | `seo.write` | Per-entity SEO |
| `GET/POST/DELETE /api/v1/admin/seo/redirects` | `seo.write` | Redirect management |
| `GET /api/v1/admin/activity-logs` | `activity.read` | Audit trail |
| `GET /api/v1/admin/dashboard/summary` | `dashboard.read` | Counts/recent activity for the Overview page |

### Public

| Method | Endpoint | Purpose | Pagination | Cache |
| --- | --- | --- | --- | --- |
| GET | `/api/v1/public/home` | Aggregated homepage payload | — | 60 s + ETag |
| GET | `/api/v1/public/carousel` | Published slides, ordered | — | 60 s |
| GET | `/api/v1/public/recent-works` | Section + tiles + layout | — | 60 s |
| GET | `/api/v1/public/portfolio/categories` | Categories + subcategories | — | 300 s |
| GET | `/api/v1/public/portfolio/projects` | Projects (filter by category/subcategory/client/featured) | cursor | 60 s |
| GET | `/api/v1/public/portfolio/projects/:slug` | Project detail + gallery + SEO | — | 60 s |
| GET | `/api/v1/public/services` | Services + section copy | — | 300 s |
| GET | `/api/v1/public/services/:slug` | Service detail + its packages | — | 300 s |
| GET | `/api/v1/public/packages` | Packages (filter `serviceId`) + section copy | cursor | 300 s |
| GET | `/api/v1/public/videos` | Videos (filter category) | cursor | 60 s |
| GET | `/api/v1/public/videos/:slug` | Normalized video detail | — | 60 s |
| GET | `/api/v1/public/blog` | Articles (filter category/tag) | cursor | 60 s |
| GET | `/api/v1/public/blog/:slug` | Article detail | — | 60 s |
| GET | `/api/v1/public/about` | About + team block | — | 300 s |
| GET | `/api/v1/public/team` | Published team members, ordered | — | 300 s |
| GET | `/api/v1/public/testimonials` | Published testimonials (`featured` filter) | cursor | 300 s |
| GET | `/api/v1/public/contact` | Contact details + social links | — | 300 s |
| GET | `/api/v1/public/seo?path=/portfolio/x` | SEO for a path, incl. redirect resolution | — | 300 s |
| GET | `/api/v1/public/sitemap.xml` , `/robots.txt` | Generated from published content | — | 3600 s |
| POST | `/api/v1/public/enquiries` | Contact form submission | — | no-store |
| POST | `/api/v1/public/bookings` | Booking request (only if adopted) | — | no-store |

### Internal

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/internal/health` , `/ready` | Liveness/readiness (checks DB + provider) |
| POST | `/api/v1/webhooks/cloudinary` | Signed provider callbacks (async processing) |
| GET | `/docs` | Swagger UI (protected outside development) |

---

## 46. Request/Response Contracts

Flow: `HTTP DTO → Mapper → Application → Domain → Repository → Database` (and back). **Storage documents are never returned directly.**

Example — create portfolio project:

```ts
// Request DTO (Zod)
CreatePortfolioProjectRequest = {
  title: string(3..120)
  slug?: string(slugPattern)
  categoryId: string
  subcategoryId?: string
  clientId?: string
  description: string(<=5000)
  location?: string
  date?: isoDate
  coverMediaId?: string
  galleryMediaIds?: string[]   // default []
  featured?: boolean           // default false
  seo?: SeoInput
}
```

```json
// 201 Response
{ "success": true,
  "data": { "id": "…", "title": "Disha & Dishant", "slug": "disha-dishant",
            "status": "draft", "category": { "id": "…", "name": "Prewedding", "slug": "prewedding" },
            "client": null, "cover": { "id": "…", "thumbnailUrl": "…", "altText": "…" },
            "galleryCount": 24, "featured": false, "version": 1,
            "createdAt": "2026-08-15T10:00:00.000Z", "updatedAt": "2026-08-15T10:00:00.000Z" },
  "meta": { "requestId": "…" } }
```

Public counterpart (`GET /public/portfolio/projects/:slug`) omits `status`, `version`, `createdBy`, internal IDs of unused relations, and returns fully-resolved gallery items with responsive URLs plus a `seo` block.

Error example:

```json
{ "success": false,
  "error": { "code": "DUPLICATE_SLUG", "message": "Slug already exists for portfolioProject",
             "details": { "slug": "disha-dishant", "suggestion": "disha-dishant-2" } },
  "meta": { "requestId": "…" } }
```

Contracts to be documented per module in the OpenAPI file: list query, list item DTO, detail DTO, create/update DTO, lifecycle responses, import validate/apply payloads, export shape, and the public DTO.

---

## 47. Edge Cases and Expected Behaviour

| Case | Expected backend behaviour |
| --- | --- |
| Duplicate slug | `409 DUPLICATE_SLUG` + suggestion; never silently rename |
| Slug changed on published content | Save + create 301 `Redirect`; old path resolves via `/public/seo` and redirect table |
| Duplicate media upload (same checksum) | Return existing asset, `meta.duplicate=true`, no second record |
| Deleted media still referenced | `409 MEDIA_IN_USE` with usage list; only `super_admin` + `force=true` proceeds (nulls references, audits) |
| Media used by multiple entities | Usage endpoint lists all; delete guard counts all |
| Deleting published content | Requires unpublish first (`422 INVALID_STATUS`) or explicit `?force=true` with `*.delete` |
| Editing published content | Allowed; changes are live immediately; cache version bumped. (Draft-of-published is **PLANNED**, not v1) |
| Concurrent reorder | Version-guarded transaction; loser gets `409 CONFLICT` and refetches |
| Concurrent edits | `If-Match: version` → `409 CONFLICT` on mismatch; without the header, last write wins and is audited |
| Stale data in admin | Every response carries `version` + `updatedAt`; UI can detect staleness |
| Duplicate form submission | `Idempotency-Key` returns the original result; without it, per-IP+email throttle applies |
| Repeated upload of the same file | Duplicate detection; orphan sweep removes unregistered provider assets after 24 h |
| Partial batch failure | 200 with `succeeded[]`/`failed[]`; never all-or-nothing |
| Cloudinary failure | `502 PROVIDER_ERROR`; no DB record created; client may retry (idempotent) |
| Firestore failure/timeout | `503 DATABASE_ERROR`; write never reported as success |
| Auth provider failure | `503 PROVIDER_ERROR` on `/auth/*`; existing valid tokens still verify from cached public keys where possible |
| Unauthorized admin (valid token, unknown/disabled user) | `403 FORBIDDEN`, audited, token not accepted again until re-enabled |
| Malformed media URL / invalid external video URL | `422 VALIDATION_ERROR` at save time; provider probe verifies YouTube/Vimeo IDs where possible |
| Missing SEO on publish | Publish allowed with warnings in `meta.warnings[]`; required-field-only enforcement (title/slug). Hard failure **REQUIRES DECISION** |
| Invalid canonical URL | `422 VALIDATION_ERROR`; external canonicals rejected by default |
| Pagination beyond available records | 200 with empty `items[]` and correct `meta`; never 404 |
| Invalid filter/sort key | `400 VALIDATION_ERROR` listing allowed values |
| Unsupported file type | `415 UNSUPPORTED_MEDIA_TYPE` before a signature is issued |
| Oversized file | `413 PAYLOAD_TOO_LARGE`; signature refused |
| Rate-limit violation | `429 RATE_LIMITED` + `Retry-After`; public forms also silently drop obvious spam after logging |
| Offline/network unavailable (admin) | Backend returns real failures only; the admin must not assume success. Client-side offline queueing is **out of scope** and documented separately if required |
| Archived category with live projects | Archive allowed; projects remain but are excluded from public category listings; warning returned |
| Publish with missing referenced media | `422 VALIDATION_ERROR` naming the field |
| Import with mixed valid/invalid rows | `/import/validate` returns all row errors; `/import` applies nothing unless `?partial=true` |

---

## 48. Risks

| # | Risk | Impact | Mitigation |
| --- | --- | --- | --- |
| R1 | Firestore single-collection legacy data must be migrated to per-entity collections | High | One-time idempotent migration script + dual-read window; verified counts before cutover |
| R2 | Firestore lacks full-text search | Medium | `searchTokens` prefix search v1; `SearchPort` for a real engine later |
| R3 | Existing browser-side writes bypass the API during migration | High | Cutover per module; tighten `firestore.rules` to deny client writes once a module is served by the API |
| R4 | Orphaned Cloudinary assets from the current unsigned-upload era | Medium | Reconciliation job reports provider assets with no DB record |
| R5 | Missing usage index means current references are unknown | Medium | Backfill job scans all entities and rebuilds `mediaUsages` |
| R6 | Single hard-coded admin email in rules and client | High | `AdminUser` + custom claims; rules restricted to server-side access only |
| R7 | Cost/latency of `count()` for `meta.total` on large collections | Low | Cursor pagination on public; cached counters for admin |
| R8 | Public site requirements not yet known | Medium | Public DTOs versioned; aggregation endpoint kept additive |
| R9 | Cloudinary vendor limits (video size, transformation quota) | Medium | Config-driven limits; provider port allows a second provider |
| R10 | Scope creep from "nice to have" entities (pages, bookings, folders) | Medium | Entities gated behind explicit decisions in §11 |

---

## 49. Technical Decisions (log)

| ID | Decision | Alternatives | Rationale |
| --- | --- | --- | --- |
| D1 | Fastify | Express, NestJS | Schema-first, fast, no decorator lock-in (§6) |
| D2 | TypeScript strict | JavaScript | Port-heavy design needs compile-time contracts |
| D3 | Domain-specific repositories | Generic `Repository<T>` | Real queries are not generic; clarity over reuse |
| D4 | Per-entity Firestore collections | Keep `contentRecords` | Indexing, cost, and query correctness |
| D5 | Offset pagination for admin, cursor for public | One strategy only | Matches existing UI and public stability needs |
| D6 | Signed direct-to-provider uploads | Proxy through Node | Cost, latency, memory; unlocks delete |
| D7 | Normalized `mediaUsages` collection | Array on the asset | Unbounded growth and transactional updates |
| D8 | Centralised `SeoMetadata` | Per-entity inline SEO | Consistency, slug/redirect handling |
| D9 | In-process cache + HTTP caching, no Redis | Redis from day one | Avoid premature ops; `CachePort` keeps the door open |
| D10 | Aggregated `/public/home` | Granular calls only | First-paint performance; read-only composition |
| D11 | Zod validation | class-validator, TypeBox, Joi | Type inference + OpenAPI + shared contracts |
| D12 | Firebase Admin SDK for auth verification | Custom JWT now | Preserves existing accounts; port allows swap |
| D13 | Soft delete by default | Hard delete | Recoverability; hard delete gated by role + usage check |
| D14 | Optimistic concurrency via `version` | Locking | Simple, portable across all three databases |

**REQUIRES DECISION** register: booking requests vs enquiries; media folders as entities; social links split; scheduled publishing; SEO strictness on publish; external canonicals; enquiry retention; audit retention; DI container; captcha provider; hosting/runtime target; whether the public site is SSR (affects caching and SEO responsibilities).

---

## 50. Development Phases

Each phase: **Goal → Tasks → Dependencies → Acceptance criteria → Tests → Documentation → Risks.** SDLC per phase: requirements → analysis → architecture → API contract → implementation → unit tests → integration tests → security review → code review → QA → deployment → monitoring.

| Phase | Goal | Key tasks | Depends on | Acceptance | Tests |
| --- | --- | --- | --- | --- | --- |
| **0** | Architecture (this document) | Analysis, domain model, API catalog, decisions | — | Document approved; open decisions listed | — |
| **1** | Project foundation | Fastify + TS + ESLint + Vitest, folder skeleton, health routes, OpenAPI shell | 0 | `GET /internal/health` 200; CI green; layer lint rules active | smoke, lint |
| **2** | Cross-cutting | Config schema, logger, request ID, error mapping, response envelope, rate limit, CORS, helmet | 1 | All error codes render the standard body; boot fails on bad env | unit + integration |
| **3** | Auth & authz | `AuthProvider` port, Firebase adapter, `AdminUser`, roles/claims, `authenticate`/`authorize` hooks, `/auth/*` | 2 | Role×endpoint matrix passes; disabled admin rejected | authz matrix |
| **4** | Persistence foundation | Firestore client, `UnitOfWork`, base repository utilities, slug index, pagination/cursor utils, emulator harness, migration script from `contentRecords` | 2 | Migration reproduces all records; emulator tests green | repository tests |
| **5** | Media | `MediaProvider` port + Cloudinary adapter, signatures, register, batch, usage index + backfill, delete guard, replace, webhooks | 3, 4 | Upload→register→usage→guarded delete works end to end | unit + emulator + provider (opt-in) |
| **6** | Home, carousel, recent works | CRUD, reorder, section configs, publish, import/export | 4, 5 | Admin carousel/recent-works pages run against the API | integration |
| **7** | Portfolio | Categories, subcategories, clients, projects, publish, filters | 4, 5 | Category→client→project flows incl. optional relations | integration |
| **8** | Services & packages | Services, packages, package items, location pricing, section configs, import/export | 4, 5 | Existing admin service/package flows unchanged | integration |
| **9** | Videos & blog | Sources normalization, categories, articles, publish, import/export | 4, 5 | YouTube/Cloudinary videos normalized in one DTO | integration |
| **10** | About, team, testimonials, contact, enquiries | Singletons, ordering, moderation, contact details, enquiry inbox | 4, 5 | About/team/contact parity with the admin | integration |
| **11** | SEO & content management | `SeoMetadata`, slug rules, redirects, sitemap/robots, lifecycle unification, audit logging | 6–10 | Slug change creates a redirect; sitemap lists published only | unit + integration |
| **12** | Public APIs | Public DTOs, aggregation, cursor feeds, caching/ETag, enquiry/booking submission with rate limiting | 6–11 | Public payloads leak no admin fields (contract test) | contract + security |
| **13** | Testing hardening | Coverage gates, fixtures, authz matrix, contract snapshots, load smoke | 1–12 | Coverage thresholds met; OpenAPI snapshot stable | all |
| **14** | Security & performance | Threat review, SSRF/webhook verification, budgets, index tuning, N+1 sweep | 13 | Budgets met; security checklist signed off | security, perf |
| **15** | Production readiness | Deploy pipeline, secrets, monitoring/alerts, backups, runbooks, admin cutover plan | 14 | Staged cutover per module; rollback documented | e2e smoke |

Frontend compatibility work (admin swaps repositories for HTTP adapters) runs alongside phases 5–12, one module at a time, preserving `RepositoryProvider` as the swap point — no page rewrites required.

---

## 51. Definition of Done

A phase/endpoint is done when:

1. Zod schemas exist for request, response and errors; OpenAPI regenerated.
2. Use case is covered by unit tests with in-memory adapters; repository covered against the emulator.
3. AuthN/AuthZ enforced and covered by the role matrix test.
4. Validation covers body/params/query/files, including row-numbered import errors.
5. Errors map to the standard codes; no stack traces or provider payloads leak.
6. Pagination/filter/sort follow the shared contract; indexes exist for every sort/filter.
7. Mutations are audited; side effects (cache bump, usage rows, redirects) are transactional.
8. Public exposure reviewed: no admin-only fields in public DTOs (contract test).
9. Performance budget checked for the endpoint's list/detail path.
10. Docs updated: this plan, OpenAPI, and the repo's `PROGRESS.md`/`TASKS.md`/`CHANGELOG.md`.
11. Frontend consumer identified (page, action, loading/empty/error states) and verified against the running admin.
12. No new dependency added without a line in §5 or §33.

---

## Appendix A — Frontend consumer map (admin)

| API area | Admin page | Actions | Loading / empty / error |
| --- | --- | --- | --- |
| media | `/media` | list, filter, sort, paginate (8/page), upload queue, select, archive/publish | `LoadingState`, `EmptyState`, `ErrorState` + retry |
| carousels | `/carousels` | list, create, edit, publish/archive, delete, reorder, live preview, import/export | same |
| recent-works | `/recent-works` | section config, tiles, layout, reorder, import/export | same |
| portfolio | `/portfolio`, `/portfolio/categories` | list/filter/sort/paginate, create/edit, publish/archive, category+subcategory CRUD | same |
| services / packages | `/services`, `/packages` | list/filter/sort/paginate, CRUD, section config, import/export, package delete | same |
| videos | `/videos` | CRUD, categories, source handling, import/export | same |
| blog | `/blog` | CRUD, categories, publish/archive, views | same |
| team | `/people`, `/about` | CRUD, reorder, delete, team block selection | same |
| about | `/about` | copy, highlights, team, import/export, publish | same |
| testimonials | `/testimonials` | CRUD, moderation, reorder, filters, import/export | same |
| contact | `/contact`, `/contact-details` | enquiry inbox lifecycle; details collections CRUD + publish | same |
| seo | `/seo` | site settings (currently mock-only) | same |
| dashboard | `/` | summary counts, recent activity | same |

## Appendix B — Public consumer map (website)

| Page | Endpoint(s) | Notes |
| --- | --- | --- |
| Home | `/public/home` | Single aggregated call |
| Portfolio index / category | `/public/portfolio/categories`, `/public/portfolio/projects?category=` | Cursor feed |
| Project detail | `/public/portfolio/projects/:slug` | Gallery + SEO |
| Services / package pages | `/public/services`, `/public/services/:slug`, `/public/packages?serviceId=` | |
| Videos | `/public/videos`, `/public/videos/:slug` | Normalized source |
| Blog | `/public/blog`, `/public/blog/:slug` | Cursor feed |
| About | `/public/about`, `/public/team` | |
| Testimonials | `/public/testimonials` | |
| Contact | `/public/contact`, `POST /public/enquiries` | Rate limited |
| SEO/sitemap | `/public/seo?path=`, `/public/sitemap.xml`, `/public/robots.txt` | Redirect aware |

**UNKNOWN / REQUIRES DECISION**: the public site's exact route list, rendering strategy (SSR/SSG/SPA) and whether it needs ISR-style revalidation hooks from the backend.
