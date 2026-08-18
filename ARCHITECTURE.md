# Architecture

## Direction

```text
Presentation -> Application -> Domain <- Infrastructure
```

Feature UI and use cases depend on repository interfaces. Mock, Firebase, Cloudinary, and future API adapters implement those interfaces outside the feature business layer.

## Boundaries

- `src/app`: application bootstrap, routing, providers, and configuration.
- `src/core`: domain-neutral types, errors, utilities, and permissions.
- `src/shared`: reusable presentation components and form patterns.
- `src/features`: independently removable business capabilities.
- `src/infrastructure`: data sources and repository implementations.

## Phase 2 application shell

`src/app/router` owns route definitions and the module-aware route registry. `src/shared/layouts` owns the persistent shell. Feature screens are route targets and do not decide whether infrastructure or modules are enabled. Disabled modules are omitted centrally from both route registration and navigation.

`src/app/providers` owns React adapters for session and authorization state. `src/core/permissions` contains framework-neutral roles, permission keys, and policy resolution. Firebase Authentication or another identity provider can replace the provider implementation without changing route, shell, or feature code.

Phase 3 keeps domain entities and repository contracts inside feature boundaries. Mock adapters live under `src/features/*/data` and consume structured records from `src/infrastructure/mock`; UI code does not import those records or adapters directly.

Phase 4 adds `MediaStorageService` as the storage boundary. `CloudinaryMediaStorageService` implements unsigned browser uploads using public configuration only; `MockMediaStorageService` keeps local development deterministic. `UploadMediaAsset` coordinates storage upload and repository metadata persistence, while retry calls the same operation so storage and metadata remain synchronized.

Phase 13 starts integrations at the application configuration boundary. `resolveCloudinaryConfig` accepts only public Vite environment values, rejects partial configuration, and preserves the mock storage fallback when external settings are absent. Feature and domain code remain independent of this configuration decision.

Firebase integration follows the same boundary. `FirebaseAuthProvider` gates configured deployments with Firebase Authentication, `FirestoreDocumentStore` owns SDK document operations, and `FirestoreMediaAssetRepository` persists Cloudinary metadata through the media repository contract. Cloudinary deletion remains server-only because its signing secret must never enter the browser bundle.

The Media Library reads Firestore `mediaAssets` documents, whose `secureUrl` and `thumbnailUrl` point to Cloudinary delivery URLs. New uploads create those documents automatically. Existing Cloudinary account assets require a server-side Admin API import; the browser intentionally cannot enumerate them because that API requires a secret.

Editorial records use one Firestore `contentRecords` collection. Each document contains `contentType`, `name`, optional `status`, `payload`, `createdAt`, and `updatedAt`. The payload retains the domain shape for `portfolio`, `video`, `blog`, `service`, `package`, `contact`, and `person` records. Feature adapters provide list/filter, create, update, delete, ID lookup, name search, and status transitions without exposing Firestore to presentation code.

`FirestoreDocumentStore` shares concurrent reads, caches successful collection reads for 15 seconds, invalidates writes, and fails a request after eight seconds. This prevents each route from issuing duplicate initial reads and prevents a missing Firestore database from leaving screens in an indefinite loading state.
