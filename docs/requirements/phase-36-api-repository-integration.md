# Phase 36 — Opt-In Admin API Repository Integration

## Goal

Add feature-owned API services and repository adapters for the aligned admin API while preserving the current mock, Firebase Auth, Firestore, Cloudinary, UI, state, and rollback behavior.

## Scope

- Reuse the existing `ApiClient`; do not add an HTTP dependency.
- Add a feature API service boundary rather than direct HTTP calls from React components.
- Enable API repositories only with an explicit `VITE_API_MODE=api` switch and an API base URL.
- Keep the existing Firebase/mock path as the default and fallback.
- Do not change domain entities or invent values for provisional nested fields.
- Start with exact DTO pass-through services whose repository contracts are fully represented by the backend handoff; unsupported or provisional operations remain on Firebase/mock.
- Add a centralized development data-access logger at the API and Firestore document-store boundaries. Log source, operation, path, outcome, HTTP status where available, cache state, and elapsed time; never log bodies, authorization headers, tokens, or secrets.
- In explicit API mode, authenticate through the documented `/auth/login` route and retain only the returned JWT access token in browser session storage. Firebase Auth remains the active provider outside API mode.

## Active API Replacements

When `VITE_API_MODE=api` and `VITE_API_BASE_URL` are configured, `RepositoryProvider` selects API repositories for Media, Portfolio projects, Carousel, Recent Works CRUD, Services CRUD, Packages CRUD, Videos, Blog, People, Testimonials, About, and SEO. Firestore and mock implementations remain available when API mode is disabled.

Only unavailable operations remain on fallback adapters or static mock context: Services/Packages section configuration, Recent Works section configuration, Home composition, Contact admin-enquiry creation, and portfolio taxonomy/subcategory/client CRUD. Every documented CRUD operation for the migrated modules uses the API in API mode.

## Acceptance Criteria

- [x] Existing default behavior remains mock/Firebase-backed.
- [x] API mode is opt-in and requires a configured base URL.
- [x] API services call only through `ApiClient`.
- [x] API repositories implement existing repository interfaces without changing domain types for active replacement modules.
- [ ] No fallback values are fabricated for missing API fields.
- [x] API errors preserve existing `AppError` handling.
- [ ] Focused service/repository tests mock HTTP and cover success, mutation, `204`, validation, authorization, network, and mapping behavior.
- [ ] Full tests, type-check, build, and lint pass.

## Data-Access Logging

`src/infrastructure/observability/dataAccessLogger.ts` logs metadata-only events for every API request and Firestore document-store operation. Development logging is enabled by default; production logging can be enabled with `VITE_DATA_ACCESS_LOGGING=true`.

Each browser-console entry includes source (`api` or `firestore`), operation, path, outcome, elapsed time, and HTTP status when available. It never logs request/response bodies, bearer tokens, authorization headers, Firebase credentials, or secrets.

## API Runtime Setup

Set `VITE_API_MODE=api` and `VITE_API_BASE_URL=http://192.168.1.5:8080/api/v1`, then restart Vite. API mode displays the backend sign-in flow, calls `/auth/login`, stores only the returned JWT access token in session storage, and attaches it to API repository calls. Firebase Auth remains active when API mode is off.
