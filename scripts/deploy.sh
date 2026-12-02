#!/usr/bin/env bash
# Build the site and publish dist/ to the gh-pages branch, which GitHub Pages serves.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
tmp=$(mktemp -d)
git worktree add -q "$tmp" gh-pages
git -C "$tmp" rm -rq --ignore-unmatch . >/dev/null
cp -R dist/. "$tmp"/
git -C "$tmp" add -A
git -C "$tmp" commit -qm "Deploy $(git rev-parse --short HEAD)" || echo "Nothing to deploy"
git -C "$tmp" push -q origin gh-pages
git worktree remove "$tmp"
