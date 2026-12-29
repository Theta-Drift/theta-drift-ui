---
name: create-micro-frontend
description: >-
  Generate, reshape, register, and verify a new Native Federation remote
  micro-frontend application in theta-drift-ui. Use whenever creating or adding
  a new micro-frontend (MFE) page/remote.
---

# Create Micro-Frontend (`theta-drift-ui`)

Follow these three steps in order whenever creating a new remote micro-frontend in `theta-drift-ui`.

## Step 1: Run the standard Nx & Native Federation generators

1. Check `micro-frontends/shell/federation.manifest.json` and pick the next unused port after the highest existing port (e.g. `4204`, `4205`, …).
2. From `theta-drift-ui/`, run the standard generators (`<name>` in `kebab-case`):

```sh
npx nx g @nx/angular:application micro-frontends/<name> \
  --bundler=esbuild \
  --ssr=false \
  --style=scss \
  --routing=true \
  --e2eTestRunner=none \
  --port=<port> \
  --no-interactive

npx nx g @angular-architects/native-federation:init \
  --project=<name> \
  --type=remote \
  --port=<port> \
  --no-interactive
```

> Note: If `native-federation:init` fails only at its final `Installing packages (pnpm)...` step in a sandboxed/offline shell, verify `micro-frontends/<name>/federation.config.mjs` and `micro-frontends/<name>/src/bootstrap.ts` were created—all packages are already installed—and proceed to Step 2.

## Step 2: Run the micro-frontend layout script

From `theta-drift-ui/`, run [scaffold-mfe.sh](./scripts/scaffold-mfe.sh) (`[route-path]` defaults to `<name>`, e.g. `watchlist` or `'portfolio/:id'`):

```sh
./.agents/skills/create-micro-frontend/scripts/scaffold-mfe.sh <name> <port> [route-path]
```

This script removes `src/app/` and `NxWelcome`, creates the root feature component under `src/<name>/<name>.component.{ts,html,scss,spec.ts}`, places `app.config.ts` and `app.routes.ts` directly in `src/`, configures `federation.config.mjs` (`./Routes` + `@ngrx/*` sharing), root-relative `'/remoteEntry.json'`, shell global styles, `favicon.ico`, and registers the remote in `shell`.

## Step 3: Verify the files are in the right places (Model step)

Inspect the workspace yourself before building out the page's business logic:

1. **Check `micro-frontends/<name>/` layout**:
   - `src/app/` and `public/` do **not** exist (`favicon.ico` sits at `micro-frontends/<name>/favicon.ico`).
   - `src/` directly contains `main.ts`, `bootstrap.ts`, `index.html`, `styles.scss`, `app.config.ts`, `app.routes.ts`.
   - `src/<name>/` contains `<name>.component.{ts,html,scss,spec.ts}` (selector `app-<name>`, class `<PascalName>` with no `Component` suffix, no `it` blocks in `.spec.ts`).
   - `federation.config.mjs` exposes `'./Routes': './micro-frontends/<name>/src/app.routes.ts'` and patches `['@angular/*', '@ngrx/*']`.
   - `src/main.ts` uses root-relative `'/remoteEntry.json'`, `src/styles.scss` has `@use '../../shell/src/styles.scss';`, and `src/app.config.ts` includes `withComponentInputBinding()`.

2. **Check `shell` & root config**:
   - `micro-frontends/shell/federation.manifest.json` maps `"<name>": "http://localhost:<port>/remoteEntry.json"`.
   - `micro-frontends/shell/src/app.routes.ts` has the lazy route calling `loadRemoteModule('<name>', './Routes').then((m) => m.appRoutes)`.
   - `package.json` does **not** have a new `start:<name>` script (only `start` and `start:shell`).
   - Check `git status`: if `native-federation:init` reformatted unrelated `micro-frontends/*/project.json` files, revert those unrelated formatting diffs.

3. **Verify lint & build** (do not run unit tests):
   ```sh
   npx nx lint <name> && npx nx lint shell && npx nx build <name> && npx nx build shell
   ```
