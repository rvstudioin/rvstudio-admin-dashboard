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

## Acceptance Criteria

- [ ] Existing default behavior remains mock/Firebase-backed.
- [ ] API mode is opt-in and requires a configured base URL.
- [ ] API services call only through `ApiClient`.
- [ ] API repositories implement existing repository interfaces without changing domain types.
- [ ] No fallback values are fabricated for missing API fields.
- [ ] API errors preserve existing `AppError` handling.
- [ ] Focused service/repository tests mock HTTP and cover success, mutation, `204`, validation, authorization, network, and mapping behavior.
- [ ] Full tests, type-check, build, and lint pass.
