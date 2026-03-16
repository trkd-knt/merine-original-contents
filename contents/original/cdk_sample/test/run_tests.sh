#!/bin/sh
set -eu

CHALLENGE_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cd "$CHALLENGE_DIR"

if ! npm run build > /dev/null 2>&1; then
  echo "1..1"
  echo "not ok 1 [Build] TypeScript build failed"
  exit 1
fi

if ! node test/verify_requirements.js; then
  exit 1
fi
