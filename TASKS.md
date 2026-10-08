# Tasks

## Phase 0

- [x] Scaffold Vite React TypeScript project.
- [x] Establish app, core, shared, features, and infrastructure boundaries.
- [x] Add centralized feature/module configuration.
- [x] Add Vitest foundation smoke test.
- [x] Validate lint, build, and test commands.

## Next

## Phase 1

- [x] Establish theme tokens, typography, color, spacing, and focus states.
- [x] Add responsive admin shell and navigation treatment.
- [x] Add reusable button, status, metric, and empty-state primitives.
- [x] Add responsive panels, forms, and data-row patterns.
- [x] Add loading, error, toast, table, and dialog primitives.

## Phase 2

- [x] Add feature-oriented routing.
- [x] Add module-aware navigation.
- [x] Add application providers and permission-ready shell boundaries.

## Phase 3

- [x] Define media and portfolio domain entities and stable repository interfaces.
- [x] Add structured mock data and repository implementations.
- [x] Add portfolio CRUD, filtering, sorting, pagination, publishing, and archive behavior.
- [x] Add media filtering, sorting, pagination, and usage protection.
- [x] Add shared repository error types and repository-backed use cases.
- [x] Add media UI integration and usage indexing.

## Phase 4

- [x] Add media upload queue and batch upload states.
- [x] Add media preview and metadata editing.
- [x] Add media selection workflow for feature forms.
- [x] Add storage adapter integration and real upload persistence.
- [x] Add upload retry synchronization with repository records.
- [ ] Add signed server-side storage deletion adapter.

## Phase 5

- [x] Add categories, optional subcategories, and clients.
- [x] Add repository-backed portfolio list, filters, pagination, and publishing actions.
- [x] Add project editor and validation.
- [x] Add gallery assignment through media IDs.
- [x] Add project SEO and preview workflow.

## Phase 6

- [x] Define home page section entities and ordering.
- [x] Add carousel media/link source workflow.
- [x] Add home draft, preview, and publish controls.

## Phase 7

- [x] Define service and package entities.
- [x] Add service/package repositories and mock data.
- [x] Add package item ordering, pricing, publishing, and SEO workflow.

## Phase 8

- [x] Define video categories and Cloudinary/external source contracts.
- [x] Add video repository and mock data.
- [x] Add video relationships, thumbnails, publishing, and SEO workflow.

## Phase 9

- [x] Define blog categories and structured article content.
- [x] Add blog repository and mock data.
- [x] Add article relationships, featured media, publishing, and SEO workflow.

## Phase 10

- [x] Define people profiles, portrait media, social links, and ordering.
- [x] Add people repository and mock data.
- [x] Add profile publishing, archive, and SEO workflow.

## Phase 11

- [x] Define contact enquiry and inbox status contracts.
- [x] Add contact repository and mock enquiries.
- [x] Add enquiry notes, read/replied/archive workflow, and filtering.

## Phase 12

- [x] Define site-level SEO settings and validation contracts.
- [x] Add SEO repository and mock settings.
- [x] Add metadata, canonical, robots, sitemap, and search-preview workflow.

## Phase 13

- [x] Add validated public Cloudinary integration configuration with deterministic mock fallback.
- [x] Add optional Firebase Authentication with sign-in gating and mock fallback.
- [x] Add Firestore document and media metadata persistence boundaries.
- [x] Validate Cloudinary upload response metadata and preserve server-only deletion protection.
- [x] Connect authenticated Media Library uploads, Firestore media fetch, metadata editing, and admin-only Firestore rules.
- [x] Add shared `contentRecords` Firestore schema and adapters for Portfolio, Video, Blog, Service, Package, Contact, and People.
- [x] Support adapter-level create, fetch, update, delete, status filtering, ID lookup, and name search.
- [ ] Add a server-side Cloudinary Admin API import for existing account assets.
- [ ] Add integration health and connection-status reporting.
- [ ] Add persistence adapters for the remaining feature repositories.

## Phase 14: Product Flow Verification and Content Authoring

- [ ] Audit enabled routes against complete stakeholder workflows and record browser smoke checks.
- [x] Add a permission-aware create-content hub.
- [x] Expose service creation and package creation with ordered items.
- [x] Add service/package edit and package-item reorder flows.
- [x] Add Home section creation with type, selected-story references, and rich description fields.
- [x] Add editing for existing Home sections through the dedicated `/home/sections` workflow.
- [ ] Add section-specific carousel and selected-story content editing.
- [x] Add shared accessible plain-text/HTML content editor and safe Portfolio preview rendering.
- [x] Integrate rich content editing into the Portfolio project form.
- [x] Integrate rich content editing into Home, Service, and Package forms.
- [x] Add portfolio category/subcategory management and in-use validation.
- [x] Add taxonomy edit/delete controls for portfolio categories and subcategories.
- [ ] Add management for other feature taxonomies.
- [x] Add shell-level offline status handling and verify responsive Services layout in a mobile viewport.
- [x] Verify desktop route rendering and mobile/offline shell behavior across enabled routes.
- [x] Add sanitizer and repository-state tests plus desktop route smoke, mobile, offline, and keyboard-visible browser verification.
- [ ] Add dedicated component-level loading, empty, error, and recovery tests for every feature route.

