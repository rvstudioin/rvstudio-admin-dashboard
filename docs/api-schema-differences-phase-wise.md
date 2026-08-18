# API Schema Differences by Backend Phase

**Review date:** Aug-18-2026  
**Compared documents:** `admin-api-document.md`, `api-compatibility-design.md`, `backend-provisional-nested-contracts.md`  
**Frontend authority:** Existing TypeScript domain entities and repository interfaces in `src/features/**/domain`

## Decision

No feature API repository is enabled in the frontend during this review.

The backend contract is now directionally aligned and additive, but the following hard requirements are not yet satisfied:

- Nested contracts are explicitly provisional in the backend handoff.
- Exact response fixtures and contract-test evidence are not supplied for every repository operation.
- Authentication migration is unresolved: the frontend currently uses Firebase Auth, while the API uses JWT/static bearer authentication.
- Repository method semantics are not all equivalent to the current frontend interfaces.
- Some backend examples and request field aliases remain flexible instead of being one exact canonical contract.

Changing the frontend now would require assumptions, fabricated values, or silent field mappings. That is rejected.

## What the Frontend Can Resolve Without Compromise

| Area | Status | Action |
|---|---|---|
| Centralized HTTP transport | Complete | Existing `ApiClient` handles base URL, JSON, bearer token callback, timeout, cancellation, `204`, `304`, ETag, and normalized errors. |
| API response/error envelope parsing | Complete | Existing transport unwraps `{ success, data, meta }` and maps documented HTTP errors. |
| Existing UI validation and state behavior | Already compatible | Keep current loading, empty, error, retry, pagination, filtering, sorting, lifecycle, offline, mock, Firebase, and Cloudinary paths. |
| Request query serialization | Deferred | Can be added inside a repository only after the backend publishes one canonical query/response contract and fixtures. |
| DTO mapping | Deferred | Only lossless mappers are allowed after exact nested TypeScript-compatible DTOs are final. |
| API repository provider switch | Deferred | Must be added one feature at a time with rollback to mock/Firebase. |

No additional runtime feature change is approved from the current backend documentation alone.

## Phase B0 — Contract Freeze and Evidence

**Backend status:** Required before frontend feature integration.

### Remaining differences

- `admin-api-document.md` accepts multiple aliases for the same concepts: `source`, `sourceUrl`, `sourceType`, `mediaId`, `externalUrl`, URL media fields, and ID media fields.
- The backend says existing fields remain supported, but does not define precedence when both legacy and new fields are supplied.
- The backend says admin responses include domain fields, but does not provide complete response fixtures for every module and operation.
- Nested contracts are explicitly provisional in `backend-provisional-nested-contracts.md`.
- The backend has not supplied generated OpenAPI/Zod response schemas or executable compatibility test evidence to this frontend repository.

### Required backend change

- Freeze one canonical request and response shape per endpoint.
- Define alias precedence and conflict behavior.
- Provide complete create, update, list, detail, import, lifecycle, reorder, `204`, and error fixtures.
- Provide OpenAPI/runtime schemas and compatibility test output.
- Keep all legacy fields accepted during the migration window.

### Frontend action

None. Do not change runtime schemas or enable repositories before this phase passes.

## Phase B1 — Authentication Compatibility

**Backend status:** Not ready for frontend switch.

### Remaining differences

- Frontend auth is Firebase Auth and exposes a Firebase `User` through `FirebaseAuthProvider`.
- Backend auth is JWT/static bearer authentication.
- The frontend has no login response model, JWT session store, logout route integration, password-change workflow, or reset workflow.
- The static token is suitable for development/CI only and must not be hardcoded in the dashboard.

### Required backend change

Choose and document one supported migration path:

1. Accept Firebase ID tokens in the backend while the existing frontend provider remains active; or
2. Define a separate, explicit JWT auth adapter and migration phase.

Provide token expiry, refresh, logout/revocation, permission claims, and failure behavior.

### Frontend action

Only add an auth adapter after the migration decision is approved. Do not replace Firebase Auth implicitly.

## Phase B2 — Media Compatibility

**Backend status:** Near-aligned, not verified.

### Remaining differences

- The backend create request permits many optional frontend fields, but the frontend `MediaAsset` response requires `type`, `filename`, `altText`, `tags`, `secureUrl`, `thumbnailUrl`, `format`, and `fileSize`.
- The backend says old URLs may be exposed as `secureUrl`, but this is a backend mapping rule that requires fixture coverage; React must not invent it.
- Signed upload output is not the existing `MediaStorageService` output and no API storage adapter is present.
- Media usage and provider deletion behavior require server verification.

### Required backend change

- Guarantee the complete `MediaAsset` response for every read/write operation.
- Define deterministic legacy URL-to-response mapping on the backend.
- Provide signed-upload and registration fixtures.
- Provide usage-protection and provider-delete tests.

### Frontend action

After B0 passes, add an `ApiMediaAssetRepository` and signed storage adapter behind the existing repository/provider boundary. Keep Firebase, mock data, and Cloudinary fallback.

## Phase B3 — Nested Content Contracts

**Backend status:** Provisional; blocked.

### Remaining differences

The following nested structures are not final even though examples are present:

- Recent Works tiles, composition, section config, layout, and style.
- Video discriminated sources.
- Package item objects and item ID ownership.
- Contact address, email, phone, and social-link objects.
- Inline SEO objects and site-level SEO settings.
- Media and relationship references.

