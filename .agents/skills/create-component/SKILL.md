---
name: create-component
description: >-
  Generate, reshape, and verify an Angular component inside an existing
  micro-frontend in theta-drift-ui. Use only for components inside
  micro-frontends—not for creating shared libs or new micro-frontend apps.
---

# Create Component (`theta-drift-ui`)

Use this skill only to add a **component inside an existing micro-frontend** (`micro-frontends/<mfe>/src/<name>/`). For shared libraries under `libs/`, use `create-lib`; for a new micro-frontend app, use `create-micro-frontend`.

## Step 1: Run the standard Nx component generator

From `theta-drift-ui/` (`<mfe>` and `<name>` in `kebab-case`):

```sh
npx nx g @nx/angular:component micro-frontends/<mfe>/src/<name>/<name>
```

## Step 2: Run the component layout script

From `theta-drift-ui/`, run [scaffold-component.sh](./scripts/scaffold-component.sh) to rename files with the `.component` suffix, update `templateUrl`/`styleUrl`/imports, clear the placeholder template, and strip `it` blocks from `.spec.ts`:

```sh
./.agents/skills/create-component/scripts/scaffold-component.sh <mfe> <name>
```

## Step 3: Verify the files are in the right places (Model step)

Inspect the generated directory and files yourself before implementing the component logic:

1. **Check file paths**:
   - Files sit directly under `micro-frontends/<mfe>/src/<name>/` (no `src/app/` folder) and every file has the `.component` suffix:
     - `micro-frontends/<mfe>/src/<name>/<name>.component.ts`
     - `micro-frontends/<mfe>/src/<name>/<name>.component.html`
     - `micro-frontends/<mfe>/src/<name>/<name>.component.scss`
     - `micro-frontends/<mfe>/src/<name>/<name>.component.spec.ts`

2. **Check file contents**:
   - Selector is `app-<name>`, class name is `<PascalName>` without a `Component` suffix, and `@Component` does **not** set `standalone: true` or `changeDetection: ChangeDetectionStrategy.OnPush`.
   - `.spec.ts` keeps `imports`, `describe`, and `beforeEach`, with **no `it` blocks** and **no assertions**.

3. **Verify lint & build** (after implementing the component; do not run unit tests):
   ```sh
   npx nx lint <mfe> && npx nx build <mfe>
   ```
