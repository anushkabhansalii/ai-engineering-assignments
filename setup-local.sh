#!/usr/bin/env bash
# One-time local setup: writes every app's .env (git-ignored) from its .env.example and installs dependencies.
# Usage: ./setup-local.sh
# Keys are read from the GEMINI_API_KEY / TAVILY_API_KEY environment variables if set, otherwise prompted (hidden).
set -euo pipefail
cd "$(dirname "$0")"

if [ -z "${GEMINI_API_KEY:-}" ]; then read -rsp "Gemini API key: " GEMINI_API_KEY; echo; fi
if [ -z "${TAVILY_API_KEY:-}" ]; then read -rsp "Tavily API key (Week 1 apps 03 and 06): " TAVILY_API_KEY; echo; fi
MONGO_BASE="${MONGO_BASE:-mongodb://127.0.0.1:27017}"
JWT_SECRET="$(node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))")"

# Every folder that has a .env.example with real settings
for example in $(find week-1 week-2 week-3 -name .env.example -not -path '*/node_modules/*' | sort); do
  dir="$(dirname "$example")"
  grep -q "=" "$example" || continue   # skip comment-only examples
  if [ -f "$dir/.env" ] && [ "${OVERWRITE:-0}" != "1" ]; then
    echo "keep  $dir/.env (exists; OVERWRITE=1 to replace)"
    continue
  fi
  sed -e "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=$GEMINI_API_KEY|" \
      -e "s|^TAVILY_API_KEY=.*|TAVILY_API_KEY=$TAVILY_API_KEY|" \
      -e "s|^JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" \
      -e "s|^MONGO_URI=mongodb://127.0.0.1:27017|MONGO_URI=$MONGO_BASE|" \
      "$example" > "$dir/.env"
  chmod 600 "$dir/.env"
  echo "wrote $dir/.env"
done

echo "Installing dependencies (a few minutes)..."
for pkg in $(find week-1 week-2 week-3 -name package-lock.json -not -path '*/node_modules/*' | sort); do
  dir="$(dirname "$pkg")"
  echo "  npm ci in $dir"
  (cd "$dir" && npm ci --no-audit --no-fund --loglevel=error)
done
echo "Done. See README.md > Run each app on localhost."
