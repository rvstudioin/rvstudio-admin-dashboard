# Dependencies

## Runtime

### React

- Version: see `package.json`
- Purpose: component-based UI runtime.
- Why required: the selected product stack requires React.
- Used by: application presentation layer.
- Alternative considered: vanilla DOM APIs.
- Decision: React provides the component model and ecosystem required for the admin UI.
- Impact if removed: the presentation layer must be rebuilt.

### React DOM

- Version: see `package.json`
- Purpose: mount React into the browser.
- Why required: browser rendering entry point.
- Used by: `src/main.tsx`.
- Alternative considered: server-rendered framework.
- Decision: Vite client rendering is the current scope.
- Impact if removed: the browser entry point must change.

## Development

### Vite

- Version: see `package.json`
- Purpose: development server and production bundling.
- Why required: required project foundation.
- Used by: project scripts and app bootstrap.
- Alternative considered: another bundler.
- Decision: Vite is the requested foundation and keeps feedback fast.
- Impact if removed: scripts and build configuration must be replaced.

### TypeScript

- Version: see `package.json`
- Purpose: static typing.
- Why required: required project foundation and stable contracts.
- Used by: all source files.
- Alternative considered: JavaScript.
- Decision: TypeScript protects repository and domain boundaries.
- Impact if removed: contract safety and strict checks are lost.

### ESLint

- Version: see `package.json`
- Purpose: static code quality checks.
- Why required: catches common issues before review.
- Used by: `npm run lint`.
- Alternative considered: no linter.
- Decision: retain the scaffolded ESLint setup.
- Impact if removed: fewer automated quality checks.

### Vitest

- Version: see `package.json`
- Purpose: fast unit and integration test runner.
- Why required: Phase 0 needs an executable smoke test and future domain tests.
- Used by: `npm run test` and files matching `src/**/*.test.ts`.
- Alternative considered: Jest.
- Decision: Vitest is aligned with the Vite toolchain and requires less configuration.
- Impact if removed: test scripts and automated behavior checks must be replaced.

### React Router DOM

- Version: see `package.json`
- Purpose: client-side feature-oriented routing.
- Why required: Phase 2 needs navigable module routes, active navigation state, and a controlled not-found boundary.
- Used by: application router and shell navigation.
- Alternative considered: hash links and manual location state.
- Decision: React Router provides semantic route matching and keeps feature routes removable without custom routing code.
- Impact if removed: route matching, navigation state, and route boundaries must be rebuilt.

### Firebase

- Version: see `package.json`
- Purpose: Firebase Authentication and Firestore browser clients.
- Why required: Phase 13 real access and media metadata persistence use the existing application and repository boundaries.
- Used by: `src/infrastructure/firebase` and the Firebase authentication provider.
- Security boundary: only Firebase public web configuration is read by Vite; Firestore rules and server credentials remain outside the client.
- Impact if removed: configured deployments fall back to mock access and repositories.
