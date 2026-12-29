#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UI_ROOT="$(cd "$SCRIPT_DIR/../../../.." && pwd)"

usage() {
  if [[ $# -gt 0 ]]; then
    echo "Error: $1" >&2
    echo >&2
  fi
  cat >&2 <<'EOF'
Reshapes an Nx + Native Federation generated app into the theta-drift-ui micro-frontend layout
and registers it in shell. Run `npx nx g @nx/angular:application` and
`npx nx g @angular-architects/native-federation:init` first.

Usage:
  .agents/skills/create-micro-frontend/scripts/scaffold-mfe.sh <mfe-name> <port> [route-path]
EOF
  exit 1
}

[[ $# -eq 2 || $# -eq 3 ]] || usage

mfe_name="$1"
port="$2"
route_path="${3:-$mfe_name}"
route_path="${route_path#/}"

if [[ ! "$mfe_name" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  usage "mfe-name \"$mfe_name\" must be kebab-case (e.g. \"watchlist\")."
fi

if [[ "$mfe_name" == "shell" ]]; then
  usage "\"shell\" is the host application, not a remote micro-frontend."
fi

if [[ ! "$port" =~ ^[0-9]{4,5}$ ]] || [[ "$port" -le 4200 ]]; then
  usage "port \"$port\" must be an integer > 4200 (4200 is reserved for shell)."
fi

mfe_root="$UI_ROOT/micro-frontends/$mfe_name"
mfe_src="$mfe_root/src"
[[ -d "$mfe_src" ]] || usage "micro-frontends/$mfe_name/src not found. Run npx nx g @nx/angular:application first."
[[ -f "$mfe_root/federation.config.mjs" ]] || usage "micro-frontends/$mfe_name/federation.config.mjs not found. Run npx nx g @angular-architects/native-federation:init first."

manifest="$UI_ROOT/micro-frontends/shell/federation.manifest.json"
if [[ -f "$manifest" ]]; then
  existing_owner="$(awk -F'"' -v p=":$port/" '$0 ~ p { print $2 }' "$manifest")"
  if [[ -n "$existing_owner" && "$existing_owner" != "$mfe_name" ]]; then
    usage "Port $port is already used by \"$existing_owner\" in micro-frontends/shell/federation.manifest.json."
  fi
fi

to_pascal_case() {
  echo "$1" | awk -F- '{for(i=1;i<=NF;i++) printf "%s%s", toupper(substr($i,1,1)), substr($i,2); print ""}'
}

class_name="$(to_pascal_case "$mfe_name")"
comp_dir="$mfe_src/$mfe_name"

# 1. Remove generated src/app/ wrapper (App, NxWelcome, etc.)
rm -rf "$mfe_src/app"

# 2. Move public/favicon.ico -> favicon.ico and remove public/
if [[ -f "$mfe_root/public/favicon.ico" ]]; then
  mv "$mfe_root/public/favicon.ico" "$mfe_root/favicon.ico"
fi
rm -rf "$mfe_root/public"
if [[ ! -f "$mfe_root/favicon.ico" && -f "$UI_ROOT/micro-frontends/shell/favicon.ico" ]]; then
  cp "$UI_ROOT/micro-frontends/shell/favicon.ico" "$mfe_root/favicon.ico"
fi

# 3. Create root feature component in src/<name>/<name>.component.{ts,html,scss,spec.ts}
mkdir -p "$comp_dir"

cat > "$comp_dir/$mfe_name.component.ts" <<EOF
import { Component } from '@angular/core';

@Component({
  selector: 'app-$mfe_name',
  templateUrl: './$mfe_name.component.html',
  styleUrl: './$mfe_name.component.scss',
})
export class $class_name {}
EOF

: > "$comp_dir/$mfe_name.component.html"
: > "$comp_dir/$mfe_name.component.scss"

cat > "$comp_dir/$mfe_name.component.spec.ts" <<EOF
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { $class_name } from './$mfe_name.component';

describe('$class_name', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [$class_name],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });
});
EOF

# 4. Write src/app.routes.ts, src/app.config.ts, src/bootstrap.ts, src/main.ts, src/styles.scss, src/index.html
cat > "$mfe_src/app.routes.ts" <<EOF
import { Route } from '@angular/router';
import { $class_name } from './$mfe_name/$mfe_name.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: $class_name,
  },
];
EOF

cat > "$mfe_src/app.config.ts" <<'EOF'
import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(appRoutes, withComponentInputBinding()),
  ],
};
EOF

cat > "$mfe_src/bootstrap.ts" <<EOF
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { $class_name } from './$mfe_name/$mfe_name.component';

bootstrapApplication($class_name, appConfig).catch((err) => console.error(err));
EOF

cat > "$mfe_src/main.ts" <<'EOF'
import { initFederation } from '@angular-architects/native-federation';

initFederation(
  {},
  {
    hostRemoteEntry: { url: '/remoteEntry.json' },
  },
)
  .catch((err) => console.error(err))
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
EOF

