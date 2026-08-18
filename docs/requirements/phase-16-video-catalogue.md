# Phase 16: Video Catalogue Operations

## Behaviour

- Search matches title, slug, description, category ID, SEO title, and SEO description.
- Filters combine category, draft/published/archived status, and recent update windows.
- Sort supports title A-Z and Z-A, with recent update ordering available.
- Pagination defaults to 10 and supports 5, 10, and 20.
- Grid and list modes preserve the same result set and actions.
- Import opens a review dialog before persistence. JSON is editable; CSV is parsed into editable JSON. Cancel discards the pending import. Upload validates and upserts records.

## Acceptance criteria

- Catalogue controls do not mutate persisted data until an import is explicitly uploaded.
- Search and filters work together and reset to page 1.
- Import preview shows every pending record title and source, with validation errors before upload.
- Existing edit, publish/archive, playback, export, loading, empty, and error flows remain available.