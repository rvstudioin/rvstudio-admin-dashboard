# Phase 28: Packages Section Workspace

## Goal

Add a dedicated Packages workspace with its own section copy, without changing the existing service-driven package creation flow.

## Scope

- The Services page keeps creating, editing, publishing, and archiving packages for the selected service. That flow is unchanged.
- A new `/packages` route lists every package across all services for review and lifecycle actions.
- A packages section configuration stores the public `title` and `subtitle` shown above the packages block.

## Schema

`PackagesSectionConfig`: `title`, `subtitle`. Persisted in the shared content store under content type `package-section` with ID `packages-section`, mirroring `services-section`.

## Repository

`ServiceRepository` gains:

- `listAllPackages()` returning every package with its owning service resolvable by `serviceId`.
- `getPackagesSectionConfig()` and `savePackagesSectionConfig(config)`.

Mock and Firestore adapters implement the same contract.

## Workflow

- `/packages` shows the section title and subtitle in an editable panel with a save action.
- The list shows package name, owning service, pricing summary, item count, and status.
- Search by package name, description, item content, or service title; filter by status; publish and archive in place.
- Editing a package reuses the existing `PackageEditor` component, so field behaviour stays identical to the Services page.
- Navigation gains a Packages entry guarded by the `services` feature and `services.read` permission.

## Acceptance criteria

- Section title and subtitle persist to Firestore and reload on revisit.
- Packages created from the Services page appear in the Packages workspace immediately.
- Loading, empty, error, and retry states are handled, and the layout has no overflow at 375px through 1440px.
