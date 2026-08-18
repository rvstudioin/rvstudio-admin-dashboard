# Phase 25: Recent Works Layouts and Data Exchange

## Goal

Give administrators explicit control over how Recent Works tiles are laid out on the public site, and replace file-only imports with a confirmable data exchange dialog that supports JSON and CSV in both directions.

## Grid layouts

- `layout` is stored on the Recent Works composition and published with it, so the public site renders the selected arrangement.
- Options: `auto`, `grid-1`, `grid-2`, `grid-3`, `grid-4`, `grid-5-editorial`.
- `auto` resolves from the published tile count: 1 tile renders `grid-1`, 2 tiles `grid-2`, 3 tiles `grid-3`, 4 tiles `grid-4`, 5 tiles `grid-5-editorial`, and 6 or more tiles fall back to `grid-3`.
- The composition editor shows a live preview of the resolved layout using the tile images, labels, and titles.
- Tiles remain reorderable with keyboard-accessible controls; the preview reflects the current order.

## Data exchange dialog

A shared dialog replaces the direct file input so every import is reviewed before it is applied.

- Actions: **Import data**, **Export JSON**, **Export CSV**.
- The dialog opens with the current records serialised as editable JSON in a text area.
- **Load file** accepts `.json` and `.csv`; CSV rows are converted into the same JSON shape and written back into the text area so the administrator can review and edit them.
- **Validate** parses the text, reports the record count or a row-numbered error, and enables **Confirm import**.
- **Confirm import** persists through the feature repository; nothing is written before confirmation.
- Fields are fixed per section, and the dialog documents the expected field list.

## Scope

- Recent Works and Carousels adopt the dialog in this phase; the component is shared so the remaining sections can adopt it without duplication.

## Acceptance criteria

- Layout selection and tile order persist to Firestore and mock data alike.
- Auto layout matches the tile count rules above.
- No import writes data until the parsed payload is confirmed in the dialog.
- Exports round-trip: an exported JSON or CSV payload can be re-imported unchanged.
- Dialog controls are keyboard reachable with labelled inputs and status messaging.
