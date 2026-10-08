# Plan

## Phase 0: Project Foundation

- Vite, React, TypeScript, ESLint, and test setup
- Stable source boundaries and centralized configuration
- Feature/module configuration
- Control documentation and initial backlog

## Phase 1: Design System

- Theme tokens, typography, color, spacing, and focus states
- Reusable buttons, status badges, metric cards, and empty states
- Responsive shell, panels, forms, and data rows
- Loading, error, toast, table, and dialog primitives

## Phase 2: Application Shell

Build feature-oriented routing, providers, permissions-ready navigation, and module-aware shell behavior on top of the Phase 1 primitives.

## Phase 3: Mock Data Architecture

- Define reusable media and portfolio domain entities.
- Keep repository contracts inside feature domain boundaries.
- Implement structured mock data and isolated in-memory adapters.
- Validate portfolio CRUD, publishing, archive, search, filter, sort, pagination, and slug uniqueness.

- Integrate the media library UI through the application repository provider.
- Index portfolio references to protect media deletion.

## Phase 4 onward

## Phase 4: Media Workflow Foundation

- Batch upload queue with queued, uploading, processing, completed, failed, and cancelled states.
- Responsive upload, preview, metadata editing, and existing-media picker UI.
- Keep actual Cloudinary/storage upload adapters behind the existing infrastructure boundary.

## Phase 5 onward

## Phase 5: Portfolio

- Categories, optional subcategories, and clients.
- Repository-backed project list, filtering, publishing, and archiving.
- Project editor, gallery assignment through media IDs, SEO metadata, and preview.

## Phase 6: Home Composition

- Define ordered home sections and carousel source contracts.
- Support reusable media IDs or external carousel URLs.
- Save drafts, preview public composition, reorder sections, and publish.

## Phase 7: Services and Packages

- Define service and package entities, repositories, mock data, pricing, publishing, and SEO.

## Phase 8: Videos

- Define video categories and Cloudinary/external video sources.
- Add video thumbnails, relationships, publishing, and SEO.

## Phase 9: Blog

- Define blog categories and structured article content.
- Add article repository and mock data.
- Add article relationships, featured media, publishing, and SEO.

## Phase 10: People

- Define people profiles, portrait media, social links, and ordering.
- Add people repository and mock data.
- Add profile publishing, archive, and SEO workflow.

## Phase 11: Contact

- Define contact enquiry and inbox status contracts.
- Add contact repository and mock enquiries.
- Add enquiry notes, read/replied/archive workflow, and filtering.

## Phase 12: SEO

- Define site-level SEO settings and validation contracts.
- Add SEO repository and mock settings.
- Add metadata, canonical, robots, sitemap, and search-preview workflow.

## Phase 13: Integrations

- Validate public external-service configuration at the application boundary.
- Add integration health and connection-status reporting.
- Add persistence adapter boundaries for external repositories.

## Phase 14: Product Flow Verification and Content Authoring

- Verify every enabled route against create, edit, classify, preview, draft, publish, archive, and recovery journeys.
- Add a real create-content hub plus missing Home, Service, and Package creation flows.
- Add a shared plain-text/HTML content editor with accessible formatting, links, lists, alignment, and controlled font choices.
- Add category and subcategory management with in-use relationship validation.
- Add route-level browser smoke coverage for responsive, offline, loading, empty, error, and success states.

## Phase 15: Content Data Operations

- Use Videos as the reference implementation for one shared Firestore schema and validated JSON/CSV import/export.
- Add create, update, delete, fetch-by-ID, filtering, and title search operations to the Video repository.
- Normalize external YouTube input to the Video domain contract.
- Apply the validated data-operation pattern to the remaining content repositories.

## Phase 16: Video Catalogue Operations

- Add keyword search across Video title, slug, description, category, and SEO fields.
- Add category, status, and recent-time filters plus A-Z/Z-A sorting.
- Add configurable pagination with 5, 10, and 20 page sizes, defaulting to 10.
- Add grid/list presentation modes with accessible controls.
- Add JSON/CSV import review dialog with full preview, editable JSON, cancel, validation, and upload actions.

## Phase 17: Blog Catalogue and Editorial Workflow

- Add Blog search, category/status/recent filters, sorting, pagination, and grid/list/table modes.
- Complete article edit, preview, draft, publish, archive, relationship, and SEO workflows.

## Phase 18: Services Catalogue and Offering Workflow

- Add Service search, filters, sorting, pagination, and list/grid modes.
- Complete Service rich editing, preview, lifecycle actions, ordering, and package relationship protection.

## Phase 19: Testimonials

- Introduce the testimonial domain, repository, mock data, Firestore adapter, route, and permissions.
- Add quote authoring, relationships, ordering, moderation lifecycle, search, filters, sorting, pagination, and views.

