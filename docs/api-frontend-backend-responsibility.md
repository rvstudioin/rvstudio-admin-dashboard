# API Frontend / Backend Responsibility Matrix

## Decision

The frontend can safely implement transport and presentation concerns now. It must not adapt incompatible API payloads by inventing defaults, dropping existing fields, or changing domain entities. Feature repository migration starts only when the backend contract is compatible with the existing frontend domain model.

## Frontend Can Handle Now

| Area | Frontend responsibility | Current status |
|---|---|---|
| HTTP transport | Base URL, JSON headers, bearer-token attachment, timeout, cancellation, ETag, `204`, and `304` handling | Implemented in `src/infrastructure/api/ApiClient.ts` |
| Request construction | Encode documented path/query parameters and serialize JSON bodies once a compatible feature adapter exists | Transport-ready; no feature adapter enabled |
| API error presentation | Map normalized validation, authorization, not-found, conflict, rate-limit, server, timeout, and network errors to existing loading/error UI | Transport normalization implemented; feature pages continue current behavior |
| Form validation | Validate existing frontend forms before requests and still handle backend `400`/`422` responses | Existing feature validation remains active |
| Pagination presentation | Render `page`, `pageSize`, `total`, and `totalPages` when a repository receives a compatible paginated result | Existing frontend pagination remains active; documented API wrapper needs a mapper |
| Search/filter/sort controls | Send only documented parameters that have an exact equivalent in the existing feature query contract | Existing controls remain active; no incompatible API query is sent |
| Retry/loading/empty states | Preserve current state-management behavior around repository calls | Existing feature behavior remains active |
| Public cache storage | Preserve cached data on `304 Not Modified` and replace ETags only after `200` responses | Client transport supports this; no public consumer exists in this admin app |
| Security boundary | Keep API secrets out of the browser and attach only a runtime access token supplied by an auth provider | No secrets are exposed; Firebase remains the active provider |

## Backend Must Handle

| Area | Backend responsibility | Why React cannot safely replace it |
|---|---|---|
| Authentication | Issue/verify JWT sessions, enforce expiry, logout revocation, password changes, and reset lifecycle | Browser Firebase Auth is a different contract; authorization cannot be trusted from UI state |
| Authorization | Enforce admin permissions and resource access on every protected request | Client permission gates are presentation controls, not security |
| Input validation | Enforce required fields, string lengths, slug regex, URL/email validity, numeric ranges, and enum values | Client validation is bypassable and cannot be the source of truth |
| Schema integrity | Return all fields required by the existing frontend domain entities, or publish explicit versioned DTOs and mappers | Missing fields cannot be safely invented in React |
| Business lifecycle | Enforce publish, unpublish, archive, restore, valid transitions, and `publishedAt` rules | Concurrent clients and authorization require server authority |
| Slug uniqueness | Enforce uniqueness within each module, including imports/upserts | Client checks race and cannot protect all writers |
| Relationship integrity | Validate category/client/service/project/media references and protect in-use media | Relationships span requests and users |
| Pagination and querying | Apply page/pageSize limits, filtering, sorting, and stable total metadata | Reading all records into the browser is inefficient and unsafe at scale |
| Reorder atomicity | Validate IDs and persist reorder as one atomic operation | Sequential browser writes can interleave or lose updates |
| Media security | Generate upload signatures, re-verify provider assets, protect API secrets, and delete provider assets safely | Cloudinary secrets must never enter the React bundle |
| Public data isolation | Return published-only public DTOs and omit internal fields such as `searchTokens` | UI filtering cannot secure unpublished or internal data |
| Rate limiting | Enforce login and public enquiry limits | A browser cannot enforce limits against other clients |
| Auditability | Record actor, request ID, mutation, and timestamps | Browser audit records are mutable and untrusted |
| Caching authority | Generate ETags, cache headers, and invalidate versions after writes | The server owns the canonical version of shared content |
| Health/readiness | Report backend and datastore health through `/internal/health` and `/internal/ready` | React can display health, but cannot determine server readiness |

## Feature Migration Gate

A feature may move from mock/Firebase to an API repository only when all gates pass:

- The documented response contains every required frontend field.
- Field names, types, nested objects, enums, and nullability match.
- Media references use the existing frontend media-ID contract, or a lossless, tested mapper is approved.
- The API supports every operation required by the current repository interface.
- The API supplies compatible pagination and query semantics where the feature has them.
- Authentication can supply a token accepted by the backend.
- Repository tests cover GET, create, update, delete, API errors, network errors, validation, mapping, and repository behavior.
- Mock and Firebase adapters remain available as explicit fallback implementations.

## Current Feature Decisions

| Feature | Frontend now | Backend prerequisite |
|---|---|---|
| Auth | Keep Firebase Auth | API auth adapter and migration strategy |
| Media | Keep current Cloudinary/Firebase flow | Compatible media DTO and signed upload adapter |
| Carousel | Keep current repository | Nine-position alignment, source object, enabled flag, and full payload |
| Recent Works | Keep current composition repository | Composition-shaped DTO and section-config endpoints |
| Portfolio | Keep current repository | Media IDs, subcategory/date/SEO, and complete project DTO |
| Services | Keep current repository | Media IDs, full service fields, and compatible lifecycle/pagination |
| Packages | Keep current repository | Pricing fields and ordered package-item objects |
| Videos | Keep current repository | Discriminated source, media IDs, relationships, and SEO |
| Blog | Keep current repository | Relationships, media IDs, and SEO |
| Team | Keep current repository | Bio/social/media/SEO fields and compatible status contract |
| Testimonials | Keep current repository | Required role plus media/project/source fields |
| About | Keep current repository | Full heading, story, CTA, image, team, highlights, and status payload |
| Contact details | Keep current repository | Structured nested objects with IDs/order and status |
| SEO | Keep current repository | Robots, sitemap, social-image, and status fields |
| Enquiries | Keep current inbox | Complete admin enquiry record and separate public submission workflow |
| Public APIs | No admin integration | Public-site consumer and published-only DTOs |
| Admin accounts | No frontend feature | Account-management UI and server authorization model |

## Bottom Line

Frontend work that does not compromise functionality is complete at the transport boundary. The remaining feature API work is backend-contract work first, followed by thin repository adapters and tests. The React app should not silently downgrade its current domain model to fit the documented API.
