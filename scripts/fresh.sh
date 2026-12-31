#!/bin/sh
# Optional networked reproduction in an empty temporary directory. Reuse
# system Python, Node, Git and Clang. All project dependencies install here.
set -eu
base="$(mktemp -d)"
trap 'rm -rf "$base"' EXIT
mkdir -p "$base/src/evidence"
cp -R app public scripts tests workspace.blood package*.json playwright.config.js "$base/src/"
cp evidence/phase "$base/src/evidence/"
export BLOOD_DB="$base/store"
folder=evidence
if [ "$(cat evidence/phase)" = closed ]; then folder=.tools; fi
(
 cd "$base/src"
 if [ "${LOCAL_LLD:-0}" = 1 ]; then sh scripts/lld-mac.sh; fi
 sh scripts/setup.sh
 . scripts/env.sh
 npm ci --no-audit --no-fund
 CHANGES_RUN=fresh-install scripts/b build
 scripts/b test --engine native app/
 node tests/pitch.mjs
)
mkdir -p "$folder"
cat "$base/src/$folder/builds.jsonl" >> "$folder/builds.jsonl"
diff -qr dist "$base/src/dist"
echo "Reinstalled toolchain produced a byte-identical static directory."
