# Phase 32: Contact Details Section

## Goal

Let administrators manage every published contact detail, including multiple phone numbers, addresses, and social links, separately from the enquiries inbox.

## Domain

`ContactDetails` (single record, ID `contact-details`):

- `businessName`, `tagline?`
- `emails[]`: `{ id, label, address, order }`
- `phones[]`: `{ id, label, number, whatsapp, order }`
- `addresses[]`: `{ id, label, line1, line2?, city, state?, postalCode?, country, mapUrl?, order }`
- `socialLinks[]`: `{ id, platform, label, url, order }`
- `hours?`, `status` (`draft` | `published`), `updatedAt`

`platform` is a free-form key such as `instagram`, `facebook`, `youtube`, or `whatsapp`, so new networks need no schema change.

## Repository

`ContactRepository` gains `getDetails()` returning the stored record or defaults and `saveDetails(details)`. Firestore uses content type `contact-details` with ID `contact-details`. Enquiry methods are unchanged.

## Workflow

- Route `/contact-details` guarded by the `contact` feature and `contact.read` permission, with its own navigation entry so the enquiries inbox stays focused.
- Each collection supports add, edit, reorder, and delete with confirmation.
- Email and URL fields are validated before save; invalid rows report which entry failed.
- Import data dialog with JSON payload plus JSON export, matching the other sections.

## Acceptance criteria

- All collections persist to Firestore and reload on revisit.
- Deleting an entry never affects the other collections.
- Validation blocks malformed emails and URLs with a specific message.
- No overflow at 375px through 1440px, and every control is keyboard reachable.
