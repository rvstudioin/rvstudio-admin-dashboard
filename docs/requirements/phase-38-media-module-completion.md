# Phase 38 — Media Module Completion

## Goal

Complete the existing media module so it matches the project's current Cloudinary + Firestore architecture while staying compatible with the existing repository, upload, and UI patterns already in the dashboard.

## Gap Analysis

The project already contains a functional partial media workflow: upload queue, Cloudinary unsigned upload, Firestore-backed media metadata repository, media preview/picker, and media browser UI. However, the current implementation diverges from the required media contract in a few important ways:

- The domain model does not yet include the required metadata fields (`slug`, `description`, `publicId`, `folder`, `featured`, `sortOrder`, `resourceType`) used in the media specification.
- Firestore writes currently target `mediaAssets`, while the required collection is `media`, and the rules still enforce the older collection name.
- The library page supports upload and preview but lacks the required delete confirmation and explicit media management actions needed for an operational admin module.
- The reusable selector is currently a simple picker, not a reusable selector with search/filter/clear behavior aligned to the design requirement.
- The upload and repository flow is missing the strict validation and compatibility behavior needed for slug generation, file metadata normalization, and future content reuse.

## Scope

1. Extend the media domain entity and repository contract to include the required media metadata without breaking existing app usage.
2. Keep the app's current repository boundary and Cloudinary adapter, but normalize values for the new model and preserve compatibility with legacy `mediaAssets` items.
3. Update the Firestore pathing and rules to support the required `media` collection while remaining compatible with existing records.
4. Add a reusable selector component and delete confirmation to the media library flow.
5. Add focused tests covering the normalized media contract and the compatibility path.

## Workflow Changes

- `FirestoreMediaAssetRepository` becomes the compatibility layer for both `media` and legacy `mediaAssets` documents.
- `MediaAsset` gains optional/normalized fields so it can represent Cloudinary-backed media records cleanly.
- The media UI keeps the current dashboard style and uses the existing `RepositoryContext` and `uploadMedia` workflow instead of introducing a new state system.

## Acceptance Criteria

- [ ] Existing mock and Firestore media workflows continue to work without breaking current UI behavior.
- [ ] Media records include the required Cloudinary and CMS metadata fields while remaining compatible with old assets.
- [ ] Firestore writes can use the `media` collection and still read legacy `mediaAssets` records.
- [ ] Firestore rules allow admin-authenticated media CRUD on the active collection path.
- [ ] Media library page exposes delete confirmation and safe metadata management.
- [ ] A reusable media selector component exists for future CMS use.
- [ ] Relevant tests pass and the project remains type-safe.
