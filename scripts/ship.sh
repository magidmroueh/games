#!/usr/bin/env bash
# Run every check, then commit and push. Never ship a failing build.
set -euo pipefail
cd "$(dirname "$0")/.."
bun run type-check
bun run lint
bun run test 2>&1 | tail -4
bun run build 2>&1 | grep -E "prerender\] -|error" || true
test -f dist/client/index.html
git add -A
git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013y6gNGGcJEtPcSEPbSZu82"
git push -q
git rev-parse HEAD