The backend example for a Recent Works tile uses `style: "large"`, while the frontend currently defines `RecentWorksStyle` as `photo-w`, `photo-p`, `photo-c`, `photo-e`, or `photo-n`. This is a direct enum mismatch and must be resolved by the backend contract, not by a frontend fallback.

### Required backend change

- Freeze the exact frontend-compatible nested types.
- Use the frontend enum values or publish an approved versioned enum mapping.
- Define nullability, omission, empty-array, ID ownership, ordering, partial update, and conflict behavior.
- Provide full round-trip fixtures and tests.

### Frontend action

None until nested contracts are final. Do not add mappers that discard, default, or reinterpret nested values.

## Phase B4 — Content Repository Semantics

**Backend status:** Partially aligned; blocked by contract verification.

### Remaining differences

The current frontend repository interfaces must be preserved:

- Some frontend repositories expose unpaginated arrays, while backend shared content routes are paginated.
- Existing repositories expose feature-specific methods such as `getById`, `listCategories`, `createCategory`, package listing, singleton operations, and section configuration operations.
- Backend route tables do not yet prove that every current repository method has an equivalent endpoint and response.
- Portfolio clients are currently static frontend context data and have no repository workflow to migrate.
- Home composition has a frontend `HomePageRepository` that is not equivalent to the Recent Works route.
- Portfolio categories require nested subcategories and archive behavior.
- Blog and some taxonomy repository contracts require operations not fully described in the backend route tables.

### Required backend change

For each feature, publish a method matrix mapping every existing repository method to:

- HTTP method and path.
- Request shape.
- Response shape.
- Error behavior.
- Pagination/query semantics.
- Lifecycle behavior.
- Whether the operation is supported, unsupported, or intentionally deferred.

### Frontend action

Implement an API repository only after every required method for that feature has an exact mapping and tests. A partial repository must not replace the current adapter.

## Phase B5 — Feature DTO Alignment

**Backend status:** Not verified feature-by-feature.

### Portfolio

Required backend verification: media IDs, category/subcategory/client references, date semantics, SEO, featured flag, and complete project round trips.

### Services and Packages

Required backend verification: media IDs, ordered package item objects, pricing type, optional price semantics, currency, validity, terms, and section configuration.

### Videos and Blog

Required backend verification: discriminated video source, thumbnail media ID, related IDs, featured media ID, tags, and SEO.

### Team and Testimonials

Required backend verification: required testimonial `role`, portrait media ID, team `bio`, social links, source fields, and SEO.

### About, Contact Details, and SEO

Required backend verification: complete singleton payloads, structured contact arrays, heading/story/team fields, robots policy, sitemap flag, and social-image media ID.

### Enquiries

Required backend verification: complete admin record including `source`, `internalNotes`, `updatedAt`, backend-owned status, and public submission metadata.

### Frontend action

No runtime schema changes. Keep current adapters until the relevant feature passes its complete round-trip contract test.

## Phase B6 — Safe Frontend API Migration

**Frontend status:** Not started; intentionally blocked.

### Entry criteria

- B0 contract freeze passes.
- Authentication strategy is approved.
- Relevant feature DTOs are final.
- All nested types are final.
- Repository method matrix is complete.
- Backend contract tests pass.
- Staging API data contains every required field.
- Rollback to mock/Firebase is tested.

### Frontend implementation

For one feature at a time:

1. Add the feature API service under the feature boundary.
2. Implement the existing repository interface.
3. Use the existing `ApiClient`.
4. Add response validation/mapping only when lossless.
5. Preserve existing mock/Firebase adapters.
6. Add GET, create, update, delete, error, network, validation, mapping, and repository tests.
7. Enable via an explicit provider switch.
8. Run the full frontend test, build, and lint suite.
9. Roll back if any existing UI state or field round trip changes.

## Endpoint Summary

| Endpoint group | Current decision | Frontend-safe now? | Backend phase |
|---|---|---:|---|
| `/auth/*` | Do not switch auth yet | No | B1 |
| `/admin/media*` | Contract close but response/upload evidence required | No | B2 |
| `/admin/carousel*` | Nested source/alignment/enabled contract must be frozen | No | B3/B4 |
| `/admin/recent-works*` | Composition and tile contracts provisional; style mismatch | No | B3 |
| `/admin/portfolio/*` | Repository methods and media/reference fields require verification | No | B4/B5 |
| `/admin/services*` | DTO close; repository/section semantics require verification | No | B4/B5 |
| `/admin/packages*` | Nested item/pricing semantics require verification | No | B3/B5 |
| `/admin/videos*` | Source contract close but not frozen/tested | No | B3/B5 |
| `/admin/blog/*` | Relationships, categories, and repository method coverage require verification | No | B4/B5 |
| `/admin/team*` | Complete person DTO and repository coverage require verification | No | B5 |
| `/admin/testimonials*` | Required role and nested media/source fields require verification | No | B5 |
| `/admin/about` | Full singleton round trip requires verification | No | B5 |
| `/admin/contact/details` | Structured nested arrays require final fixtures | No | B3/B5 |
| `/admin/seo/settings` | Inline/site SEO distinction requires final fixtures | No | B3/B5 |
| `/admin/enquiries*` | Complete admin record and repository semantics require verification | No | B5 |
| `/public/*` | No public consumer in this repository | No | Separate public frontend phase |
| `/internal/*`, `/docs*` | Operational/documentation only | No feature integration | Backend operations |

## Final Position

The backend has moved from broad schema mismatch toward additive compatibility, but it has not yet reached a no-compromise integration state. The only frontend change that is safe now is the existing transport boundary. All feature API integration remains blocked until the backend completes the phase above and supplies exact, tested, lossless contracts.
