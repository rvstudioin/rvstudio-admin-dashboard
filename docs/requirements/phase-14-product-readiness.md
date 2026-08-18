# Phase 14: Product Flow Verification and Content Authoring

## Stakeholder outcome

Every enabled workspace must support the complete content-management journey against mock data: discover the entry point, create or edit content, classify it, enrich it, preview it, save a draft, publish it, and recover from empty, error, and offline states.

## Audit findings

| Area | Current state | Required outcome |
| --- | --- | --- |
| Home | Existing sections and carousel slides can be edited; section creation and section-specific content editing are absent. | Add section/content creation and editing for every supported home section type, with preview and draft persistence. |
| Services | Service repository supports create/update; `+ New service` has no action. Package repository supports create/update; `+ Add package` has no action. | Expose service and package editors, including ordered package items, pricing, status, and validation. |
| Content authoring | Article, bio, project, video, service, package, and SEO content use plain text fields. | Provide one accessible content editor supporting plain text and HTML modes, formatting, alignment, lists, links, and custom font choices where the public renderer permits them. |
| Taxonomy | Category data is supplied as fixed mock reference arrays or repository list methods; management screens and create/edit/delete flows are absent. | Add taxonomy management for categories and subcategories, protect records in use, and expose taxonomy selection in content forms. |
| Create content | Dashboard button is present without a destination or flow. | Route it to a create-content hub with feature-aware actions and permission checks. |
| Verification | Existing tests cover many domain rules, but there is no route-by-route stakeholder acceptance checklist or browser smoke pass. | Add focused workflow tests and a repeatable desktop/mobile verification checklist. |

## Delivery increments

1. Create-content hub and service/package creation flows.
2. Home section creation and section-specific content editing.
3. Shared content editor contract and integration into content forms.
4. Category/subcategory management and relationship validation.
5. Route-level loading, empty, error, offline, and recovery verification.

## Acceptance criteria

- Dashboard `Create content` opens a real, permission-aware creation workflow.
- Services can be created, edited, published, archived, and assigned packages from the UI.
- Packages can be created, edited, reordered, published, and archived from the selected service.
- Home sections can be created, edited, reordered, enabled/disabled, previewed, and persisted as drafts.
- Rich content values are stored in an explicit representation and rendered safely in preview/public-style surfaces.
- Categories and subcategories can be created, edited, and archived with in-use validation.
- All new flows preserve keyboard access, visible focus, labels, responsive layouts, and mock-data determinism.
- Focused tests cover the business rules; lint, full tests, and production build remain green.