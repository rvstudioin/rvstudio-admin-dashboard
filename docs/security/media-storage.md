# Media Storage Security

The browser may use Cloudinary unsigned upload configuration consisting only of:

- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_CLOUDINARY_UPLOAD_PRESET`

No API secret is accepted in Vite client configuration. The `CloudinaryMediaStorageService` is an adapter behind the media storage contract and persists returned metadata through the media repository.

Cloudinary deletion intentionally fails in the browser adapter. Destructive deletion requires a signed server-side adapter or backend endpoint so credentials and authorization remain outside the client bundle.

When public configuration is absent, development uses `MockMediaStorageService`; this fallback is explicit and does not claim external persistence.
