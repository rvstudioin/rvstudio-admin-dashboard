# Phase 19: Testimonials

## Goal

Introduce Testimonials as a first-class content feature with reusable relationships, moderation status, ordering, and public presentation controls.

## Domain design

```text
Testimonial
- id
- name
- roleOrRelationship
- quote
- richQuoteHtml optional
- clientId optional
- projectId optional
- portraitMediaId optional
- sourceLabel optional
- sourceUrl optional
- featured boolean
- order number
- status: draft | published | archived
- seo optional
- createdAt
- updatedAt
```

## Catalogue design

- Search name, role, quote, source label, project, and SEO fields.
- Filter by status, featured, source type, and recent update windows.
- Sort manual order, updated date, name A-Z, and name Z-A.
- Paginate with 5, 10, and 20 options, default 10.
- Toggle grid/list/table views.

## Workflow design

- Create/edit quote with plain-text and HTML modes.
- Attach client, project, portrait media, source URL, and featured state.
- Reorder testimonials with keyboard-accessible controls.
- Preview public quote card, save draft, publish, archive, restore, and delete with confirmation.

## Acceptance criteria

- New domain, repository, mock data, Firestore adapter, route, navigation, and permission boundary are covered.
- Project/client/media references are validated before delete/archive operations.
- Testimonial content is sanitized before public rendering.