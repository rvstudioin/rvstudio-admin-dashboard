# Phase 23: Carousel Live Preview

## Goal

Make Carousel add/edit workflows visually trustworthy by showing the selected image or video as the background while administrators edit overlay content and position.

## Design

- Carousel form and edit flow use the Media Library repository to select an image/video asset.
- External image/video URLs remain supported with URL validation.
- Preview updates immediately for title, subtitle, keyword, rich description, CTA, source, and overlay alignment.
- Preview uses the selected media asset's `secureUrl`/`thumbnailUrl` as the background and uses `object-fit: cover` with a readable contrast layer.
- Overlay alignment maps to a 3x3 position grid and is visible without saving.
- Preview includes a compact alignment map and a public-style full preview.
- Video backgrounds show a muted poster-style preview in the editor; playback remains available in the public preview/player.

## Acceptance criteria

- Add and Edit Carousel both show live preview beside the form on desktop and below the form on mobile.
- Changing alignment moves the overlay immediately.
- Changing media, title, subtitle, keyword, description, or CTA updates the preview immediately.
- Preview has an accessible label and does not expose raw unsafe HTML.
- Save persists the same source and overlay alignment represented by the preview.
- Empty media, invalid external URL, loading media, and missing asset states remain clear.

## Hero import

The attached hero data is preserved at `src/infrastructure/mock/data/hero.import.json`. Use **Carousels -> Import hero JSON** to add four individual records: `hero-1`, `hero-2`, `hero-3`, and `hero-4`. Each `publicId` is converted to a Cloudinary delivery URL.