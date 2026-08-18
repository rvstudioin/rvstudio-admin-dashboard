# Phase 26: Five-Tile Layout Variants

## Goal

Give administrators more than one way to arrange five Recent Works tiles, and label the layout selector so each option is understandable without opening the preview.

## Gap

`grid-5-editorial` is currently the only five-tile arrangement. Requested variants are a hero tile beside a 2x2 block, and a single horizontal row.

## Layout options

| Token | Arrangement |
| --- | --- |
| `grid-5-editorial` | One large tile spanning two columns and two rows, remaining tiles filling around it |
| `grid-5-hero-quad` | One large tile on the left, the other four in a 2x2 block beside it |
| `grid-5-row` | All tiles in one horizontal row, scrollable when the viewport is narrow |

- `auto` continues to select `grid-5-editorial` for five tiles; the other variants are explicit choices.
- The selector shows readable labels, for example "5 tiles · Hero + 2x2 block", instead of raw tokens.
- Every variant collapses to a single column on small screens.

## Acceptance criteria

- The three five-tile variants render distinctly in the editor preview and persist with the composition.
- Existing compositions using `grid-5-editorial` or `auto` are unaffected.
- The resolver reports the correct column count for each variant.
