# Phase 33: About Payload Alignment

## Goal

Support the public `about.json` payload in the About Us workspace so every field the site renders can be authored and imported.

## Gap analysis

| Payload field | Current schema | Gap |
| --- | --- | --- |
| `aboutSection.eyebrow` | `eyebrow` | Matches |
| `headingLine1`, `headingEm`, `headingLine2` | single `title` | Missing three-part heading with an emphasised segment |
| `paragraphs[]` | `story` rich HTML | Missing ordered plain paragraphs |
| `stats[]` (`value`, `label`) | `highlights[]` (`value`, `label`) | Matches after mapping |
| `ctaLabel`, `ctaLink` | absent | Missing call to action |
| `imagePublicId` | `imageUrl` | Cloudinary public ID must be converted to a delivery URL |
| `est` | absent | Missing established caption |

## Schema changes

`AboutPage` gains `headingLine1`, `headingEm`, `headingLine2`, `paragraphs: string[]`, `ctaLabel?`, `ctaLink?`, `est?`, and `imagePublicId?`. `title` is kept and derived from the heading parts so the content store keeps a readable record name. `story` stays optional for rich copy.

## Data exchange

`normalizeAboutImport(input, cloudName)` accepts `{ aboutSection: { ... } }`, requires `headingEm` or `title` plus at least one paragraph, maps `stats[]` to `highlights[]` with order, and converts `imagePublicId` into `https://res.cloudinary.com/<cloud>/image/upload/<publicId>`. `toAboutPayload` serialises the same shape for export.

## Workflow

- The About workspace gains heading part fields, paragraph management (add, edit, reorder, remove), CTA label and link, established caption, and a Cloudinary public ID field alongside the image URL.
- **Import data** opens the shared dialog with editable JSON and confirmation; **Export JSON** downloads the current payload.

## Acceptance criteria

- Importing the supplied `about.json` produces the three-part heading, two paragraphs, three highlights, the CTA, the established caption, and a resolved Cloudinary image URL.
- Existing About records without the new fields keep working.
- Nothing is written before the import is confirmed.
