# Phase 37 - API Login Connectivity

## Goal

Make local API-mode login reliable when the backend runs on a separate host or port, without changing the authentication contract or exposing credentials.

## Gap Analysis

The login request correctly targets `/api/v1/auth/login`, but the browser calls the configured absolute backend URL directly. Direct cross-origin calls can be rejected when the frontend origin differs from the backend CORS allowlist, and the client then reports the generic network error.

## Schema and Workflow Changes

- Use a same-origin `/api/v1` base URL for the local API-mode environment.
- Add a Vite development proxy that forwards `/api/v1` to a configurable backend target.
- Preserve absolute `VITE_API_BASE_URL` values for deployed environments where a reverse proxy is already configured.
- Keep the existing JWT login response and session-storage behavior unchanged.

## Acceptance Criteria

- Local API mode calls `/api/v1/auth/login` through the Vite origin.
- Vite forwards API requests to the configured backend target.
- The proxy target is configurable without hardcoding a production secret.
- Failed API diagnostics include the HTTP status when a response was received.
- Existing API client tests, lint, type-check, and build pass.
