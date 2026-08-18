# Phase 15: Content Data Operations

## Scope

Start with Videos as the reference implementation for Firestore-backed content data operations. The same contract can then be applied to Portfolio, Blog, Services, Packages, Contact, and People.

## Schema

Each Video document is stored in the shared `contentRecords` collection with `contentType: "video"`. The `payload` matches the Video domain entity. External YouTube input is normalized to `source.type: "external"` and `source.provider: "youtube"`.

## Required operations

- Create and update records in Firestore.
- Fetch all records, fetch by ID, filter by status/category, and search by title.
- Delete records intentionally and report failures.
- Import validated JSON and CSV data with a preview-safe error summary.
- Export current records as JSON and CSV.
- Keep mock JSON fixtures separate from TypeScript and preserve mock fallback.

## Acceptance criteria

- The supplied video JSON imports without losing IDs, SEO fields, source URLs, or statuses.
- YouTube source records are normalized to the existing Video domain contract.
- Import rejects malformed rows, duplicate IDs, invalid URLs, unsupported statuses, and invalid source types.
- Firestore mode writes imported records to `contentRecords` and reads them back through the Videos repository.
- Exported JSON round-trips through the importer; CSV exports retain all required fields.
- The Videos UI exposes import JSON/CSV and export JSON/CSV actions and keeps existing loading, empty, error, and status workflows.

## Video fixture

The supplied records are stored at `src/infrastructure/mock/data/videos.import.json`. Use **Videos → Import data** to validate and upsert them into the configured Firestore `contentRecords` collection.