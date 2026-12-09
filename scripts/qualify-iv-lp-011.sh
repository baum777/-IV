#!/usr/bin/env bash
# Run in a disposable, clean checkout of the exact candidate. No runtime or deployment credentials needed.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
revision="$(git rev-parse HEAD)"
if [[ -n "$(git status --porcelain --untracked-files=all)" ]]; then
  echo "Refusing qualification on a dirty tree, including untracked files." >&2; exit 2
fi
# Ignored local Next.js env files can silently inject deployment credentials.
for envfile in .env .env.local .env.production .env.production.local; do
  if [[ -e "$envfile" ]]; then echo "Refusing checkout containing $envfile; use a fresh disposable clone." >&2; exit 2; fi
done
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
export CI=true NEXT_TELEMETRY_DISABLED=1 OBSERVATORY_V2_STORAGE_BACKEND=SNAPSHOT
unset PLAYWRIGHT_BASE_URL PLAYWRIGHT_STORAGE_STATE OBSERVATORY_V2_READ_TOKEN OBSERVATORY_V2_S3_ACCESS_KEY_ID OBSERVATORY_V2_S3_SECRET_ACCESS_KEY
# The two SC-08 producer/consumer tests require the actual locally generated Python artifact.
# Never synthesize a replacement or silently skip them.
if [[ -z "${SC08_FIXTURE:-}" || ! -f "$SC08_FIXTURE" || ! -r "$SC08_FIXTURE" ]]; then
  echo "BLOCKED_SC08_FIXTURE — generate the fixture from the private Python producer (see docs/iv-lp-011-checkpoints.md)." | tee -a "$evidence/verdict.txt"
  exit 2
fi
export SC08_FIXTURE="$(realpath "$SC08_FIXTURE")"
sha256sum "$SC08_FIXTURE" > "$evidence/sc08-fixture.sha256"
run dependency-install npm ci
run typecheck npm run typecheck
run unit npm run test:unit
run build npm run build
if [[ -z "${CHROME_PATH:-}" ]]; then
  run chromium-install npx --no-install playwright install chromium
  export CHROME_PATH="$(node -p "require('@playwright/test').chromium.executablePath()")"
fi
test -x "$CHROME_PATH" || { echo "CHROME_PATH is not executable" >&2; exit 2; }
printf 'chromium=%s\n' "$("$CHROME_PATH" --version)" >> "$evidence/revision.txt"
run living-economy npm run test:e2e -- living-economy.spec.ts living-economy-renderer.spec.ts living-economy-closure.spec.ts
run browser-regression npm run test:e2e
sha256sum -c "$evidence/sc08-fixture.sha256" >> "$evidence/verdict.txt"
if [[ "$(git rev-parse HEAD)" != "$revision" || -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "QUALIFICATION_INVALIDATED — revision or tracked files changed during execution." | tee -a "$evidence/verdict.txt"
  exit 2
fi
echo "AUTOMATED_SUITE_PASS — owner visual/WCAG/performance and source qualification remain separate." | tee -a "$evidence/verdict.txt"
echo "Evidence: $evidence"
