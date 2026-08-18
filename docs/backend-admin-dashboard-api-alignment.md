# RV Studio Admin Dashboard API Alignment

**Document type:** Backend handoff and implementation requirements  
**Date:** Aug-18-2026  
**Frontend:** `rvstudio-p-admin` React 19, TypeScript, Vite, Firebase, Cloudinary  
**API source:** `api-documentation.md`, API v1  
**Status:** Backend contract changes required before feature API repositories can be enabled

Nested object contracts are covered separately in [backend-provisional-nested-contracts.md](backend-provisional-nested-contracts.md). Recent Works tiles, video sources, package items, contact addresses, SEO objects, and relationship references remain additive/provisional until the frontend TypeScript definitions and compatibility tests are supplied.

## 1. Non-Negotiable Rules

These rules govern every backend change and future frontend integration:

1. **Backward compatibility is required.** Existing mock repositories, Firebase repositories, Firebase Auth, Cloudinary upload behavior, domain entities, UI workflows, state handling, and public APIs already consumed by the frontend must continue to work during migration.
2. **Do not invent frontend values.** The backend must never require React to fabricate IDs, URLs, statuses, timestamps, enum values, relationship data, SEO values, media metadata, or defaults that are not present in the API response or existing data.
3. **Do not silently drop frontend data.** A backend response must preserve all existing frontend-authorable data, or provide an explicit versioned DTO/mapper whose lossless behavior is documented and tested.
4. **Do not rename fields silently.** Any field rename requires an explicit versioned contract, migration period, and compatibility test.
5. **Do not weaken required fields.** If the frontend domain requires a field, the backend must return it. The frontend must not make the field optional merely to consume an incomplete API response.
6. **The backend is authoritative for security and business rules.** Client-side validation and permission gates are usability features only.
7. **Migration must be opt-in and reversible.** Mock and Firebase adapters remain available as fallback implementations until each feature passes its migration gates.
8. **No frontend runtime schema changes are approved by this document.** This document defines the backend changes needed to match the existing admin dashboard.

## 2. Current Frontend Architecture

The current dependency direction is:

```text
React UI
  -> feature state/use cases
  -> feature repository interface
  -> Mock repository OR Firebase repository
  -> mock data OR Firestore
```

The repository composition root is `src/app/providers/RepositoryProvider.tsx`.

The frontend already has:

- Feature-owned domain entities and repository interfaces.
- Mock repositories and mock data for local development and tests.
- Firebase Auth and Firestore adapters.
- Cloudinary browser upload integration using public configuration.
- Loading, success, empty, error, retry, pagination, filtering, sorting, lifecycle, and offline UI states.
- An opt-in transport client at `src/infrastructure/api/apiClient.ts`.
- No active feature API repository wiring.

The backend must provide contracts compatible with these existing repository boundaries. It must not force UI components to call HTTP directly.

## 3. Backend Design Requirements

### 3.1 API architecture

The backend must provide:

- Versioned routes under `/api/v1`.
- Separate `/admin/*` and `/public/*` namespaces.
- DTOs separate from database documents.
- Explicit DTO-to-domain mapping where required.
- Stable response envelopes:

```json
{
  "success": true,
  "data": {},
  "meta": { "requestId": "..." }
}
```

