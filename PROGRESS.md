# Progress

## Current phase

Phase 14 - Product Flow Verification and Content Authoring

## Completed

- Created Vite React TypeScript application.
- Replaced starter screen with an RV Studio foundation surface.
- Added initial source boundaries and centralized feature configuration.
- Added project control documents and initial backlog.
- Repaired malformed starter CSS discovered during phase review.
- Added responsive admin shell styling and shared UI primitives.
- Added loading, error, toast, table, and dialog primitives with a dashboard showcase.
- Started Phase 2 planning: routing and module-aware navigation are the current increment.
- Added React Router route boundaries and moved the dashboard into its feature page.
- Added module-aware navigation filtering and enabled feature placeholders.
- Added a focused navigation configuration test and corrected the AppConfig contract for mutable feature flags.
- Added application session/permission providers and permission-aware route boundaries.
- Defined `MediaAsset` and `PortfolioProject` domain entities.
- Added stable media and portfolio repository interfaces.
- Added structured mock data and isolated in-memory repository implementations.
- Added repository tests covering CRUD mutations, status changes, slug uniqueness, defensive copies, filtering, sorting, and pagination.
- Added shared `AppError`, validation, not-found, conflict, and storage error types.
- Added media filtering, sorting, pagination, and usage-aware deletion protection.
- Added repository-backed media listing, deletion, and portfolio publishing use cases.
- Added a routed media library page with search, filters, pagination, loading, error, empty, and responsive table states.
- Added application repository provisioning and a portfolio-backed `MediaUsageIndex`.
- Added a tested upload queue state machine with isolated batch lifecycle states.
- Added responsive upload queue, media preview, metadata editing, and existing-media picker components.
- Added cancellation hardening so delayed events cannot resurrect cancelled uploads.
- Added `MediaStorageService`, mock storage, and Cloudinary unsigned upload adapter.
- Added upload-plus-metadata persistence and retry use cases.
- Connected the upload queue to the application storage/repository provider.
- Added the server-only Cloudinary deletion regression boundary.
- Added portfolio categories, optional subcategories, and clients as domain/reference data.
- Exposed the portfolio repository through the application provider.
- Replaced the portfolio route placeholder with a responsive project list, filters, pagination, and publish/archive actions.
- Added validated portfolio project editor with create/update persistence.
- Added multi-media gallery assignment through reusable media IDs.
- Added project SEO fields and a public-style preview panel.
- Defined home section and carousel source entities.
- Added mock home repository with draft, reorder, and publish behavior.
- Added home composition editor with section toggles, carousel media/external sources, preview, and publishing controls.
- Defined service and package entities with content-driven ordered package items.
- Added mock service/package repository with pricing, status, ordering, and publishing behavior.
- Replaced the services route placeholder with a responsive services and packages workspace.
- Defined video categories and Cloudinary/external source contracts.
- Added video repository, mock data, relationships, thumbnails, publishing, and SEO workflow.
- Defined blog categories and structured article content.
- Added blog repository, mock data, article relationships, featured media, publishing, and SEO workflow.
- Defined people profiles, portrait media, social links, and ordering.
- Added people repository, mock data, profile publishing, archive, and SEO workflow.
- Defined contact enquiry and inbox status contracts.
- Added contact repository, mock enquiries, notes, read/replied/archive workflow, and filtering.
- Defined site-level SEO settings and validation contracts.
- Added SEO repository, mock settings, metadata, canonical, robots, sitemap, and search-preview workflow.
- Added validated public Cloudinary integration configuration with deterministic mock fallback.
- Audited existing product flows and documented Phase 14 gaps across Home, Services, Packages, content authoring, taxonomy, and create-content navigation.
- Added the permission-aware create-content hub and exposed mock-backed service and package creation forms with ordered package items.
- Added the shared plain-text/HTML content editor to Blog, People, and Video authoring, with formatting, alignment, lists, links, font choices, and sanitized Portfolio preview rendering.
- Added Service and Package editors with rich descriptions, pricing updates, package-item creation, and persisted item reordering.
- Added Home section creation with section types, selected-story references, rich descriptions, and draft integration.
- Added mock-backed portfolio category/subcategory management with in-use archive protection and connected managed categories to Portfolio filters/editors.
- Added an event-driven shell offline indicator and verified offline announcement plus mobile Services layout without horizontal overflow.
- Added optional Firebase Authentication sign-in gating, Firestore document storage, Firestore media metadata persistence, and Cloudinary response validation; real-service configuration now remains separate from mock data.
- Connected the authenticated Media Library to Cloudinary uploads and Firestore metadata fetch/update, wired `+ Add media`, and added `firestore.rules` for the development admin.
- Added the shared Firestore `contentRecords` schema and real adapters for Portfolio, Video, Blog, Service/Package, Contact, and People, with CRUD, status filters, ID lookup, and name search.
- Added `/home/sections` for existing Home section editing and draft/publish persistence.
- Added category and subcategory edit/delete controls with repository mutations.
- Verified all enabled desktop routes render, plus mobile/offline shell behavior; the suite now has thirty-nine passing tests.
- Replaced the legacy Portfolio description textarea with the shared plain-text/HTML editor and added sanitizer coverage; the suite now has forty passing tests.

