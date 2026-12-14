---
name: project-conventions
description: Shared coding conventions and project structure rules for theta-drift-ui. Invoke at the start of any task in this repo.
---

# Project conventions

## Workspace layout

- `micro-frontends/shell` is the host app, and remotes also live in `micro-frontends/<name>`.
- Shared code lives in `libs/<name>`. Library components sit directly in `libs/<name>/src/lib/` with no extra nested folder (e.g. `libs/navigation/src/lib/navigation.ts`).
- Import libs through their `@theta-drift-ui/<name>` alias, never by relative path across projects.
- When moving a project, update every path that mentions it (`project.json`, tsconfigs, federation config, output paths) and keep Nx project names unchanged unless asked.

## Micro-frontend structure

- Do not use a `src/app/` folder or a wrapper `App` component. Place `app.config.ts` and `app.routes.ts` directly in `src/`, bootstrap the main feature component in `bootstrap.ts`, and render its selector in `index.html`.
- Each feature component lives in its own folder directly under `src/`, named after the feature, with the `.component` suffix on every file:
  ```
  micro-frontends/stories/src/
    main.ts / bootstrap.ts / index.html / styles.scss / app.config.ts / app.routes.ts
    stories/
      stories.component.ts
      stories.component.html
      stories.component.scss
      stories.component.spec.ts
  ```
- `app.routes.ts` (exposed as `./Routes` in `federation.config.mjs` for remotes) imports components from `./<feature>/<feature>.component`.
- Class names stay without a suffix (`Stories`, not `StoriesComponent`).

## Code style

- Follow the rules in `AGENTS.md` (standalone components, signals, native control flow, `inject()`).
- Co-locate a component's `.html`, `.scss` and `.spec.ts` files next to its `.ts` file.

## E2E tests

- Each e2e project lives inside the project or lib it tests, in a folder named `e2e` (e.g. `micro-frontends/shell/e2e`, `micro-frontends/stories/e2e`, `libs/navigation/e2e`). Do not create top-level `<name>-e2e` folders.
- The Nx project name stays unique (e.g. `shell-e2e`), only the folder is named `e2e`.
- Fix relative paths (`../../../tsconfig.base.json`, `../../../eslint.config.mjs`) and `sourceRoot` after generating or moving an e2e project.

