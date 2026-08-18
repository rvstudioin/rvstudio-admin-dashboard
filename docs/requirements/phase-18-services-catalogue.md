# Phase 18: Services Catalogue and Offering Workflow

## Goal

Make Services a complete catalogue of offerings, independent of the Package management surface that follows in Phase 20.

## Catalogue design

- Search title, slug, tagline, description, features, and SEO fields.
- Filter by published/draft/archived status and featured/ordered state.
- Sort by manual order, updated date, title A-Z, and title Z-A.
- Paginate with 5, 10, and 20 options, default 10.
- Toggle list/grid views with service status and package count visible.

## Service design

- Create and edit title, slug, icon, tagline, rich description, features, featured media, gallery media, CTA label/URL, order, status, and SEO.
- Preview the public service presentation before saving or publishing.
- Show package count and link to the filtered Package workspace.
- Support draft, publish, archive, restore, and delete with confirmation and relationship protection.

## Acceptance criteria

- Service edits do not mutate package records accidentally.
- Deleting or archiving a service warns about attached packages and requires an explicit decision.
- Firestore and mock adapters expose identical CRUD, search, filter, sort, pagination, and ID lookup behavior.

## Import fixture

The attached service payload is preserved at `src/infrastructure/mock/data/services.import.json`. Use **Services -> Import services JSON** to validate and upsert the six service records and save the `servicesSection` configuration to Firestore.