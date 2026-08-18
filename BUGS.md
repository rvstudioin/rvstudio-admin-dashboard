# Bugs

## BUG-001: Starter CSS was malformed

- Severity: Medium
- Priority: High
- Module: Foundation / Design system
- Root cause: Earlier starter styles and replacement styles were nested into incomplete CSS blocks.
- Fix: Replaced both global and app styles with a clean Phase 1 token and responsive stylesheet.
- Regression test: `npm run build`, `npm run lint`, and workspace diagnostics.
- Status: Fixed

## BUG-002: Feature configuration was overly literal

- Severity: Low
- Priority: Medium
- Module: Application configuration
- Root cause: The inferred config type locked every feature flag to the literal value `true`.
- Fix: Added an explicit `AppConfig` contract with boolean feature values.
- Regression test: Module-aware navigation test disables the media feature and verifies its route is removed.
- Status: Fixed

## BUG-003: Error class used unsupported parameter property syntax

- Severity: Low
- Priority: Medium
- Module: Core errors
- Root cause: `erasableSyntaxOnly` rejects TypeScript parameter properties.
- Fix: Declared the error code field explicitly and assigned it in the constructor.
- Regression test: `npm run build`.
- Status: Fixed

## BUG-004: Media retry caused a synchronous effect update

- Severity: Low
- Priority: Medium
- Module: Media library
- Root cause: The loading effect synchronously set loading state on every query synchronization.
- Fix: Query, pagination, and retry handlers now set loading before changing the query; the effect only consumes repository results.
- Regression test: `npm run lint` and `npm run test`.
- Status: Fixed

## BUG-005: Cancelled upload could be resurrected by delayed events

- Severity: Medium
- Priority: High
- Module: Media upload queue
- Root cause: Delayed progress/completion events were not guarded after cancellation.
- Fix: Cancelled queue items ignore lifecycle events until explicitly retried.
- Regression test: Upload queue reducer cancellation test.
- Status: Fixed

## BUG-006: Firestore rejected optional fields left undefined

- Severity: High
- Priority: High
- Module: Firestore document store
- Root cause: Optional entity fields such as `projectId` and `description` were written as `undefined`, which `setDoc()` refuses.
- Fix: Firestore writes strip undefined values recursively before `setDoc`/`addDoc`.
- Regression test: Recent Works import confirmed in the running app against Firestore; `npm test`, `npm run lint`, and `npm run build`.
- Status: Fixed

## BUG-007: About editor crashed on records saved before new fields existed

- Severity: High
- Priority: High
- Module: About workspace
- Root cause: Stored About documents lacked `paragraphs`, so the editor mapped over an undefined array.
- Fix: Loaded About records are merged with defaults and array fields are coerced before editing.
- Regression test: Reloaded `/about` against the existing Firestore record and imported `about.json`; `npm test`, `npm run lint`, and `npm run build`.
- Status: Fixed