## In progress

- Phase 13 integration configuration and first real-service adapters are complete. Remaining integration work is health reporting and migration of the other feature repositories; Phase 14 component-level state tests remain open.
- Phase 15 is defined and starts with Videos JSON/CSV data operations and Firestore verification.
- Phase 15 Video increment is complete: supplied JSON fixture, normalized YouTube sources, CRUD/search/import/export operations, Firestore upsert, and 45 passing tests.
- Phase 16 is defined for advanced Video catalogue controls and reviewed import workflow.
- Optimized Firestore loading with shared document-store caching, concurrent-read deduplication, write invalidation, and an eight-second timeout with actionable Videos errors.
- Implemented Phase 16 Video catalogue controls: combined keyword search, category/status/recent filters, A-Z/Z-A sorting, 5/10/20 pagination, grid/list modes, and editable import review.
- Completed Phase 16 validation: lint, production build, 45 tests, and browser gate verification are green.
- Designed Phases 17-20 in order: Blog, Services, Testimonials, and Packages. Implementation is intentionally not started until the design phase is complete.
- Implemented Phase 17 Blog catalogue and editorial workflow with combined search/filter/sort/pagination, grid/list modes, edit, rich preview, and lifecycle actions; the suite now has 46 passing tests.
- Implemented Phase 18 Services catalogue controls with search, status/recent filters, manual/recent/A-Z/Z-A sorting, 5/10/20 pagination, list/grid modes, and preserved service/package editing; the suite now has 47 passing tests.
- Added attached Services JSON normalization, import action, six-service upsert, and `servicesSection` persistence; the suite now has 49 passing tests.
- Designed Phase 21 for secure Cloudinary image/video/folder discovery and Firestore media synchronization.
- Designed Phase 22 for separate Carousel and Recent Works workspaces with a maximum of 10 active carousels.
- Implemented Phase 22 mock-first Carousel and Recent Works workspaces with routes, navigation, add/edit/lifecycle controls, rich descriptions, overlay alignment, Portfolio references, and keyboard reorder; the suite now has 52 passing tests.
- Designed Phase 23 for live Carousel background and overlay preview during add/edit.
- Implemented Phase 23 Carousel live preview with Media Library source selection, background imagery, sanitized overlay copy, CTA, and all nine alignment positions; the suite remains at 52 passing tests.
- Added attached `hero.json` import as four individual Carousel records with Cloudinary delivery URLs and Firebase persistence.
- Added attached carousel JSON import with slug-based stable IDs, SEO, CTA, and centre overlay defaults, seeded mock data to match, and Firebase upsert on import; the suite now has 55 passing tests.
- Designed and implemented Phase 24 Recent Works schema alignment with tile label/title/style/source fields, section presentation config, validated `recentWorks.json` import, and Firestore persistence; the suite now has 58 passing tests.
- Designed and implemented Phase 25 Recent Works grid layouts with count-driven auto resolution, live preview, and a shared JSON/CSV import dialog with export actions for Recent Works and Carousels; the suite now has 64 passing tests.
- Imported the five recent works tiles into Firestore through the running admin, fixed BUG-006 (undefined fields rejected by Firestore), and added Phase 26 hero-plus-quad and single-row five-tile layouts with readable selector labels; the suite now has 65 passing tests.
- Implemented Phase 27 Services data exchange with the shared dialog and JSON/CSV exports, imported the six services into Firestore, and fixed list wrapping, heading, pagination, and grid density at 375/768/1024/1440px.
- Implemented Phase 28 Packages workspace with a dedicated route, section title/subtitle persistence, cross-service package listing, search, lifecycle actions, and reused package editing; the suite now has 66 passing tests.
- Implemented Phase 29 Packages create, delete, and reviewed JSON/CSV import with JSON/CSV export, verified against Firestore in the running admin; the suite now has 69 passing tests.
- Implemented Phases 30-32: Testimonials workspace with moderation, filters, reorder, and data exchange; About Us with highlights and inline team management; and Contact details with emails, phones, addresses, and social links; the suite now has 73 passing tests.
- Implemented Phase 33 About payload alignment with heading parts, paragraphs, CTA, established caption, and Cloudinary image resolution, then imported and published the supplied `about.json`; the suite now has 76 passing tests.
- Completed Phase 34 backend architecture design: full admin analysis, domain model, admin/public API catalog, database/media/auth abstractions, migration paths, edge cases, risks, and 15 implementation phases recorded in `docs/backend-master-plan.md`. No backend code was written.
- Designed and completed Phase 35 API integration review: added the opt-in fetch-based `ApiClient` with bearer auth, timeout, documented error normalization, `204`, `304`, and ETag handling; preserved mock/Firebase/Cloudinary composition; classified every documented endpoint; and recorded `docs/api-integration-progress.md` plus `docs/api-schema-differences.md`. No feature endpoint qualified as an A/B schema match.
- Re-audited Phase 35 at operation level and added `docs/api-frontend-backend-responsibility.md`, identifying the frontend-safe transport/state work as complete and separating backend-required security, schema, lifecycle, relationship, media, rate-limit, audit, and public-content responsibilities.
- Rechecked the additive `admin-api-document.md` and `api-compatibility-design.md` handoff without changing frontend runtime schemas. Added `docs/api-schema-differences-phase-wise.md` with backend phases B0-B6, a concrete Recent Works style enum mismatch, repository-method gaps, auth migration blockers, and the safe frontend migration gate.
- Implemented Phase 36's opt-in `AdminApiService` for documented auth, admin directory, enquiries, shared content CRUD/lifecycle/reorder/import, singleton, media-signature, health, and readiness calls on the existing `ApiClient`. Added `VITE_API_MODE=api` configuration and context exposure while preserving mock/Firebase repository selection; feature API repositories remain gated until backend contract evidence passes.
- Advanced Phase 36 API replacement: explicit API mode now selects API repository adapters for Media, Portfolio projects, Carousel, Videos, Blog, People, Testimonials, About, and SEO. Firebase and mock implementations remain preserved as fallback paths; Services, Packages, Recent Works, Home, Contact, and taxonomies stay on current adapters pending complete API parity.
- Completed the available CRUD migration for Services, Packages, and Recent Works in API mode. Their documented list/create/update/lifecycle/delete/reorder/import operations now call the API, while only missing section-configuration operations continue through the preserved fallback repositories.
- Switched Contact list, status updates, and contact-detail singleton reads/writes to the API in API mode. The admin-side enquiry creation method remains fallback-only because its documented API counterpart does not exist; mock taxonomy/client data likewise remains until compatible CRUD endpoints are available.
- Added centralized payload-free data-access logging for every `ApiClient` request and Firestore document-store CRUD/read operation. Browser console entries identify the API/Firestore source, operation, path, outcome, cache/deduplication state, status, and elapsed time; development logging is enabled by default.
- Activated the real API runtime path: `ApiAuthProvider` now uses `/auth/login` in explicit API mode, stores only the returned JWT in session storage, and supplies it dynamically to API repositories. Firebase Auth remains unchanged outside API mode.
- Implemented Phase 37 API login connectivity: local API mode now uses same-origin `/api/v1` requests through a configurable Vite proxy targeting the backend host; deployed environments can continue using an absolute API base URL.
- Improved API failure diagnostics so received HTTP statuses are preserved in data-access logs, distinguishing login `401` responses from actual network failures.

## Blocked

None.

## Validation

- `npm run lint` passes.
- `npm run build` passes.
- `npm run test` passes with thirty-three tests across foundation, permissions, repositories, usage indexing, use cases, upload queue, storage persistence, portfolio validation, home composition, service/package behavior, video behavior, blog behavior, people behavior, contact behavior, and SEO validation.
- Phase 35 validation: `npm run test` passes with 88 tests, `npm run build` passes, and `npm run lint` passes. Vite reports the existing large-chunk warning only.
