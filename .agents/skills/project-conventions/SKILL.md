---
name: project-conventions
description: Shared coding conventions and project structure rules for theta-drift-ui. Invoke at the start of any task in this repo.
---

# Project conventions

## Workspace layout

- `apps/shell` is the host app. Micro-frontends (remotes) live in `micro-frontends/<name>`, not in `apps/`.
- Shared code lives in `libs/<name>`. Library components sit directly in `libs/<name>/src/lib/` with no extra nested folder (e.g. `libs/navigation/src/lib/navigation.ts`).
- Import libs through their `@theta-drift-ui/<name>` alias, never by relative path across projects.
- When moving a project, update every path that mentions it (`project.json`, tsconfigs, federation config, output paths) and keep Nx project names unchanged unless asked.

## Micro-frontend structure

- The remote's root `App` (`app.ts`, `app.html`, `app.scss`) is only a bootstrap shell with a `<router-outlet />`. It holds no feature content.
- Keep the default `src/app/` folder for the root app files only. Each feature component lives in its own folder directly under `src/` (next to `app/`, not inside it), named after the feature, with the `.component` suffix on every file:
  ```
  micro-frontends/stories/src/
    main.ts / bootstrap.ts / index.html / styles.scss
    app/
      app.ts / app.html / app.scss / app.config.ts / app.routes.ts / app.spec.ts
    stories/
      stories.component.ts
      stories.component.html
      stories.component.scss
      stories.component.spec.ts
  ```
- `app.routes.ts` (exposed as `./Routes` in `federation.config.mjs`) imports components from `../<feature>/<feature>.component`.
- Class names stay without a suffix (`Stories`, not `StoriesComponent`).

## Code style

- Follow the rules in `AGENTS.md` (standalone components, signals, native control flow, `inject()`).
- Co-locate a component's `.html`, `.scss` and `.spec.ts` files next to its `.ts` file.

## E2E tests

- Each e2e project lives inside the project or lib it tests, in a folder named `e2e` (e.g. `apps/shell/e2e`, `micro-frontends/stories/e2e`, `libs/navigation/e2e`). Do not create top-level `<name>-e2e` folders.
- The Nx project name stays unique (e.g. `shell-e2e`), only the folder is named `e2e`.
- Fix relative paths (`../../../tsconfig.base.json`, `../../../eslint.config.mjs`) and `sourceRoot` after generating or moving an e2e project.

