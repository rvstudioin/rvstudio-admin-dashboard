# API Schema Differences

This report contains every documented API that was not implemented in Phase 35. The transport-only `ApiClient` is not an API endpoint and is therefore excluded.

For the current backend handoff, use the more recent [api-schema-differences-phase-wise.md](api-schema-differences-phase-wise.md), which rechecks the additive `admin-api-document.md` contract and identifies the remaining backend phases and blockers.

## Authentication

### API
`POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/change-password`

### Documentation Schema
JWT bearer authentication. Login accepts `email` and `password` and returns `accessToken`, expiry, and a public admin object. Change-password accepts `currentPassword` and `newPassword`.

### Current Frontend Schema
The frontend uses Firebase Auth email/password sign-in and exposes a Firebase `User` through `FirebaseAuthProvider`. The application session is `{ userId, displayName, role }`.

### Differences
- Authentication provider and token type differ: Firebase ID token versus documented JWT.
- Documented admin response and password lifecycle types do not exist in the frontend.
- Logout and change-password operations are not represented by the current provider contract.

### Impact
Replacing Firebase Auth with these routes would change the application authentication workflow.

### Required Future Change
Add an explicit API authentication adapter and provider switch only after defining migration behavior between Firebase Auth and backend JWT sessions.

## Media

### API
`GET/POST/PATCH/DELETE /admin/media*`, `POST /admin/media/upload-signature`

### Documentation Schema
Media records use `slug`, `url` or `providerAssetId`, `title`, optional `altText`, `mimeType`, and common API metadata. Signed upload returns Cloudinary signature fields.

### Current Frontend Schema
`MediaAsset` requires `type`, `filename`, `title`, `altText`, `tags`, `secureUrl`, `thumbnailUrl`, `format`, `fileSize`, status, and timestamps. The current storage contract performs unsigned Cloudinary uploads.

### Differences
- `url`/`providerAssetId` do not provide all required frontend media fields.
- Signed upload response does not match `MediaStorageService` upload output.
- The frontend has no API media DTO mapper.

### Impact
A direct adapter would require invented metadata or a domain-model change.

### Required Future Change
Define a backend media DTO containing the existing `MediaAsset` fields, or add an explicit mapper with documented defaults and a signed-upload storage adapter.

## Carousel and Recent Works

### API
`GET/POST/PATCH/DELETE /admin/carousel*` and `GET/POST/PATCH/DELETE /admin/recent-works*`, including lifecycle, reorder, and import routes.

### Documentation Schema
Carousel uses three-value `overlayAlignment`; Recent Works uses flat records with `projectId`, `mediaUrl`, and `order`.

### Current Frontend Schema
Carousel uses nine alignment positions and a discriminated media/external source. Recent Works is a composition containing tile objects, project IDs, layout, max-items, featured-only, and a separate section config.

### Differences
- Carousel alignment enum differs.
- Carousel source structure and `enabled` field differ.
- Recent Works is a composition model, not a flat item model.
- Recent Works section configuration is not represented by the documented endpoints.

### Impact
Direct consumption would lose authoring state and break existing previews and reorder behavior.

### Required Future Change
Publish DTOs that preserve the frontend composition model or implement a reviewed domain mapper with explicit lossless semantics.

## Portfolio, Services, Packages, Videos, Blog, Team, and Testimonials

### API
`/admin/portfolio/projects*`, `/admin/services*`, `/admin/packages*`, `/admin/videos*`, `/admin/blog/articles*`, `/admin/team*`, and `/admin/testimonials*`, including documented lifecycle, reorder, and import routes.

### Documentation Schema
These endpoints use URL-based media fields and the documented create fields in `api-documentation.md`; package items and video sources use simpler arrays/URLs.

### Current Frontend Schema
The frontend uses media IDs, discriminated video sources, related-record ID arrays, SEO objects, richer package item objects, and required fields that are not present in the documented DTOs.

