---
name: create-lib
description: >-
  Generate, reshape, and verify a shared buildable library under libs/ in
  theta-drift-ui (UI component libraries or non-UI shared libraries like models,
  pipes, config). Use whenever creating a library or adding a component to libs/.
---

# Create Library (`theta-drift-ui`)

Use this skill whenever creating a shared library in `libs/<lib>/` (or adding an extra component to an existing UI library). For components inside a micro-frontend, use `create-component`.

## Step 1: Run the standard Nx library generator

From `theta-drift-ui/` (`<lib>` in `kebab-case`):

- **Shared UI component library** (e.g. `libs/rating-card`, `libs/logo`):
  ```sh
  npx nx g @nx/angular:library libs/<lib> \
    --buildable \
    --importPath=@theta-drift-ui/<lib> \
    --style=scss
  ```

- **Non-component shared library** (e.g. types, pipes, tokens):
  ```sh
  npx nx g @nx/angular:library libs/<lib> \
    --buildable \
    --importPath=@theta-drift-ui/<lib> \
    --standalone=false \
    --skipModule=true
  ```

- **Additional component inside an existing UI library**:
  ```sh
  npx nx g @nx/angular:component libs/<lib>/src/lib/<name>
  ```

## Step 2: Run the library layout script

From `theta-drift-ui/`, run [scaffold-lib.sh](./scripts/scaffold-lib.sh) (`[component-name]` defaults to `<lib>` for UI component libraries):

```sh
./.agents/skills/create-lib/scripts/scaffold-lib.sh <lib> [component-name]
```

This script flattens `libs/<lib>/src/lib/<name>/*` directly into `libs/<lib>/src/lib/`, ensures no `.component` suffix is used, removes `README.md`, adds `"styleIncludePaths": ["../../styles"]` to `ng-package.json` for UI libs, strips `it` blocks from `.spec.ts`, cleans unused `@angular/common` from `package.json`, and updates `src/index.ts`.

## Step 3: Verify the files are in the right places (Model step)

Inspect `libs/<lib>/` and `tsconfig.base.json` yourself:

1. **Check file paths**:
   - No `README.md` and no extra nested `libs/<lib>/src/lib/<name>/` subfolder.
   - For UI component libraries, files sit flat in `libs/<lib>/src/lib/` with **no** `.component` suffix:
     - `libs/<lib>/src/lib/<name>.ts`
     - `libs/<lib>/src/lib/<name>.html`
     - `libs/<lib>/src/lib/<name>.scss`
     - `libs/<lib>/src/lib/<name>.spec.ts`
   - For non-component libraries, keep one declaration per file in `libs/<lib>/src/lib/` and re-export each from `libs/<lib>/src/index.ts`.
   - `tsconfig.base.json` maps `"@theta-drift-ui/<lib>": ["./libs/<lib>/src/index.ts"]`.

2. **Check file contents**:
   - For UI components: selector is `lib-<name>`, class name is `<PascalName>` without `Component` suffix, `@Component` has no `standalone: true` or `OnPush`, `ng-package.json` includes `"styleIncludePaths": ["../../styles"]`, and `.spec.ts` has **no `it` blocks**.
   - `libs/<lib>/package.json` `peerDependencies` lists only packages actually imported by the library (including any cross-library `@theta-drift-ui/*` dependencies).

3. **Verify lint & build** (after adding the library's exports; do not run unit tests):
   ```sh
   npx nx lint <lib> && npx nx build <lib>
   ```
