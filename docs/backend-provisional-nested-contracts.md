# Provisional Nested API Contracts

**Status:** Additive and provisional  
**Audience:** RV Studio backend team  
**Frontend authority:** Existing frontend TypeScript definitions in `src/features/**/domain/entities`  
**Approval rule:** No nested contract is final until the frontend TypeScript definitions and compatibility tests are provided to the backend team.

## 1. Purpose

This document isolates nested API structures whose final backend shape must remain additive and provisional:

- Recent Works tile objects.
- Video source objects.
- Package item objects.
- Contact address objects.
- SEO objects.
- Related nested media and relationship references.

The backend must not finalize, simplify, rename, remove, or reinterpret these structures based only on an earlier API document.

## 2. Non-Negotiable Compatibility Rules

1. Existing frontend TypeScript definitions are the compatibility authority.
2. Provisional fields may be added, but existing fields must not be removed or renamed silently.
3. The backend must not require the frontend to invent IDs, URLs, enum values, timestamps, labels, order values, SEO values, or relationship references.
4. The backend must preserve unknown additive fields during read/update cycles where the storage model allows it.
5. Partial updates must not clear omitted nested fields.
6. Arrays must preserve order unless an explicit reorder operation is requested.
7. `null`, omitted, empty arrays, and empty strings must not be treated as interchangeable without an agreed contract.
8. Enum values must be taken from the frontend definitions or explicitly versioned before use.
9. Any final nested contract requires:
   - The exact frontend TypeScript type.
   - Request and response examples.
   - Required/optional/nullability rules.
   - Runtime validation schemas.
   - Round-trip compatibility tests.
   - A migration and rollback plan.
10. Until these conditions pass, the backend must label the contract provisional and must not request frontend runtime schema changes.

## 3. Recent Works Tile Contract

### Current frontend shape

Source: `src/features/home/domain/entities/RecentWorks.ts`

```ts
type RecentWorksItemSource =
  | { type: 'media'; mediaId: string }
  | { type: 'external'; url: string }

type RecentWorksItem = {
  id: string
  label: string
  title: string
  style: RecentWorksStyle
  source: RecentWorksItemSource
  order: number
  projectId?: string
}
```

The current frontend also supports composition-level values:

```ts
type RecentWorks = {
  id: string
  title: string
  subtitle?: string
  description?: string
  projectIds: string[]
  items?: RecentWorksItem[]
  layout?: RecentWorksLayout
  maxItems: number
  featuredOnly: boolean
  status: 'draft' | 'published' | 'archived'
  updatedAt: string
}
```

The section configuration is separate:

```ts
type RecentWorksSectionConfig = {
  eyebrow: string
  titlePrefix: string
  titleEm: string
  viewAllLabel: string
  viewAllLink: string
}
```

### Provisional backend rules

- Do not reduce a tile to only `projectId`, `mediaUrl`, and `order`.
- Preserve `label`, `title`, `style`, discriminated `source`, optional `projectId`, and `order`.
- Preserve the composition and section configuration separately or provide one explicitly versioned aggregate DTO.
- Do not convert `mediaId` into a URL-only field.
- Do not invent a project ID when a tile uses an external source.
- Preserve all currently supported layout values, including five-tile variants.

### Finalization required

The backend team must receive the exact final `RecentWorksStyle`, `RecentWorksLayout`, item, composition, and section configuration definitions before final schema publication.

## 4. Video Source Contract

### Current frontend shape

Source: `src/features/videos/domain/entities/Video.ts`

```ts
type VideoSource =
  | {
      type: 'cloudinary'
      publicId: string
      url: string
      durationSeconds?: number
    }
  | {
      type: 'external'
      provider: 'youtube' | 'vimeo' | 'other'
      url: string
    }
```

The video entity also contains:

```ts
type Video = {
  title: string
  slug: string
  description: string
  categoryId: string
  source: VideoSource
  thumbnailMediaId?: string
  relatedPortfolioProjectIds: string[]
  status: 'draft' | 'published' | 'archived'
  seo?: SeoObject
  updatedAt: string
}
```

### Provisional backend rules

- Do not replace the discriminated source with only `sourceUrl`.
- Preserve the provider discriminator and provider-specific fields.
- Do not convert `thumbnailMediaId` to a URL-only field.
- Preserve `durationSeconds` semantics; do not silently rename it to `duration`.
- Preserve related portfolio project IDs.
- Validate provider-specific URL and public ID requirements server-side.

### Finalization required

The backend team must receive the exact frontend `VideoSource` type, provider validation rules, and examples for Cloudinary, YouTube, Vimeo, and other external sources.

## 5. Package Item Contract

### Current frontend shape

Source: `src/features/services/domain/entities/Package.ts`

```ts
type PackageItem = {
  id: string
  content: string
  order: number
}
```

The package also contains:

```ts
type Package = {
  serviceId: string
  name: string
  slug: string
  description: string
  price?: number
  currency: string
  pricingType: 'fixed' | 'starting-from' | 'custom-quote'
  locationSurcharge?: number
  validity?: string
  terms?: string
  items: PackageItem[]
  status: 'draft' | 'published' | 'archived'
  seo?: SeoObject
  updatedAt: string
}
```

