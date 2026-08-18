# Phase 24: Recent Works Schema Alignment

## Goal

Align the Recent Works schema with the public site payload in `recentWorks.json` so every field the site renders can be authored in the admin and persisted to Firestore.

## Payload analysis

`recentWorks.json` contains two blocks:

- `recentWorks[]`: `id` (Cloudinary public ID), `label` (category caption), `title` (work title), `style` (layout token: `photo-w`, `photo-p`, `photo-c`, `photo-e`, `photo-n`).
- `recentWorksSection`: `eyebrow`, `titlePrefix`, `titleEm`, `viewAllLabel`, `viewAllLink`.

## Gap analysis

| Payload field | Current schema | Gap |
| --- | --- | --- |
| `recentWorks[].id` | `projectIds: string[]` only holds Portfolio IDs | No media/public ID carrier for tile imagery |
| `recentWorks[].label` | absent | Missing per-tile category caption |
| `recentWorks[].title` | composition-level `title` only | Missing per-tile title |
| `recentWorks[].style` | absent | Missing per-tile layout token |
| item ordering | implicit `projectIds` order | Needs explicit per-item `order` |
| `recentWorksSection.eyebrow` | absent | Missing section presentation config |
| `recentWorksSection.titlePrefix` | absent | Missing section presentation config |
| `recentWorksSection.titleEm` | absent | Missing section presentation config |
| `recentWorksSection.viewAllLabel` | absent | Missing section CTA label |
| `recentWorksSection.viewAllLink` | absent | Missing section CTA link |

## Schema changes

- `RecentWorksStyle`: union of `photo-w`, `photo-p`, `photo-c`, `photo-e`, `photo-n`.
- `RecentWorksItemSource`: `{ type: 'media'; mediaId }` or `{ type: 'external'; url }`, matching the Carousel source contract.
- `RecentWorksItem`: `id`, `label`, `title`, `style`, `source`, `order`, optional `projectId` for Portfolio linkage.
- `RecentWorks`: add optional ordered `items: RecentWorksItem[]`; keep `projectIds` for existing Portfolio-reference compositions.
- `RecentWorksSectionConfig`: `eyebrow`, `titlePrefix`, `titleEm`, `viewAllLabel`, `viewAllLink`, persisted alongside the composition in the shared content store, mirroring `servicesSection`.

## Repository changes

- `RecentWorksRepository` gains `getSectionConfig()`, `saveSectionConfig(config)`, and `importMany(records)` for stable-ID upserts.
- Mock and Firestore adapters implement the same contract; Firestore stores the section under content type `recent-works-section` with ID `recent-works-section`.

## Workflow requirements

- `/recent-works` gains an **Import recent works JSON** action that validates the payload, converts Cloudinary public IDs into delivery URLs, upserts one composition with stable ID `recent-works-main`, and saves the section config.
- The composition editor exposes the section presentation fields and per-item label, title, style, and source, with keyboard-accessible reordering retained.
- Unknown `style` values and missing `id`/`title` rows fail validation with a row-numbered message.

## Acceptance criteria

- Every field in `recentWorks.json` round-trips through the admin into Firestore.
- Existing Portfolio-reference compositions keep working with no data migration.
- Loading, empty, error, retry, and keyboard states are preserved on the Recent Works route.
