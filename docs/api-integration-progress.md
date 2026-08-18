# API Integration Progress

**Phase:** 35 — Documented API Integration Review  
**Source contract:** attached `api-documentation.md` for API v1  
**Decision:** no documented feature endpoint is an A/B exact schema match with the current frontend. The implemented slice is the opt-in transport boundary only.

For the practical division of remaining work, see [api-frontend-backend-responsibility.md](api-frontend-backend-responsibility.md). It separates frontend-safe transport/state responsibilities from backend-required security, integrity, lifecycle, and schema work.

The latest backend handoff review is recorded phase-by-phase in [api-schema-differences-phase-wise.md](api-schema-differences-phase-wise.md). The backend contract is directionally improved but feature integration remains blocked until the provisional nested contracts are frozen and tested.

## Classification

| API | Status | Implementation | Reason |
|---|---|---|---|
| `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/change-password` | C — SCHEMA DIFFERENCE | Not implemented | Frontend uses Firebase Auth session state; documented JWT session and password flows are a different authentication model. |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | D — MISSING IN FRONTEND | Not implemented | No password-reset workflow exists in the admin UI. |
| `GET/POST/PATCH/DELETE /admin/admins*` | D — MISSING IN FRONTEND | Not implemented | No admin account-management feature exists. |
| `GET/POST/PATCH/DELETE /admin/media*` | C — SCHEMA DIFFERENCE | Not implemented | Documented media uses `url`/`providerAssetId`; the frontend model requires `type`, `filename`, `secureUrl`, `thumbnailUrl`, `format`, and `fileSize`, with different upload semantics. |
| `POST /admin/media/upload-signature` | C — SCHEMA DIFFERENCE | Not implemented | Existing Cloudinary flow is unsigned browser upload; the signed response is not consumed by the current `MediaStorageService` contract. |
| `GET/POST/PATCH/DELETE /admin/carousel*`, publish/unpublish/archive/restore, reorder/import | C — SCHEMA DIFFERENCE | Not implemented | API alignment is `left|center|right`; frontend requires nine-position `CarouselAlignment`, discriminated `source`, and `enabled`. |
| `GET/POST/PATCH/DELETE /admin/recent-works*`, lifecycle, reorder/import | C — SCHEMA DIFFERENCE | Not implemented | API is flat per-item content; frontend is a richer composition with `projectIds`, `items`, layout, max-items, featured-only, and section configuration. |
| `GET/POST/PATCH/DELETE /admin/portfolio/categories*` | C — SCHEMA DIFFERENCE | Not implemented | Frontend categories include `subcategories` and `active|archived` status; documented create/update fields do not represent that structure. |
| `GET/POST/PATCH/DELETE /admin/portfolio/clients*` | D — MISSING IN FRONTEND | Not implemented | Clients are currently static context data without a client repository workflow. |
| `GET/POST/PATCH/DELETE /admin/portfolio/projects*`, lifecycle/import | C — SCHEMA DIFFERENCE | Not implemented | API uses cover/gallery URLs and omits frontend media-ID fields, subcategory, date, and SEO shape. |
| `GET/POST/PATCH/DELETE /admin/services*`, lifecycle, reorder/import | C — SCHEMA DIFFERENCE | Not implemented | API does not represent frontend `featuredMediaId`/`galleryMediaIds` and its response contract is not the existing repository entity contract. |
| `GET/POST/PATCH/DELETE /admin/packages*`, lifecycle/import | C — SCHEMA DIFFERENCE | Not implemented | API package items are string arrays and omit frontend `pricingType`, surcharge, validity, terms, and item objects. |
| `GET/POST/PATCH/DELETE /admin/video-categories*` | C — SCHEMA DIFFERENCE | Not implemented | Frontend category supports optional `description`; the documented category contract does not. |
| `GET/POST/PATCH/DELETE /admin/videos*`, lifecycle/import | C — SCHEMA DIFFERENCE | Not implemented | API uses `sourceUrl`, `thumbnailUrl`, and `duration`; frontend uses a discriminated source, media ID thumbnail, related project IDs, and SEO. |
| `GET/POST/PATCH/DELETE /admin/blog/categories*` | C — SCHEMA DIFFERENCE | Not implemented | Frontend category supports optional `description`; documented fields do not. |
| `GET/POST/PATCH/DELETE /admin/blog/articles*`, lifecycle/import | C — SCHEMA DIFFERENCE | Not implemented | API uses `featuredImageUrl` and omits frontend related IDs and SEO shape. |
| `GET/POST/PATCH/DELETE /admin/team*`, lifecycle/reorder/import | C — SCHEMA DIFFERENCE | Not implemented | API has optional `portraitUrl` and `shortBio`; frontend requires `bio` semantics and uses portrait media IDs plus social links and SEO. |
| `GET/POST/PATCH/DELETE /admin/testimonials*`, lifecycle/reorder/import | C — SCHEMA DIFFERENCE | Not implemented | API makes `role` optional and uses `portraitUrl`; frontend requires `role` and uses portrait media IDs plus project/source fields. |
| `GET/PUT /admin/about`, publish | C — SCHEMA DIFFERENCE | Not implemented | API About fields are a subset of the frontend About page and omit required heading, story, team, status, and extended payload fields. |
| `GET/PUT /admin/contact/details`, publish | C — SCHEMA DIFFERENCE | Not implemented | API uses string arrays; frontend requires structured email, phone, address, and social-link objects. |
| `GET/PUT /admin/seo/settings`, publish | C — SCHEMA DIFFERENCE | Not implemented | API omits required frontend `robotsPolicy`, `sitemapEnabled`, and default social image fields. |
| `GET /admin/enquiries`, `PATCH /admin/enquiries/:id` | C — SCHEMA DIFFERENCE | Not implemented | API responses omit frontend `source`, `internalNotes`, and `updatedAt`; status mutation is not enough to consume the entity safely. |
| `POST /public/enquiries` | D — MISSING IN FRONTEND | Not implemented | This admin has no public enquiry submission form or public consumer workflow. |
| `GET /public/{content}`, `GET /public/{content}/:slug`, singleton public routes | D — MISSING IN FRONTEND | Not implemented | The repository contains admin UI only; no public website or public DTO consumers exist. |
| `GET /public/home` | D — MISSING IN FRONTEND | Not implemented | No public homepage consumer exists. |
| `GET /internal/health`, `GET /internal/ready`, `GET /docs`, `GET /docs/json` | D — MISSING IN FRONTEND | Not implemented | These operational/documentation endpoints have no existing frontend feature or state flow. |
| Public `ETag`/`304` caching behavior | D — MISSING IN FRONTEND | Transport support added | `ApiClient` supports it, but no public repository consumes the behavior yet. |

