# Phase 35 — Documented API Integration Review

## Goal

Compare the documented RV Studio API with the existing admin domain and repository contracts, then add only infrastructure that can consume an exact documented contract without changing the existing business model, mock data, Firebase adapters, or UI state flow.

## Gap Analysis

- The admin uses feature-owned repository interfaces and composes mock or Firebase implementations in `RepositoryProvider`.
- The documented API uses a different transport envelope and several DTOs that omit required admin fields or use different nested structures.
- The existing frontend has no HTTP client or API mode switch, and Firebase Auth is the current authenticated session boundary.
- No documented content CRUD endpoint can be safely wired to an existing repository without inventing fields, renaming fields, or changing required/optional semantics.
- The documented API does provide a reusable HTTP response/error contract that can be implemented independently of feature repositories.

## Scoped Design

1. Add a small `fetch`-based API client under `src/infrastructure/api` with configurable base URL, timeout, bearer-token provider, JSON handling, `204` handling, `304` preservation, and normalized documented errors.
2. Keep API DTO types at the infrastructure boundary; do not change feature entities or repository interfaces.
3. Add focused client tests for success, `204`, `304`, documented errors, validation, timeout, and network failures using mocked HTTP calls.
4. Do not add feature API repositories, change `RepositoryProvider`, replace Firebase, remove mock data, or add an API authentication flow in this phase.
5. Record every documented endpoint classification in `docs/api-integration-progress.md` and record only non-implemented APIs in `docs/api-schema-differences.md`.

## Workflow Changes

No presentation, routing, state-management, mock, Firebase, Cloudinary, or domain workflow changes are planned. The API client is an unused, opt-in infrastructure capability until a later phase supplies compatible DTOs and an explicit provider switch.

## Acceptance Criteria

- [ ] Existing mock and Firebase repositories remain available and unchanged in behavior.
- [ ] No API request is made directly from a React component.
- [ ] API client centralizes base URL, headers, auth token, timeout, and error normalization.
- [ ] `204` and `304` responses are handled without unsafe JSON parsing.
- [ ] HTTP and network failures map to existing `AppError` categories without exposing raw backend details.
- [ ] Every documented API is classified as exactly one of A–F.
- [ ] Only APIs with exact schema compatibility are implemented; none are identified in this phase.
- [ ] Type-check, lint, and all existing tests pass.
