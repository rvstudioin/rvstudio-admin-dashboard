# Phase 30: Testimonials Workspace

## Goal

Deliver the Testimonials feature designed in Phase 19 with full authoring, moderation, filtering, and reviewed data exchange.

## Domain

`Testimonial`: `id`, `name`, `role`, `quote`, `projectId?`, `portraitMediaId?`, `sourceLabel?`, `sourceUrl?`, `rating?` (1-5), `featured`, `order`, `status` (`draft` | `published` | `archived`), `updatedAt`.

`TestimonialDraft` omits `id` and `updatedAt`.

## Repository

`TestimonialRepository`: `list(status?)`, `create`, `update`, `publish`, `archive`, `delete`, `reorder(ids)`, `importMany(items)`. Mock and Firestore adapters both implement it; Firestore uses content type `testimonial`.

## Workflow

- Route `/testimonials` guarded by the `testimonials` feature and a new `testimonials.read` permission.
- Add, edit, publish, archive, delete with confirmation, and keyboard-accessible reorder.
- Search name, role, quote, and source label; filter by status and featured; sort by manual order, recent, name A-Z, name Z-A; paginate 5/10/20 with default 10.
- Import data dialog and JSON/CSV exports, matching the other sections. CSV columns: `id`, `name`, `role`, `quote`, `rating`, `featured`, `sourceLabel`, `sourceUrl`, `status`.
- Quote text is rendered through the shared sanitizer wherever it is previewed.

## Acceptance criteria

- Records persist to Firestore and mock data alike, with stable IDs on import.
- Validation rejects rows without a name or quote, and ratings outside 1-5.
- Loading, empty, error, and retry states are covered, with no overflow at 375px through 1440px.
