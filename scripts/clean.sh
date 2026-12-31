#!/bin/sh
# Use a disposable checkout and a new store. Keep the user's checkout intact.
set -eu
. scripts/env.sh
base="$(mktemp -d)"
trap 'rm -rf "$base"' EXIT
mkdir -p "$base/src/.tools/web/pkg"
cp -R app public scripts workspace.blood "$base/src/"
cp -R .tools/web/pkg/web "$base/src/.tools/web/pkg/"
cp -R .tools/web/js .tools/web/LICENSE "$base/src/.tools/web/"
mkdir -p "$base/src/evidence"
cp evidence/phase "$base/src/evidence/"
export BLOOD_DB="$base/cache"
(
 cd "$base/src"
 scripts/b build
 scripts/b build
 scripts/b test --engine native app/
)
cat "$base/src/evidence/builds.jsonl" >> evidence/builds.jsonl
if cmp "$base/src/dist/studio.wasm" dist/studio.wasm; then
 echo "Byte-identical Wasm in isolated copy."
else
 echo "Different Wasm bytes in isolated build."
 exit 1
fi
diff -qr dist "$base/src/dist"
echo "Static directories match."
