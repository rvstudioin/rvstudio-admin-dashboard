# Phase 27: Services Data Exchange and Responsive List

## Goal

Load the full services catalogue through the reviewed import flow, and make the services list usable at every breakpoint.

## Gap analysis

| Area | Current | Gap |
| --- | --- | --- |
| Import | File picker applies `services.json` immediately | No review step, no CSV support, no export; inconsistent with Recent Works and Carousels |
| Catalogue data | Six services exist only as a local JSON asset | Records are not present in Firestore |
| `.service-item` | Fixed flex row with a status badge | Title and tagline squeeze the badge on narrow panels; no wrapping |
| `.panel-heading` | Never wraps | View-mode and page-size selects overflow between 640px and 900px |
| `.pagination` | Never wraps | Previous/Next and the counter collide on small screens |
| `.service-grid` | Two columns until 640px | Cards are too narrow inside the split layout on mid-size screens |

## Changes

- Services adopts the shared `DataExchangeDialog` with editable JSON, CSV conversion, validation, and confirmation, plus **Export JSON** and **Export CSV**.
- CSV columns for services: `id`, `title`, `description`.
- The import continues to upsert services by stable ID and to save `servicesSection`.
- Responsive fixes: wrap panel headings and pagination, allow service rows to wrap with the badge aligned, single-column service grid inside the split layout below 1200px, and full-width controls below 640px.

## Acceptance criteria

- The six services and section settings persist to Firestore through the dialog.
- No horizontal overflow or clipped controls at 375px, 768px, 1024px, and 1440px.
- Service rows keep the status badge visible and the title readable at every width.
- Existing service and package editing flows are unchanged.
