# Phase 29: Packages CRUD and Data Exchange

## Goal

Complete the Packages workspace with create, update, delete, and reviewed JSON/CSV import and export, matching the flow already used by Recent Works, Carousels, and Services.

## Field design

Exchange payload:

```json
{
  "packages": [
    {
      "id": "wedding-classic",
      "serviceId": "wedding",
      "name": "Classic Wedding",
      "slug": "wedding-classic",
      "description": "Single-day coverage with one photographer.",
      "pricingType": "fixed",
      "price": 45000,
      "currency": "INR",
      "validity": "Valid for 2026 bookings",
      "terms": "50% advance at booking",
      "items": ["8 hours coverage", "300 edited photos", "Online gallery"],
      "status": "draft"
    }
  ],
  "packagesSection": { "title": "Packages", "subtitle": "Flexible options for every shoot" }
}
```

| Field | Required | Rules |
| --- | --- | --- |
| `id` | No | Defaults to `package-<slug>`; stable so re-imports update instead of duplicating |
| `serviceId` | Yes | Must match an existing service ID or slug |
| `name` | Yes | Non-empty |
| `slug` | No | Derived from the name when omitted |
| `description` | Yes | Non-empty |
| `pricingType` | No | `fixed`, `starting-from`, or `custom-quote`; defaults to `custom-quote` |
| `price` | Conditional | Required when `pricingType` is `fixed` or `starting-from` |
| `currency` | No | Defaults to `INR` |
| `validity`, `terms` | No | Free text |
| `items` | No | Array of strings, or a `\|`-separated string in CSV; ordered from 1 |
| `status` | No | `draft`, `published`, or `archived`; defaults to `draft` |

CSV columns: `id`, `serviceId`, `name`, `slug`, `description`, `pricingType`, `price`, `currency`, `validity`, `terms`, `items`, `status`, where `items` uses `|` separators.

## Repository

`ServiceRepository` gains `deletePackage(id)` and `importManyPackages(packages)` for stable-ID upserts. Mock and Firestore adapters implement both.

## Workflow

- **+ Add package** opens an inline form on the Packages page with a service selector, pricing controls, and one item per line.
- **Delete** asks for confirmation before removing a package.
- **Import data** reuses the shared dialog: editable JSON, CSV conversion, validation with row-numbered errors, and explicit confirmation.
- **Export JSON** and **Export CSV** download the current packages with the section copy.

## Acceptance criteria

- Created, updated, and deleted packages persist to Firestore and appear in the Services workspace for the owning service.
- Imports fail with a row-numbered message when a service reference, name, description, or required price is missing.
- Exported JSON and CSV re-import unchanged.
- Nothing is written before the import is confirmed.
