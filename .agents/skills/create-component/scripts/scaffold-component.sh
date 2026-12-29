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
Reshapes an Nx-generated component inside an existing micro-frontend into the theta-drift-ui layout.
Run `npx nx g @nx/angular:component micro-frontends/<mfe>/src/<name>/<name>` first.

Usage:
  .agents/skills/create-component/scripts/scaffold-component.sh <mfe-name> <component-name>
EOF
  exit 1
}

assert_kebab() {
  local value="${1:-}"
  local label="$2"
  if [[ ! "$value" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
    usage "$label \"$value\" must be kebab-case (e.g. \"article-row\")."
  fi
}

# Accept optional leading --mfe for convenience, otherwise <mfe-name> <component-name>
if [[ "${1:-}" == "--mfe" ]]; then
  shift
fi

[[ $# -eq 2 ]] || usage

mfe_name="$1"
comp_name="$2"
assert_kebab "$mfe_name" "mfe-name"
assert_kebab "$comp_name" "component-name"

mfe_src="$UI_ROOT/micro-frontends/$mfe_name/src"
if [[ ! -d "$mfe_src" ]]; then
  available="$(ls -1 "$UI_ROOT/micro-frontends" 2>/dev/null | tr '\n' ' ' || true)"
  usage "Micro-frontend \"$mfe_name\" not found at micro-frontends/$mfe_name/src. Available: $available"
fi

comp_dir="$mfe_src/$comp_name"
mkdir -p "$comp_dir"

# Rescue files if nx g placed them directly under src/ or src/app/<name>/
for ext in ts html scss css spec.ts component.ts component.html component.scss component.css component.spec.ts; do
  if [[ -f "$mfe_src/$comp_name.$ext" ]]; then
    mv "$mfe_src/$comp_name.$ext" "$comp_dir/$comp_name.$ext"
  elif [[ -f "$mfe_src/app/$comp_name/$comp_name.$ext" ]]; then
    mv "$mfe_src/app/$comp_name/$comp_name.$ext" "$comp_dir/$comp_name.$ext"
  fi
done
rmdir "$mfe_src/app/$comp_name" 2>/dev/null || true
rmdir "$mfe_src/app" 2>/dev/null || true

# Convert .css to .scss if generated with css
[[ -f "$comp_dir/$comp_name.css" ]] && mv "$comp_dir/$comp_name.css" "$comp_dir/$comp_name.scss"
[[ -f "$comp_dir/$comp_name.component.css" ]] && mv "$comp_dir/$comp_name.component.css" "$comp_dir/$comp_name.component.scss"

# Rename <name>.<ext> -> <name>.component.<ext>
for ext in ts html scss spec.ts; do
  if [[ -f "$comp_dir/$comp_name.$ext" ]]; then
    mv "$comp_dir/$comp_name.$ext" "$comp_dir/$comp_name.component.$ext"
  fi
done

for ext in ts html scss spec.ts; do
  [[ -f "$comp_dir/$comp_name.component.$ext" ]] || usage "Expected generated file missing: micro-frontends/$mfe_name/src/$comp_name/$comp_name.component.$ext (run npx nx g @nx/angular:component first)."
done

# Update templateUrl, styleUrl, and strip empty imports: []
ts_file="$comp_dir/$comp_name.component.ts"
awk \
  -v old_tpl="./$comp_name.html" \
  -v new_tpl="./$comp_name.component.html" \
  -v old_scss="./$comp_name.scss" \
  -v old_css="./$comp_name.css" \
  -v new_style="./$comp_name.component.scss" '
  /^[[:space:]]*imports:[[:space:]]*\[\],[[:space:]]*$/ { next }
  {
    gsub(old_tpl, new_tpl)
    gsub(old_scss, new_style)
    gsub(old_css, new_style)
    print
  }
' "$ts_file" > "$ts_file.tmp"
mv "$ts_file.tmp" "$ts_file"

# Strip it() blocks, unused component var, and update import path in .spec.ts
spec_file="$comp_dir/$comp_name.component.spec.ts"
awk -v old_imp="./$comp_name" -v new_imp="./$comp_name.component" '
  in_it {
    if ($0 ~ /^[[:space:]]*\}\);[[:space:]]*$/) {
      in_it = 0
    }
    next
  }
  /^[[:space:]]*it\(/ {
    in_it = 1
    next
  }
  /^[[:space:]]*let component:/ { next }
  /^[[:space:]]*component = fixture\.componentInstance;/ { next }
  {
    gsub("\x27" old_imp "\x27", "\x27" new_imp "\x27")
    gsub("\"" old_imp "\"", "\"" new_imp "\"")
    lines[++n] = $0
  }
  END {
    for (i = 1; i <= n; i++) {
      if (lines[i] ~ /^[[:space:]]*$/ && (i == n || lines[i + 1] ~ /^\}\);[[:space:]]*$/ || (i > 1 && prev_blank))) {
        continue
      }
      print lines[i]
      prev_blank = (lines[i] ~ /^[[:space:]]*$/)
    }
  }
' "$spec_file" > "$spec_file.tmp"
mv "$spec_file.tmp" "$spec_file"

# Clear default "<p>name works!</p>" placeholder if untouched
if grep -Fqx "<p>$comp_name works!</p>" "$comp_dir/$comp_name.component.html"; then
  : > "$comp_dir/$comp_name.component.html"
fi

echo "Normalized MFE component in micro-frontends/$mfe_name/src/$comp_name/:"
for ext in ts html scss spec.ts; do
  echo "  - micro-frontends/$mfe_name/src/$comp_name/$comp_name.component.$ext"
done
