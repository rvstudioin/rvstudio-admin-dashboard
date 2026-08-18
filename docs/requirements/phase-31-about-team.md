# Phase 31: About Us and Team

## Goal

Give administrators a single About Us workspace that owns the public about copy and the team block shown with it, including team member management.

## Domain

`AboutPage` (single record, ID `about-main`):

- `eyebrow`, `title`, `subtitle`
- `story` (rich HTML), `mission?`, `vision?`
- `imageMediaId?` or `imageUrl?`
- `highlights[]`: `{ id, label, value, order }` for stat blocks such as "12 years"
- `team`: `{ title, subtitle, memberIds[] }` selecting and ordering published people
- `status` (`draft` | `published`), `updatedAt`

## Repositories

- `AboutRepository`: `get()` returning the stored record or defaults, `save(draft)`, `publish()`. Firestore content type `about` with ID `about-main`.
- `PeopleRepository` gains `delete(id)` so team members can be removed from the same workspace.

## Workflow

- Route `/about` guarded by the `about` feature and a new `about.read` permission.
- Edit about copy, highlights (add, edit, reorder, remove), and the team section title and subtitle.
- Manage team members inline: add a member (name, role, short bio, portrait, socials), edit, publish, archive, delete with confirmation, and reorder the selection.
- Team members remain available to the existing People workspace; no duplicate storage.

## Acceptance criteria

- About copy, highlights, and team selection persist to Firestore and reload on revisit.
- Removing a person also removes them from the About team selection.
- Rich copy is sanitized before preview, and the layout has no overflow at 375px through 1440px.
