#!/usr/bin/env bash
# One-command local server for the Gradle Mastery course.
set -e
cd "$(dirname "$0")"

PORT="${1:-8000}"

echo "Serving Gradle Mastery at http://localhost:${PORT}"
echo "Press Ctrl+C to stop."

if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT"
elif command -v npx >/dev/null 2>&1; then
  npx --yes serve -l "$PORT" .
else
  echo "Need python3 or node/npx installed to serve." >&2
  exit 1
fi
