# Phase 22: Carousel and Recent Works Management

## Goal

Create dedicated Carousel and Recent Works workspaces. Home composition will place these records by reference instead of owning their editing logic.

## Carousel

Carousel fields: `id`, `name`, `slug`, `title`, optional `subtitle`, `keyword`, rich `description`, media or external source, overlay alignment, optional CTA label/URL, order, enabled flag, status, SEO, and timestamps.

Carousel requirements:

- Dedicated `/carousels` route with list, grid, and compact table views.
- Add, edit, preview, publish, archive, restore, delete, reorder, search, filters, sorting, and pagination.
- Search title, subtitle, keyword, description, slug, name, and SEO fields.
- Filter status and enabled state; sort manual order, updated date, title A-Z, and title Z-A.
- Pagination supports 5/10/20 with default 10.
- Overlay alignment supports nine positions from top-left through bottom-right.
- Maximum 10 active carousel records; archived records do not consume the limit.
- Validate duplicate slugs, media references, external URLs, CTA URLs, and alignment.

## Recent Works

Recent Works is an ordered composition of Portfolio project IDs with fields `id`, `title`, optional `subtitle` and rich description, ordered `projectIds`, `maxItems`, `featuredOnly`, status, and updated timestamp.

Recent Works requirements:

- Dedicated `/recent-works` route with list/grid/table views and preview.
- Search project title, slug, category, client, and description.
- Filter status and featured-only; sort configured order, updated date, title A-Z, and title Z-A.
- Pagination supports 5/10/20 with default 10 for project selection.
- Add/remove projects and reorder them with keyboard-accessible controls.
- Validate missing or archived Portfolio references before save/publish.

## Acceptance criteria

- Carousel and Recent Works records work against mock data and the shared Firestore content boundary.
- Home references valid records without duplicating their editing logic.
- Both workspaces preserve loading, empty, error, retry, offline, responsive, keyboard, and permission states.