## Phase 15: Content Data Operations

- [x] Add validated Video JSON fixture and YouTube-to-domain normalization.
- [x] Add Video create, update, delete, fetch-by-ID, status/category filter, and title search contracts.
- [x] Add Video JSON/CSV import with validation and Firestore persistence.
- [x] Add Video JSON/CSV export and round-trip tests.
- [ ] Apply the data-operation pattern to Portfolio, Blog, Services, Packages, Contact, and People.

## Phase 16: Video Catalogue Operations

- [x] Add keyword, category, status, recent-time, and A-Z/Z-A controls.
- [x] Add configurable 5/10/20 pagination with default page size 10.
- [x] Add accessible grid/list presentation modes.
- [x] Add editable JSON/CSV import preview dialog with cancel and upload actions.
- [x] Test search, filtering, sorting, pagination, import validation, and catalogue visibility.

## Phase 17: Blog Catalogue and Editorial Workflow

- [x] Implement Blog search, filters, sorting, pagination, and grid/list views.
- [x] Complete Blog edit, preview, lifecycle, relationship, and SEO workflows.

## Phase 18: Services Catalogue and Offering Workflow

- [x] Implement Service search, filters, sorting, pagination, and list/grid views.
- [x] Preserve Service rich editing, lifecycle, ordering, and package panel workflows.
- [x] Add validated Services JSON import with service-section metadata and Firestore/mock persistence.
- [ ] Add public Service preview and package relationship protection.

## Phase 19: Testimonials

- [ ] Define and implement Testimonial domain, repository, mock data, Firestore adapter, route, and permissions.
- [ ] Add Testimonial authoring, relationships, ordering, lifecycle, search, filters, sorting, pagination, and views.

## Phase 20: Packages Catalogue and Pricing Workflow

- [ ] Implement dedicated Package search, service/pricing/status filters, sorting, pagination, and views.
- [ ] Complete Package pricing, ordered items, rich content, lifecycle, import/export, preview, and relationship protection.

## Phase 21: Cloudinary Library Discovery

- [ ] Add server-only Cloudinary Admin API configuration and endpoint boundary.
- [ ] Add Simple mode for combined image/video browsing.
- [ ] Add All mode with cursor pagination and synchronization progress.
- [ ] Add folder listing and folder-specific image/video browsing.
- [ ] Normalize and upsert Cloudinary resources into Firestore media metadata.
- [ ] Preserve local metadata edits and test loading, empty, error, retry, offline, and permission states.

## Phase 22: Carousel and Recent Works Management

- [x] Define Carousel and Recent Works entities and repository contracts.
- [x] Add dedicated Carousel list/add/edit route with a maximum of 10 active records.
- [x] Add Carousel title, subtitle, keyword, description, source, overlay alignment, CTA, lifecycle, search, and status controls.
- [x] Import attached `hero.json` as four individual Carousel records using stable hero IDs.

## Phase 37: API Login Connectivity

- [x] Add configurable Vite proxy support for local API-mode login.
- [x] Use same-origin `/api/v1` API configuration in the local environment template.
- [ ] Verify browser login against the running backend credentials.
- [x] Add dedicated Recent Works list/edit route with Portfolio references and keyboard reorder controls.
- [ ] Integrate Carousel and Recent Works references into Home composition.
- [x] Add mock repository tests and production/lint validation.
- [ ] Add Firestore adapters and deeper responsive/accessibility browser coverage.

## Phase 23: Carousel Live Preview

- [x] Add Media Library source selection to Carousel add/edit forms.
- [x] Add live background image/video poster preview.
- [x] Add live overlay copy and CTA preview.
- [x] Add live 3x3 alignment preview for all nine positions.
- [x] Test add/edit compilation, responsive layout, missing media, invalid URL, and sanitized rich content paths.

## Phase 24: Recent Works Schema Alignment

- [x] Extend the Recent Works entity with items, styles, sources, and section configuration.
- [x] Extend the repository contract and mock/Firestore adapters with section config and import upserts.
- [x] Add validated `recentWorks.json` normalization with Cloudinary delivery URLs.
- [x] Add the Recent Works import action and section/item editing controls.
- [x] Add use case tests and production/lint validation.

## Phase 25: Recent Works Layouts and Data Exchange

- [x] Add the Recent Works layout field with auto resolution rules.
- [x] Add the layout selector and live tile preview to the composition editor.
- [x] Add the shared import dialog with editable JSON, CSV conversion, validation, and confirmation.
- [x] Add JSON and CSV exports and wire Recent Works and Carousels to the dialog.
- [x] Add resolver, CSV, and dialog tests plus production/lint validation.
- [ ] Adopt the shared dialog in the remaining catalogue sections.

