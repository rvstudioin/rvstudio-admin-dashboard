# Requirements

RV Studio Admin is a responsive CMS for managing photography website content, media, publishing, enquiries, and SEO.

## Product constraints

- All business capabilities must work against mock data before external services are introduced.
- Features must depend on stable domain contracts, not Firebase, Cloudinary, HTTP, browser storage, or mock files.
- Media is a reusable `MediaAsset`; feature records reference media IDs.
- Content supports draft, published, and archived states where applicable.
- Important content mutations must be testable, recoverable, and auditable.
- Desktop, tablet, mobile, online, and offline states are first-class requirements.

## Delivery scope

The roadmap is defined in [PLAN.md](PLAN.md). The current implementation begins with Phase 0 foundation work.
