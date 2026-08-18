# Phase 21: Cloudinary Library Discovery

## Goal

Make the existing Cloudinary account library discoverable in the Media workspace, including all images, all videos, and folder-wise browsing, while keeping Cloudinary Admin API credentials server-side.

## Access boundary

- Browser requests an application integration endpoint.
- Server endpoint uses Cloudinary Admin API credentials stored in server-only environment variables.
- `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` must never use `VITE_` names or enter the browser bundle.
- The existing unsigned upload flow remains unchanged.

## Discovery modes

### Simple mode

- Show a single combined media library.
- Include images and videos with a type filter.
- Support search by public ID, filename, format, and folder.
- Support status/metadata usage from Firestore after synchronization.

### All mode

- Fetch all supported Cloudinary resources through cursor-based pagination.
- Include image and video resource types.
- Show total fetched, current page, next cursor, and synchronization status.
- Never load the entire account into the browser in one request.

### Folder mode

- List Cloudinary folders through the server endpoint.
- Select a folder and fetch only that folder's image/video resources.
- Support nested folder paths.
- Preserve the Cloudinary `folder` and `publicId` in synchronized metadata.

## Firestore synchronization

- Normalize Cloudinary resources into the existing `MediaAsset` shape.
- Upsert `mediaAssets/{publicId}` or a stable encoded ID without creating duplicates.
- Preserve `secureUrl`, generated thumbnail URL, type, format, bytes, width, height, duration, folder tags, and timestamps.
- Keep locally edited title, alt text, tags, and publishing status when a resource is synchronized again.
- Report partial failures per page/resource and allow retry.

## Acceptance criteria

- Media workspace can switch between Simple and All modes.
- Images, videos, and folder-specific resources can be fetched from Cloudinary through the secure server boundary.
- Existing Cloudinary resources become visible in the Media Library after synchronization.
- Metadata editing continues to write to Firestore without overwriting Cloudinary-derived fields incorrectly.
- Cursor pagination, loading, empty, error, retry, offline, and permission-denied states are explicit.
- Tests cover response normalization, folder filtering, cursor handling, deduplication, metadata preservation, and secret-boundary configuration.