## Phase 26: Five-Tile Layout Variants

- [x] Add `grid-5-hero-quad` and `grid-5-row` layout tokens with resolver column counts.
- [x] Add preview styles for both variants with responsive collapse.
- [x] Add readable labels to the layout selector.
- [x] Extend resolver tests and run production/lint validation.

## Phase 27: Services Data Exchange and Responsive List

- [x] Add services JSON/CSV payload helpers and CSV headers.
- [x] Replace the services file import with the shared dialog and add exports.
- [x] Fix services list, heading, pagination, and grid responsiveness.
- [x] Import the six services into Firestore and validate at 375/768/1024/1440px.

## Phase 28: Packages Section Workspace

- [x] Add the packages section config entity and repository methods.
- [x] Implement mock and Firestore adapters for packages listing and section config.
- [x] Add the `/packages` route, navigation entry, and section editor.
- [x] List all packages with search, status filter, publish, archive, and edit.
- [x] Add repository tests and production/lint validation.

## Phase 29: Packages CRUD and Data Exchange

- [x] Add `deletePackage` and `importManyPackages` to the repository contract and adapters.
- [x] Add the packages exchange use case with JSON payload, CSV conversion, and validation.
- [x] Add the package creation form and delete confirmation to the Packages workspace.
- [x] Add import dialog and JSON/CSV exports.
- [x] Add exchange tests and production/lint validation.

## Phase 30: Testimonials Workspace

- [x] Add the testimonial entity, repository contract, mock and Firestore adapters, and seed data.
- [x] Add the `/testimonials` route, navigation entry, and `testimonials.read` permission.
- [x] Add create, edit, publish, archive, delete, reorder, search, filters, sorting, and pagination.
- [x] Add the import dialog with JSON/CSV exports.
- [x] Add repository and exchange tests plus production/lint validation.

## Phase 31: About Us and Team

- [x] Add the About entity, repository, mock and Firestore adapters, and defaults.
- [x] Add `PeopleRepository.delete` and the `about.read` permission.
- [x] Add the `/about` route with copy, highlights, and team section editing.
- [x] Add inline team member create, edit, lifecycle, delete, and ordering.
- [x] Add tests plus production/lint validation.

## Phase 32: Contact Details Section

- [x] Add the contact details entity and repository methods with adapters.
- [x] Add the `/contact-details` route and navigation entry.
- [x] Add add/edit/reorder/delete for emails, phones, addresses, and social links.
- [x] Add validation, import dialog, and JSON export.
- [x] Add tests plus production/lint validation.

## Phase 33: About Payload Alignment

- [x] Extend the About entity with heading parts, paragraphs, CTA, established caption, and image public ID.
- [x] Add the About exchange use case with Cloudinary URL resolution.
- [x] Add paragraph and heading editing plus import/export to the About workspace.
- [x] Import the supplied `about.json` and validate with tests, lint, and build.

## Phase 34: Backend Architecture Design (no implementation)

- [x] Analyse the admin project: features, entities, repositories, adapters, tests, auth, media, and data access.
- [x] Produce `docs/backend-master-plan.md` covering all 51 required sections.
- [x] Catalogue admin and public API endpoints with auth, permissions, filters, and status codes.
- [x] Define database, media, authentication, and provider abstractions with migration paths.
- [ ] Resolve the open decisions listed in the plan's REQUIRES DECISION register.
- [ ] Start backend Phase 1 (project foundation) in a separate repository once decisions are approved.

## Phase 35: Documented API Integration Review

- [x] Record Phase 35 design, scope, and acceptance criteria.
- [ ] Compare every documented endpoint with the existing frontend schema and repository contract.
- [x] Add the centralized opt-in API client and normalized transport errors.
- [x] Add mocked client tests for success, `204`, `304`, validation, HTTP, timeout, and network failures.
- [ ] Preserve mock data, Firebase adapters, Cloudinary, and existing provider composition.
- [x] Publish implementation progress and API schema difference reports.
- [x] Run tests, type-check, build, and lint.

## Phase 36: Opt-In Admin API Repository Integration

- [x] Record Phase 36 design, scope, and acceptance criteria.
- [x] Add explicit API mode configuration with safe mock/Firebase default.
- [x] Add feature-owned API service methods on the existing `ApiClient`.
- [x] Add exact API repository adapters for Media, Portfolio, Carousel, Videos, Blog, People, and Testimonials; leave incomplete operations on current adapters.
- [x] Add mocked API service/repository tests.
- [x] Validate API service tests, build, lint, and rollback-safe provider behavior.
- [x] Add centralized API and Firestore operation logging without logging request payloads or credentials.
- [x] Add API-mode JWT login and session token handling without hardcoded credentials.