- Stable error envelopes:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "...",
    "details": {}
  },
  "meta": { "requestId": "..." }
}
```

- No stack traces, secrets, password hashes, provider secrets, or internal search fields in responses.
- Request IDs on successful and failed responses.
- OpenAPI generated from the runtime validation schemas.

### 3.2 Security

The backend must own and enforce:

- JWT or Firebase-token verification according to the approved migration strategy.
- Token expiry and session invalidation.
- Admin authorization and permission checks on every protected route.
- Input validation and payload size limits.
- Slug uniqueness.
- Relationship integrity.
- Media ownership and deletion protection.
- Login and public-enquiry rate limits.
- Audit records for admin mutations.
- CORS restricted to configured frontend origins.
- HTTP security headers.

The React application must never receive or contain `JWT_SECRET`, `ADMIN_API_TOKEN`, Firebase private keys, or `CLOUDINARY_API_SECRET`.

### 3.3 Compatibility behavior

The backend must support:

- `204 No Content` for delete/logout operations without requiring a JSON body.
- `304 Not Modified` for cacheable public GETs.
- `ETag` and `Cache-Control` headers.
- Stable pagination metadata: `page`, `pageSize`, `total`, `totalPages`.
- Explicit lifecycle transitions: `draft -> published`, `published -> draft`, `draft/published -> archived`, and `archived -> draft`.
- Atomic reorder operations.
- Partial PATCH semantics without clearing omitted fields.
- Idempotent, validated imports that upsert by slug without deleting records absent from an import payload.

## 4. Required Domain-Compatible DTOs

The following are the minimum response shapes required before the corresponding frontend repository can be enabled. Fields marked as existing frontend fields must be returned by the backend; they must not be synthesized by React.

### 4.1 Shared content record fields

Every admin content response must include:

```ts
{
  id: string
  slug: string
  status: "draft" | "published" | "archived"
  createdAt: string
  updatedAt: string
  publishedAt?: string
}
```

The backend may keep `searchTokens` internally, but it must not require or expose it to the frontend UI.

### 4.2 Media

Backend media DTO must preserve the frontend `MediaAsset` contract:

```ts
{
  id: string
  type: "image" | "video"
  filename: string
  title: string
  altText: string
  tags: string[]
  secureUrl: string
  thumbnailUrl: string
  width?: number
  height?: number
  duration?: number
  format: string
  fileSize: number
  status: "draft" | "published" | "archived"
  createdAt: string
  updatedAt: string
}
```

Required backend changes:

- Return all fields above from media list, detail, create, update, publish, archive, and restore operations.
- Add signed upload signature support without exposing the Cloudinary secret.
- Verify the registered provider asset server-side.
- Preserve media usage protection.
- Delete the provider asset only when the media record is safely unused.

### 4.3 Carousel

The backend must preserve:

- `name`, `slug`, `title`.
- Optional `subtitle`, `keyword`, `description`, `ctaLabel`, and `ctaUrl`.
- A discriminated source: `{ type: "media", mediaId }` or `{ type: "external", url }`.
- Nine-value alignment enum: `top-left`, `top-center`, `top-right`, `center-left`, `center`, `center-right`, `bottom-left`, `bottom-center`, `bottom-right`.
- `order`, `enabled`, `status`, optional SEO, and timestamps.

The current documented three-value `left|center|right` alignment is insufficient and must be expanded or versioned.

### 4.4 Recent Works

The backend must preserve the existing composition model:

- Section title/subtitle/description.
- `projectIds`.
- Ordered tile items with `id`, `label`, `title`, `style`, `source`, `order`, and optional `projectId`.
- Media or external tile sources.
- Layout values including all current five-tile variants.
- `maxItems`, `featuredOnly`, `status`, and timestamps.
- Separate section configuration: eyebrow, title prefix, emphasized title, view-all label, and view-all link.

The documented flat `projectId`, `mediaUrl`, and `order` record is not backward-compatible.

### 4.5 Portfolio

Portfolio project DTO must include:

- `title`, `slug`, `categoryId`, optional `subcategoryId`, optional `clientId`.
- Optional `location` and `date`.
- `description`.
- Optional `coverMediaId` and `galleryMediaIds: string[]`.
- `featured`, `status`, timestamps.
- Existing SEO object, including optional social image media ID where present.

URL-only cover/gallery fields are insufficient. The backend must preserve media IDs or provide a lossless, tested media-reference DTO.

Portfolio categories must preserve nested subcategories and `active|archived` status. Portfolio clients require a real repository-compatible resource before the frontend can migrate them.

### 4.6 Services

Service DTO must include:

- `title`, `slug`, `tagline`, `description`.
- Optional `icon`, `featuredMediaId`, `galleryMediaIds`, `ctaLabel`, and `ctaUrl`.
- `features: string[]`, `order`, `status`, timestamps, and existing SEO.

The backend must not replace media IDs with URL-only values.

### 4.7 Packages

Package DTO must include:

- `serviceId`, `name`, `slug`, `description`.
- Optional `price`, plus `currency`.
- `pricingType: "fixed" | "starting-from" | "custom-quote"`.
- Optional `locationSurcharge`, `validity`, and `terms`.
- Ordered item objects: `{ id: string, content: string, order: number }[]`.
- `status`, timestamps, and existing SEO.

The documented `items: string[]` contract is not compatible.

### 4.8 Videos

Video DTO must include:

- `title`, `slug`, `description`, `categoryId`.
- A discriminated source:
  - Cloudinary: `type`, `publicId`, `url`, optional `durationSeconds`.
  - External: `type`, `provider`, `url`.
- Optional `thumbnailMediaId`.
- `relatedPortfolioProjectIds: string[]`.
- `status`, timestamps, and existing SEO.

The documented `sourceUrl`, `thumbnailUrl`, and `duration` fields are not sufficient.

Video categories must preserve the frontend optional description field.

### 4.9 Blog

Blog article DTO must include:

- `title`, `slug`, `excerpt`, `content`, `categoryId`, and `author`.
- Optional `featuredMediaId`.
- `relatedProjectIds: string[]` and `relatedVideoIds: string[]`.
- `status`, optional `publishedAt`, timestamps, and existing SEO.

Blog category DTO must preserve optional description.

### 4.10 Team / People

Team DTO must include:

- `name`, `slug`, `role`, `shortBio`, and `bio`.
- Optional `portraitMediaId` and social links.
- `order`, `status`, timestamps, and existing SEO.

A portrait URL-only field is not an equivalent replacement for the frontend media ID.

### 4.11 Testimonials

Testimonial DTO must include:

- `name` and required `role`.
- `quote`, optional `projectId`, optional `portraitMediaId`.
- Optional `sourceLabel`, `sourceUrl`, and `rating`.
- `featured`, `order`, `status`, and timestamps.

The documented optional `role` must become required for frontend compatibility.

### 4.12 About

About DTO must preserve the full existing editor payload:

- Heading fields: `eyebrow`, `title`, `headingLine1`, `headingEm`, `headingLine2`, `subtitle`.
- `paragraphs`, `story`, optional `mission`, `vision`, `ctaLabel`, `ctaLink`, `est`.
- Optional `imagePublicId` and resolved `imageUrl`.
- Ordered highlights with `id`, `label`, `value`, and `order`.
- Team section with `title`, `subtitle`, and `memberIds`.
- `status` and timestamps.

The documented subset must be expanded or versioned.

### 4.13 Contact details

Contact details must preserve structured objects:

- Emails: `id`, `label`, `address`, `order`.
- Phones: `id`, `label`, `number`, `whatsapp`, `order`.
- Addresses: `id`, `label`, address fields, optional map URL, and `order`.
- Social links: `id`, `platform`, `label`, `url`, and `order`.
- `businessName`, optional `tagline` and `hours`, `status`, and timestamps.

String arrays are not compatible with the existing admin editor.

### 4.14 SEO settings

SEO DTO must include:

- `siteTitle`, `siteDescription`, `canonicalBaseUrl`.
- Optional `defaultSocialImageMediaId`.
- `robotsPolicy: "index-follow" | "noindex-follow" | "index-nofollow" | "noindex-nofollow"`.
- `sitemapEnabled`.
- `status` if lifecycle is server-managed, plus timestamps.

### 4.15 Enquiries

Admin enquiry DTO must include:

- `id`, `name`, `email`, optional `phone`, and `message`.
- `source`, `status`, `internalNotes`, `receivedAt`, and `updatedAt`.

The public submission endpoint may accept the documented public fields, but it must create a complete admin enquiry record with backend-owned source, status, notes, and timestamps.

## 5. API Operation Requirements

For each compatible content module, provide and test:

- `GET /admin/{path}` with documented search, status, filter, sort, and pagination.
- `GET /admin/{path}/:id`.
- `POST /admin/{path}`.
- `PATCH /admin/{path}/:id` with true partial-update semantics.
- `DELETE /admin/{path}/:id` with `204`.
- Publish, unpublish, archive, and restore where supported by the existing repository.
- Reorder where supported, atomically.
- Import where supported, validated and slug-upserting without deleting absent records.

Before frontend wiring, each operation must have contract tests proving:

- Exact request fields and validation.
- Exact response fields and types.
- Pagination and filter behavior.
- Error envelopes and status codes.
- Authorization behavior.
- Idempotency or conflict behavior where applicable.
- No field loss across create, update, fetch, and import.

## 6. Frontend Responsibilities After Backend Alignment

The frontend will implement only the following after the backend contract passes the migration gates:

1. Add an API repository implementing the existing feature repository interface.
2. Map API pagination metadata to the existing `PaginatedResult` shape where applicable.
3. Attach the existing authenticated token through the centralized `ApiClient`.
4. Preserve the current UI loading, empty, error, retry, offline, pagination, filtering, sorting, and lifecycle states.
5. Keep mock and Firebase repositories as selectable fallback adapters.
6. Add mocked repository tests for GET, create, update, delete, errors, network failure, validation, mapping, and repository behavior.
7. Enable one feature at a time behind an explicit configuration/provider switch.

The frontend will not:

- Invent missing values.
- Convert incompatible fields with hidden assumptions.
- Remove existing domain fields.
- Bypass repositories from React components.
- Remove Firebase, mock data, Cloudinary, or existing tests.
- Store backend secrets.

## 7. Backend Implementation Task Breakdown

### Phase B1 — Contract correction

- [ ] Publish versioned DTOs matching the existing frontend domain contracts.
- [ ] Add Zod/runtime validation for every request and response.
- [ ] Add OpenAPI documentation from the same schemas.
- [ ] Define compatibility policy for any existing consumers.
- [ ] Add response contract fixtures for every module.

### Phase B2 — Security and platform

- [ ] Finalize Firebase-token versus JWT migration strategy.
- [ ] Implement authentication verification and session lifecycle.
- [ ] Implement server-side permissions and admin authorization.
- [ ] Add request IDs, structured errors, security headers, CORS, and rate limits.
- [ ] Add audit logging for admin mutations.
- [ ] Add `/internal/health` and `/internal/ready`.

### Phase B3 — Shared content operations

- [ ] Implement exact pagination, search, filtering, sorting, and status behavior.
- [ ] Implement slug uniqueness and conflict responses.
- [ ] Implement lifecycle transition validation.
- [ ] Implement atomic reorder.
- [ ] Implement import validation and slug-based upsert.
- [ ] Add optimistic concurrency/version handling where needed.

### Phase B4 — Media

- [ ] Return the complete frontend-compatible media DTO.
- [ ] Implement signed upload signatures.
- [ ] Verify provider assets server-side.
- [ ] Track media usage from content relationships.
- [ ] Protect and implement provider deletion only for unused assets.

### Phase B5 — Feature modules

- [ ] Carousel and Recent Works.
- [ ] Portfolio and taxonomies.
- [ ] Services and Packages.
- [ ] Videos and categories.
- [ ] Blog and categories.
- [ ] Team and Testimonials.
- [ ] About, Contact details, and SEO.
- [ ] Enquiries.

Each feature is completed only after its DTOs match the current frontend contract and its contract tests pass.

### Phase B6 — Frontend migration enablement

- [ ] Provide a staging API environment.
- [ ] Provide seeded data covering every required field and enum.
- [ ] Provide migration notes and rollback instructions.
- [ ] Enable one API repository at a time.
- [ ] Run existing frontend tests plus API adapter tests.
- [ ] Verify mock/Firebase fallback remains functional.

## 8. Acceptance Criteria

Backend alignment is accepted only when:

- Existing frontend runtime schemas remain unchanged.
- Existing UI workflows render all currently authorable fields after API reads.
- Create and update round trips preserve every field.
- No frontend fallback or fabricated value is required.
- API errors map cleanly to existing frontend error handling.
- Pagination, filtering, sorting, lifecycle, reorder, and import behavior remain equivalent.
- Firebase and mock adapters still pass their existing tests.
- API repositories can be disabled without changing feature code.
- Security is enforced server-side, not only by React permissions.
- Backend contract tests and the full frontend test/build/lint suite pass.

## 9. Changelog Entry

Add this entry to the backend changelog when the contract work begins:

> Defined the backward-compatible RV Studio Admin API alignment contract. Backend DTOs must preserve existing React domain fields and must not require invented frontend values. Added requirements for versioned DTOs, server-side security, lifecycle, relationships, media protection, pagination, atomic reorder, auditability, and reversible feature-by-feature migration.

Add this entry to the frontend changelog after backend alignment is delivered:

> Added opt-in API repositories behind existing feature repository interfaces. Mock and Firebase adapters remain available as fallbacks. No frontend domain fields were removed or synthesized; API mappings preserve the existing admin workflows.

## 10. Final Backend Request

Please change the backend API to satisfy this document before requesting frontend feature integration.

The frontend team will not modify runtime schemas to fit incomplete or incompatible responses. For every module, provide:

1. The final request and response DTO schema.
2. Example success and error payloads.
3. Authentication and permission requirements.
4. Pagination/filter/sort semantics.
5. Lifecycle and reorder semantics.
6. Import/upsert semantics.
7. Contract tests or OpenAPI validation evidence.
8. A migration and rollback plan that preserves existing consumers.

Until those artifacts exist, the React admin dashboard will keep using its existing mock/Firebase/Cloudinary implementations and will not enable the corresponding API repository.