## Phase 20: Packages Catalogue and Pricing Workflow

- Add a dedicated Packages catalogue with service relationship filters, search, sorting, pagination, and views.
- Complete pricing, ordered items, rich content, lifecycle, import/export, preview, and relationship protection.

## Phase 21: Cloudinary Library Discovery

- Add a server-only Cloudinary Admin API boundary for image/video/folder discovery.
- Add Simple, All, and Folder browsing modes to the Media workspace.
- Add cursor pagination, search, resource-type filters, and synchronization into Firestore media metadata.
- Preserve locally edited metadata and protect Cloudinary secrets from the browser bundle.

## Phase 22: Carousel and Recent Works Management

- Add dedicated Carousel and Recent Works domain contracts, repositories, mock data, routes, and permissions.
- Add Carousel list/add/edit/preview workflows with title, subtitle, keyword, description, overlay alignment, CTA, lifecycle, filters, sorting, pagination, reorder, and a maximum of 10 active records.
- Add Recent Works list/edit/preview workflows with ordered Portfolio references, filters, sorting, pagination, reorder, and validation.
- Integrate both workspaces back into Home composition by reference.

## Phase 23: Carousel Live Preview

- Add media-backed Carousel source selection and live public-style preview.
- Render background image/video poster, overlay title/subtitle/keyword/description/CTA, and nine alignment positions while editing.
- Preserve accessible, sanitized, responsive preview states for add and edit flows.

## Phase 24: Recent Works Schema Alignment

- Extend Recent Works with per-item label, title, layout style, media source, and order.
- Add a Recent Works section configuration for eyebrow, title prefix, emphasised title, and view-all CTA.
- Add validated `recentWorks.json` import with stable IDs and Firestore persistence.

## Phase 25: Recent Works Layouts and Data Exchange

- Add selectable Recent Works grid layouts with count-driven auto resolution and a live preview.
- Add a shared import dialog with editable JSON, CSV conversion, validation, and explicit confirmation.
- Add JSON and CSV exports for Recent Works and Carousels.

## Phase 26: Five-Tile Layout Variants

- Add hero-plus-quad and single-row arrangements for five tiles.
- Add readable layout selector labels and matching preview styles.

## Phase 27: Services Data Exchange and Responsive List

- Adopt the shared import dialog and JSON/CSV exports for Services.
- Fix services list wrapping, headings, pagination, and grid density across breakpoints.

## Phase 28: Packages Section Workspace

- Add a dedicated Packages route listing every package across services.
- Add packages section title and subtitle configuration persisted with the content store.

## Phase 37: API Login Connectivity

- Route local API-mode requests through a configurable Vite development proxy.
- Preserve absolute API base URLs for deployed environments.
- Preserve the existing service-driven package creation and editing flow.

## Phase 29: Packages CRUD and Data Exchange

- Add package creation and deletion to the Packages workspace.
- Add reviewed JSON/CSV import and JSON/CSV export for packages.

## Phase 30: Testimonials Workspace

- Implement the testimonial domain, repositories, route, and permission.
- Add authoring, moderation, filters, reorder, and reviewed data exchange.

## Phase 31: About Us and Team

- Add the About Us record with copy, highlights, and a team block.
- Manage team members inline with the shared People repository.

## Phase 32: Contact Details Section

- Add contact details with multiple emails, phones, addresses, and social links.
- Keep the enquiries inbox unchanged.

## Phase 33: About Payload Alignment

- Extend About with heading parts, paragraphs, CTA, established caption, and Cloudinary image IDs.
- Add reviewed About JSON import and export.

## Phase 34: Backend Architecture Design

- Analyse the admin application and produce the authoritative backend master plan.
- Define provider-agnostic database, media, and authentication abstractions with migration paths.
- Catalogue admin and public APIs without implementing backend code.

## Phase 35: Documented API Integration Review

- Compare the documented backend contract with existing frontend entities and repository interfaces.
- Add a centralized, opt-in `fetch` API client for the documented response, error, `204`, and `304` contracts.
- Preserve mock, Firebase, Cloudinary, domain, UI, and state-management implementations.
- Implement only exact A/B schema matches; document all other endpoint classifications and differences.

## Phase 36: Opt-In Admin API Repository Integration

- Add feature-owned API services on top of the existing centralized API client.
- Preserve mock/Firebase/Cloudinary implementations and make API mode explicit and reversible.
- Implement only repository operations whose backend DTO and method semantics are exact.
- Add service/repository contract tests and retain existing feature state behavior.

Implement the application shell, mock repositories, media library, portfolio, home composition, services, videos, blog, people, contact, SEO, integrations, offline hardening, quality, and release in that order.
