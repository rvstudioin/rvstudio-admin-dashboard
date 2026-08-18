# Phase 20: Packages Catalogue and Pricing Workflow

## Goal

Separate Packages into a dedicated catalogue while retaining the Service relationship and the existing ordered package-item model.

## Catalogue design

- Search package name, slug, description, item content, service name, and SEO fields.
- Filter by service, pricing type, draft/published/archived status, and recent update windows.
- Sort by price, updated date, name A-Z, name Z-A, and manual item order.
- Paginate with 5, 10, and 20 options, default 10.
- Toggle compact list, detailed list, and grid/card views.

## Package design

- Create/edit service relationship, name, slug, rich description, price, currency, pricing type, surcharge, validity, terms, ordered items, status, and SEO.
- Add, edit, remove, and reorder package items without losing stable item IDs.
- Preview pricing and inclusions publicly before save/publish.
- Import/export package JSON and CSV using the Phase 16 review-dialog pattern.
- Protect package deletion when referenced by published Services or Home content.

## Acceptance criteria

- `/packages` supports service-filtered catalogue navigation and deep links to a package by ID.
- Service and Package writes remain consistent in mock and Firestore modes.
- Pricing validation rejects invalid negative values and incompatible pricing types.
- Empty, loading, error, retry, offline, responsive, and keyboard states are covered.