---
name: architecture-patterns
description: Architecture, state management, HTTP client, library organization, and domain modeling rules for theta-drift-ui. Invoke at the start of any task in this repo.
---

# Architecture patterns

## Micro-frontend granularity & routing

- Keep each distinct page in its own micro-frontend rather than bundling multiple pages into one remote.
- When adding or renaming a remote, update `micro-frontends/shell/federation.manifest.json` and `micro-frontends/shell/src/app.routes.ts`. Do not add per-MFE `start:<mfe>` scripts in `package.json` (keep only `start` with `--parallel` and `start:shell`).
- Use root-relative paths (`'/federation.manifest.json'` and `'/remoteEntry.json'`) in `src/main.ts` `initFederation(...)` so deep-linked routes reload cleanly.
- Enable `withComponentInputBinding()` on `provideRouter(...)` so route parameters bind directly to component `input()` signals.
- Remotes inherit global styles via `@use '../../shell/src/styles.scss';` in their `src/styles.scss`.

## Store (`src/store/`)

- Use one state file (`<mfe>.state.ts`) with a single `<Name>State` interface and `initial<Name>State`, and one store file (`<mfe>.store.ts`) with a single `@ngrx/signals` `signalStore`. Do not split state into multiple interfaces/files or extract one-off `signalStoreFeature` files unless shared across stores.
- Use `rxMethod` with `tapResponse` (`@ngrx/operators`) for async operations.
- Move non-trivial derivation, filtering, or transformation logic out of `.store.ts` into a `@Service()` (`<name>.service.ts`) inside `src/store/`, and inject it into the store.

## HTTP clients (`src/client/`)

- HTTP data-fetching classes are clients, not services: place them in `src/client/<mfe>.client.ts` with a `Client` class suffix and `@Service()` (never in `src/services/`).

## Domain naming

- Name frontend models, client methods, and UI copy after frontend domain concepts rather than leaking backend pipeline or ingestion states into UI types.

## Shared libraries (`libs/`)

- Keep one declaration (interface, type, pipe, helper, or token) per file in `libs/<lib>/src/lib/` and re-export from `libs/<lib>/src/index.ts`.
- Split shared non-UI concerns by role: `@theta-drift-ui/models` for types, `@theta-drift-ui/helpers` for pure functions, `@theta-drift-ui/pipes` for thin pipes (delegating to `helpers` when logic is shared outside templates), and `@theta-drift-ui/config` for shared `InjectionToken`s and defaults (keep config values directly in code rather than adding `.env` bundler plugins).
- Add cross-library `@theta-drift-ui/<name>` dependencies to `peerDependencies` in the consuming library's `package.json`.
