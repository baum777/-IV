#!/usr/bin/env bash
# Run in a disposable, clean checkout of the exact candidate. No runtime or deployment credentials needed.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
revision="$(git rev-parse HEAD)"
if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Refusing qualification on a dirty tracked tree." >&2; exit 2
fi
evidence="$(mktemp -d "${TMPDIR:-/tmp}/iv-lp-011-${revision:0:8}-XXXXXX")"
echo "Evidence directory: $evidence"
printf 'revision=%s\nnode=%s\nnpm=%s\n' "$revision" "$(node -v)" "$(npm -v)" > "$evidence/revision.txt"
run() {
  local name="$1"; shift
  printf '\n=== %s ===\n' "$name"
  if "$@" 2>&1 | tee "$evidence/$name.log"; then
    printf '%s PASS\n' "$name" | tee -a "$evidence/verdict.txt"
  else
    printf '%s FAIL\n' "$name" | tee -a "$evidence/verdict.txt"
    return 1
  fi
}
export CI=true NEXT_TELEMETRY_DISABLED=1
unset PLAYWRIGHT_BASE_URL PLAYWRIGHT_STORAGE_STATE
run dependency-install npm ci
run typecheck npm run typecheck
run unit npm run test:unit
run build npm run build
if [[ -z "${CHROME_PATH:-}" ]]; then
  run chromium-install npx playwright install chromium
  export CHROME_PATH="$(node -p "require('@playwright/test').chromium.executablePath()")"
fi
test -x "$CHROME_PATH" || { echo "CHROME_PATH is not executable" >&2; exit 2; }
printf 'chromium=%s\n' "$("$CHROME_PATH" --version)" >> "$evidence/revision.txt"
run living-economy npm run test:e2e -- living-economy.spec.ts living-economy-renderer.spec.ts
run browser-regression npm run test:e2e
echo "AUTOMATED_SUITE_PASS — owner visual/WCAG/performance and source qualification remain separate." | tee -a "$evidence/verdict.txt"
echo "Evidence: $evidence"