### Provisional backend rules

- Do not use `items: string[]` as the final contract.
- Preserve item IDs so the frontend can edit and reorder individual items.
- Preserve integer `order` values and array ordering.
- Do not invent item IDs in React. IDs must be backend-owned or supplied by an explicit create operation.
- Preserve pricing type and optional pricing fields.
- Do not interpret an omitted price as zero.
- Do not silently convert currency or pricing type.

### Finalization required

The backend team must receive the final package-item lifecycle semantics: whether item IDs are client-supplied or server-generated, how reorder conflicts work, and how partial updates affect omitted items.

## 6. Contact Address Contract

### Current frontend shape

Source: `src/features/contact/domain/entities/ContactDetails.ts`

```ts
type ContactAddress = {
  id: string
  label: string
  line1: string
  line2?: string
  city: string
  state?: string
  postalCode?: string
  country: string
  mapUrl?: string
  order: number
}
```

Contact details also contain structured email, phone, and social-link objects with IDs and order values.

### Provisional backend rules

- Do not replace addresses with `string[]`.
- Preserve `id`, label, address lines, locality fields, country, optional map URL, and order.
- Do not concatenate fields into one display string as the canonical stored value.
- Validate `mapUrl` as an absolute URL when present.
- Preserve omitted optional fields distinctly from empty values where the frontend form depends on that distinction.
- Preserve ordering and IDs across updates.

### Finalization required

The backend team must receive the final definitions for `ContactAddress`, `ContactEmail`, `ContactPhone`, and `ContactSocialLink`, including validation, ID ownership, ordering, and deletion behavior.

## 7. SEO Object Contract

### Current frontend inline shape

Several frontend entities currently use:

```ts
type SeoObject = {
  title?: string
  description?: string
  canonical?: string
}
```

Some entities additionally use a media reference such as `ogImageMediaId`.

The site-level SEO entity is richer:

```ts
type SeoSettings = {
  siteTitle: string
  siteDescription: string
  canonicalBaseUrl: string
  defaultSocialImageMediaId?: string
  robotsPolicy:
    | 'index-follow'
    | 'noindex-follow'
    | 'index-nofollow'
    | 'noindex-nofollow'
  sitemapEnabled: boolean
  updatedAt: string
}
```

### Provisional backend rules

- Do not assume inline SEO and site-level SEO are the same object.
- Preserve optionality of inline SEO fields.
- Validate canonical URLs as absolute URLs where required.
- Preserve media IDs for social images; do not replace them with URL-only fields.
- Preserve the complete robots-policy enum and sitemap flag for site settings.
- Do not invent SEO titles, descriptions, canonical URLs, or social-image IDs.
- Do not default an omitted SEO object to an empty object unless the frontend contract explicitly accepts that representation.

### Finalization required

The backend team must receive the final shared `SeoObject` definition, the list of entities that use it, the site-level SEO definition, URL validation rules, nullability rules, and update semantics.

## 8. Nested Relationship and Media References

The frontend uses IDs for relationships and media references in several places:

- `mediaId`.
- `coverMediaId`.
- `galleryMediaIds`.
- `thumbnailMediaId`.
- `portraitMediaId`.
- `featuredMediaId`.
- `relatedPortfolioProjectIds`.
- `relatedProjectIds`.
- `relatedVideoIds`.
- `memberIds`.
- `categoryId`, `subcategoryId`, `clientId`, and `serviceId`.

### Provisional backend rules

- Preserve IDs as IDs in admin DTOs.
- Validate referenced records server-side.
- Do not replace IDs with display names or URLs in the canonical admin response.
- Do not invent relationship IDs when a relationship is missing.
- Define behavior for deleted, archived, or inaccessible referenced records.
- Return stable relationship errors rather than silently dropping references.

## 9. Required Backend Handoff Package

Before frontend integration, provide:

1. Final TypeScript-compatible definitions for every nested object.
2. JSON Schema or Zod runtime schemas for requests and responses.
3. OpenAPI documentation generated from those schemas.
4. Complete examples for create, update, list, detail, import, and lifecycle operations.
5. Required, optional, nullable, and default rules for every field.
6. Enum definitions and invalid-value behavior.
7. ID ownership and generation rules.
8. Array ordering and reorder conflict behavior.
9. Partial-update semantics for nested objects and arrays.
10. Migration compatibility with existing Firestore/mock records.
11. Contract tests proving read/write round-trip preservation.
12. Rollback instructions.

## 10. Approval Gate

These nested contracts are approved for frontend integration only when:

- The frontend TypeScript definitions have been supplied to the backend team.
- Backend DTOs preserve all required frontend fields.
- No frontend value must be invented.
- No existing frontend field is silently dropped or renamed.
- Existing mock and Firebase workflows remain operational.
- Contract tests pass for full nested create/update/read round trips.
- The API version and migration strategy are documented.

Until this approval gate passes, all nested contracts in this document remain **additive/provisional** and the frontend must not change its runtime schemas to accommodate them.