cat > "$mfe_src/styles.scss" <<'EOF'
@use '../../shell/src/styles.scss';
EOF

if [[ -f "$mfe_src/index.html" ]]; then
  awk -v tag="app-$mfe_name" '
    {
      gsub(/<app-root><\/app-root>/, "<" tag "></" tag ">")
      print
    }
  ' "$mfe_src/index.html" > "$mfe_src/index.html.tmp"
  mv "$mfe_src/index.html.tmp" "$mfe_src/index.html"
fi

# 5. Update federation.config.mjs (expose ./Routes and share @ngrx/*)
cat > "$mfe_root/federation.config.mjs" <<EOF
import {
  withNativeFederation,
  fromPackageJson,
} from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: '$mfe_name',

  exposes: {
    './Routes': './micro-frontends/$mfe_name/src/app.routes.ts',
  },

  shared: fromPackageJson({
    singleton: true,
    strictVersion: true,
    requiredVersion: 'auto',
    build: 'package',
  }).patch(['@angular/*', '@ngrx/*'], {
    includeSecondaries: { keepAll: true },
  }),

  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],

  features: {
    denseChunking: true,
    denseExternals: true,
    strictImports: false,
  },
});
EOF

# 6. Update project.json (favicon asset path + unit-test buildTarget)
proj_json="$mfe_root/project.json"
if [[ -f "$proj_json" ]]; then
  awk -v mfe="$mfe_name" '
    /"glob":[[:space:]]*"\*\*\/\*"/ {
      sub(/\*\*\/\*/, "favicon.ico")
    }
    $0 ~ ("\"input\":[[:space:]]*\"micro-frontends/" mfe "/public\"") {
      sub("/public\"", "\"")
    }
    /"executor":[[:space:]]*"@angular\/build:unit-test"/ {
      in_test = 1
    }
    in_test && /"options":[[:space:]]*\{/ {
      print
      getline
      if ($0 !~ /"buildTarget"/) {
        printf "        \"buildTarget\": \"%s:esbuild:development\",\n", mfe
      }
      print
      in_test = 0
      next
    }
    { print }
  ' "$proj_json" > "$proj_json.tmp"
  mv "$proj_json.tmp" "$proj_json"
fi

# 7. Register in micro-frontends/shell/federation.manifest.json
if [[ -f "$manifest" ]]; then
  if grep -q "\"$mfe_name\"[[:space:]]*:" "$manifest"; then
    awk -v mfe="$mfe_name" -v p="$port" '
      $0 ~ ("\"" mfe "\"[[:space:]]*:") {
        comma = ($0 ~ /,[[:space:]]*$/) ? "," : ""
        printf "  \"%s\": \"http://localhost:%s/remoteEntry.json\"%s\n", mfe, p, comma
        next
      }
      { print }
    ' "$manifest" > "$manifest.tmp"
    mv "$manifest.tmp" "$manifest"
  else
    awk -v mfe="$mfe_name" -v p="$port" '
      { lines[++n] = $0 }
      END {
        for (i = 1; i <= n; i++) {
          if (i == n - 1 && lines[n] ~ /^[[:space:]]*\}/) {
            sub(/,[[:space:]]*$/, "", lines[i])
            print lines[i] ","
            printf "  \"%s\": \"http://localhost:%s/remoteEntry.json\"\n", mfe, p
          } else {
            print lines[i]
          }
        }
      }
    ' "$manifest" > "$manifest.tmp"
    mv "$manifest.tmp" "$manifest"
  fi
fi

# 8. Register route in micro-frontends/shell/src/app.routes.ts
shell_routes="$UI_ROOT/micro-frontends/shell/src/app.routes.ts"
if [[ -f "$shell_routes" ]] && ! grep -q "loadRemoteModule('$mfe_name'" "$shell_routes"; then
  awk -v mfe="$mfe_name" -v route="$route_path" '
    /^\];[[:space:]]*$/ {
      print "  {"
      printf "    path: \x27%s\x27,\n", route
      print "    loadChildren: () =>"
      printf "      loadRemoteModule(\x27%s\x27, \x27./Routes\x27).then((m) => m.appRoutes),\n", mfe
      print "  },"
    }
    { print }
  ' "$shell_routes" > "$shell_routes.tmp"
  mv "$shell_routes.tmp" "$shell_routes"
fi

echo "Normalized micro-frontend \"$mfe_name\" (port $port, route '/$route_path'):"
echo "  - micro-frontends/$mfe_name/project.json"
echo "  - micro-frontends/$mfe_name/federation.config.mjs"
echo "  - micro-frontends/$mfe_name/favicon.ico"
echo "  - micro-frontends/$mfe_name/src/{main.ts,bootstrap.ts,index.html,styles.scss,app.config.ts,app.routes.ts}"
echo "  - micro-frontends/$mfe_name/src/$mfe_name/$mfe_name.component.{ts,html,scss,spec.ts}"
echo "  - micro-frontends/shell/federation.manifest.json"
echo "  - micro-frontends/shell/src/app.routes.ts"