### Differences
- URL fields differ from media-ID fields.
- Video source object differs from `sourceUrl`/`duration`.
- Package item object differs from string item arrays.
- Required/optional fields differ, including testimonial `role`.
- Related-record and SEO fields are missing from documented payloads.

### Impact
A direct adapter cannot satisfy existing repository return types without inventing values or changing business behavior.

### Required Future Change
Align backend DTOs to the existing domain contracts or define explicit per-feature DTO mappers and acceptance tests before enabling API repositories.

## Portfolio Taxonomies

### API
`GET/POST/PATCH/DELETE /admin/portfolio/categories*`, `/admin/portfolio/clients*`, and their lifecycle/import routes.

### Documentation Schema
Categories and clients contain `name` and `slug`.

### Current Frontend Schema
Categories include nested subcategories and `active|archived` status. Clients are static data exposed by context and have no repository workflow.

### Differences
- Category subcategories and status are missing.
- Client repository support is missing from the frontend.

### Impact
Category management and client relationships cannot be migrated independently.

### Required Future Change
Add compatible category/client repository contracts and backend fields in a separate phase.

## Singleton Settings

### API
`GET/PUT /admin/about`, `GET/PUT /admin/contact/details`, and `GET/PUT /admin/seo/settings`, including publish routes.

### Documentation Schema
About exposes a small copy/highlights object; Contact uses string arrays; SEO exposes three fields.

### Current Frontend Schema
About includes heading parts, story, paragraphs, CTA, image, highlights, team, and status. Contact uses structured objects with IDs/order and status. SEO includes robots policy, sitemap flag, and default social image.

### Differences
- Documented singleton payloads omit required frontend fields.
- Contact nested array item types differ.
- SEO enum/boolean/media fields are missing.
- Documented publish routes do not match all frontend singleton lifecycle contracts.

### Impact
A direct singleton adapter would discard persisted editor data.

### Required Future Change
Extend backend singleton DTOs to preserve the current frontend payloads or add explicit versioned mappers.

## Enquiries

### API
`GET /admin/enquiries`, `PATCH /admin/enquiries/:id`, and `POST /public/enquiries`

### Documentation Schema
Admin responses contain `id`, `name`, `email`, optional `phone`, `message`, `status`, and `receivedAt`. Public submission accepts four fields.

### Current Frontend Schema
`ContactEnquiry` also requires `source`, `internalNotes`, `updatedAt`, and the admin UI is the only enquiry workflow currently present.

### Differences
- Admin response omits required `source`, `internalNotes`, and `updatedAt`.
- Public submission has no corresponding frontend public form or repository contract.

### Impact
The admin inbox cannot safely consume the documented records, and public submission is outside this application's scope.

### Required Future Change
Add a compatible admin enquiry DTO and a separate public submission feature when the public website is available.

## Public Content and Operations

### API
`GET /public/*`, `GET /public/home`, `GET /internal/health`, `GET /internal/ready`, `GET /docs`, and `GET /docs/json`.

### Documentation Schema
Public endpoints return published-only DTOs, aggregate homepage data, and support cache validators. Operational endpoints return health/documentation payloads.

### Current Frontend Schema
This repository is an admin dashboard with no public content consumer or health/documentation feature.

### Differences
- Public DTOs and homepage aggregate have no frontend consumers.
- No public cache repository exists.
- Operational responses have no application state contract.

### Impact
Adding these routes to admin state would create new product scope and data models.

### Required Future Change
Implement a public-site client separately, then share only intentionally compatible contract types.

## Admin Account Management

### API
`GET/POST/PATCH/DELETE /admin/admins*`

### Documentation Schema
Admin list/create/update/delete records and status transitions.

### Current Frontend Schema
No admin-management entity, repository, route, or state workflow exists.

### Differences
- Entire feature is absent.

### Impact
No safe integration point exists.

### Required Future Change
Design the account-management feature and authorization model before implementation.
