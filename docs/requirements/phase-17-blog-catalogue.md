# Phase 17: Blog Catalogue and Editorial Workflow

## Goal

Turn Blog into a complete editorial catalogue with the same operational depth as Videos while preserving the existing rich content editor and Firestore `contentRecords` schema.

## Catalogue design

- Search title, slug, excerpt, content text, author, category name, and SEO fields.
- Filter by category, draft/published/archived status, author, and recent update windows.
- Sort by updated date, publish date, title A-Z, and title Z-A.
- Paginate with 5, 10, and 20 rows/cards, default 10.
- Toggle accessible grid/list/table views.
- Keep article relationships, featured media, publishing, archive, and edit actions visible.

## Editorial design

- Create and edit title, slug, excerpt, rich content, author, category, featured media, related Portfolio projects, related Videos, and SEO fields.
- Preserve plain-text/HTML mode and sanitize preview output.
- Add duplicate-slug and required-field validation before Firestore writes.
- Add preview, cancel, save draft, publish, and archive actions.

## Acceptance criteria

- Catalogue controls combine without unnecessary Firestore requests.
- Existing articles and newly created articles appear in the same catalogue.
- Empty, loading, error, retry, offline, keyboard, and mobile states are explicit.
- Mock and Firestore adapters support the same operations.