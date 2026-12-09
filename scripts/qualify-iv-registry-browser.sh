#!/usr/bin/env bash
# Isolated qualification only. Do not merge this diagnostic build command into main.
set -euo pipefail
if [[ "${VERCEL_ENV:-}" != preview || "${VERCEL_GIT_COMMIT_REF:-}" != "qualification/iv-lp-011-closure-browser-20261209" ]]; then
 echo IV_REGISTRY_BROWSER_NOT_REQUESTED
 exit 0
fi
printf 'IV_REGISTRY_BROWSER_BEGIN revision=%s\n' "${VERCEL_GIT_COMMIT_SHA:-unknown}"
# No inherited deployment credentials, no lifecycle scripts, no repository dependency changes.
env -i PATH="$PATH" HOME="$HOME" CI=true NEXT_TELEMETRY_DISABLED=1 OBSERVATORY_V2_STORAGE_BACKEND=SNAPSHOT bash -c '
 set -euo pipefail
 work="$(mktemp -d)"
 trap "rm -rf -- \"$work\"" EXIT
 export npm_config_cache="$work/cache"
 export npm_config_registry=https://registry.npmjs.org/
 export npm_config_fetch_retries=0
 export npm_config_fetch_timeout=60000
 # Chromium 133 is a separately pinned serverless executable, not the Playwright 134 build.
 # Browser-only diagnostic: the application dependency tree stays unchanged.
 timeout 90s npm install --prefix "$work" --ignore-scripts --no-audit --no-fund --save-exact @sparticuz/chromium@133.0.0
 echo IV_REGISTRY_PACKAGE_INSTALLED
 export CHROME_PATH="$(VERCEL=1 timeout 60s node -e "require(process.argv[1]).executablePath().then(p=>console.log(p)).catch(e=>{console.error(e.message);process.exit(1)})" "$work/node_modules/@sparticuz/chromium")"
 test -x "$CHROME_PATH"
 # The pinned package only expands AL2023 libraries when its platform detector is set.
 export LD_LIBRARY_PATH=/tmp/al2023/lib FONTCONFIG_PATH=/tmp/fonts
 test -d "$LD_LIBRARY_PATH"
 ldd "$CHROME_PATH" > "$work/ldd.txt"
 if grep "not found" "$work/ldd.txt"; then exit 3; fi
 "$CHROME_PATH" --version
 echo IV_BROWSER_EXECUTABLE_READY
 timeout 240s npm run test:e2e -- living-economy.spec.ts living-economy-renderer.spec.ts living-economy-closure.spec.ts --workers=2
 echo IV_TARGETED_BROWSER_PASS
 # Scope: all frontend browser tests except the two producer-fixture checks.
 # The actual full-suite verdict remains BLOCKED_SC08_FIXTURE, never PASS.
 echo IV_SCOPED_REGRESSION_BEGIN
 timeout 300s npm run test:e2e -- --workers=2 --grep-invert "actual local Python cross-contract fixture reaches the browser"
 echo IV_SCOPED_REGRESSION_PASS
 echo IV_FULL_BROWSER_BLOCKED_SC08_FIXTURE
'
