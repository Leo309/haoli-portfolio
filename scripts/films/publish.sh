#!/bin/sh
# Daily: rebuild the films snapshot and push it to main, which redeploys the site.
# Called by the channel's daily stats job after it has filled in plan/LOG.md.
#
# It works in its own clone, never in a folder a person or another session is
# editing, so it cannot pick up or disturb unfinished work.
set -eu

REPO="https://github.com/Leo309/haoli-portfolio.git"
DIR="${HAOLI_PUBLISH_DIR:-$HOME/.cache/haoli/portfolio-publish}"

if [ ! -d "$DIR/.git" ]; then
  mkdir -p "$(dirname "$DIR")"
  git clone --quiet "$REPO" "$DIR"
fi
cd "$DIR"

# This clone exists only for this script, so matching main exactly loses nothing
git fetch --quiet origin main
git checkout --quiet main
git reset --quiet --hard origin/main

# Exits non-zero, and so stops here, when the numbers look like a misread
node scripts/films/build-stats.mjs

# Only the files the builder owns; nothing else can ride along
git add src/lib/films-snapshot.json public/films scripts/films/film-map.json
if git diff --cached --quiet; then
  echo "Nothing changed; not pushing."
  exit 0
fi
git commit --quiet -m "chore(films): daily stats snapshot $(date +%F)"
git push --quiet origin main
echo "Pushed the snapshot for $(date +%F)."
