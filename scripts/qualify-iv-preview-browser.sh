#!/usr/bin/env bash
# Qualification-only preview; never change the normal build command on other refs.
set -euo pipefail
if [[ "${VERCEL_ENV:-}" != preview || "${VERCEL_GIT_COMMIT_REF:-}" != "qualification/iv-lp-011-browser-20261209" ]]; then
  echo IV_BROWSER_GATE_NOT_REQUESTED
  exit 0
fi
echo "IV_BROWSER_GATE_BEGIN revision=${VERCEL_GIT_COMMIT_SHA:-unknown}"
# Drop inherited build environment for browser tests. Local snapshot only.
env -i PATH="$PATH" HOME="$HOME" CI=true NEXT_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH="$HOME/.cache/ms-playwright" OBSERVATORY_V2_STORAGE_BACKEND=SNAPSHOT bash -c '
 set -euo pipefail
 timeout 180s ./node_modules/.bin/playwright install --only-shell chromium
 export CHROME_PATH="$(find "$PLAYWRIGHT_BROWSERS_PATH" -type f \( -name headless_shell -o -name chrome-headless-shell \) -path "*/chromium_headless_shell-1161/*" -print -quit)"
 test -n "$CHROME_PATH" && test -x "$CHROME_PATH"
 ldd "$CHROME_PATH" | grep "not found" && exit 3 || true
 "$CHROME_PATH" --version
 timeout 240s npm run test:e2e -- living-economy.spec.ts living-economy-renderer.spec.ts --workers=2
 timeout 300s npm run test:e2e -- --workers=2
 echo IV_BROWSER_GATE_PASS
'