## Implemented Infrastructure

- `ApiClient` in [src/infrastructure/api/apiClient.ts](../src/infrastructure/api/apiClient.ts) centralizes base URL joining, JSON headers, bearer-token attachment, timeout, `204`, `304`, ETag, and documented error normalization.
- API transport types live in [src/infrastructure/api/apiTypes.ts](../src/infrastructure/api/apiTypes.ts).
- The optional `VITE_API_BASE_URL` is resolved at the application configuration boundary. An empty value leaves the existing mock/Firebase composition untouched.
- Focused tests mock HTTP calls and cover successful reads/writes, `204`, `304`, validation, authorization, conflict, not-found, rate-limit, server, timeout, malformed JSON, and network failures.

## Explicitly Preserved

- Mock data and mock repositories remain available.
- Firebase Auth, Firestore repositories, Cloudinary upload, and current `RepositoryProvider` wiring remain active.
- No React component makes an API request.
- No feature entity or repository interface was changed to fit the backend contract.

## A/B Matches

None. No feature endpoint meets the required exact-schema rule in this phase.

## Frontend-Safe Work Completed

- Transport mechanics: base URL, headers, bearer token, timeout, cancellation, `204`, `304`, and ETag handling.
- Normalized error categories for validation, authorization, not-found, conflict, rate-limit, server, timeout, and network failures.
- Existing form validation, loading/error/empty/retry behavior, pagination controls, and mock/Firebase adapters remain active.

## Backend-Required Work

- Compatible feature DTOs and complete required fields.
- Server-side authentication, authorization, validation, slug uniqueness, relationships, lifecycle, pagination, reorder atomicity, media security, rate limiting, auditability, and public-content filtering.
