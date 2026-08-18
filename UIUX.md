# UI/UX

RV Studio Admin uses a mobile-first, editorial studio direction: warm ivory type, botanical charcoal surfaces, and restrained brass accents. The interface should feel calm and operational while giving media and stories visual priority.

Every data-driven view must account for loading, empty, error, offline, and success states. Touch targets, keyboard focus, semantic labels, responsive data views, and clear destructive actions are required.

Phase 1 establishes the shared visual language: charcoal canvas, warm ivory type, botanical green neutrals, brass actions, compact 8px corners, visible focus rings, and single-column mobile layouts. Reusable UI lives under `src/shared/ui` and must remain independent of feature data sources.

Shared states include polite loading announcements, alert-based errors with retry, dismissible success/error toasts, responsive tables with mobile row labels, and native modal dialogs with explicit titles and cancel behavior.
