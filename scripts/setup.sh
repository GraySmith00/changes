#!/bin/sh
set -eu
mkdir -p .tools
version=0.0.28
rev=3f1b2592314d5529a44578bd515bc5dcc8f164f1
if [ ! -x ".tools/compiler/toolchains/v$version/blood" ]; then
 curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/c3b7430d145ebedb7248e0b92a86780d14c8c211/tools/install/install.sh -o .tools/install.sh
 echo '29e42b571c5a519500dd65a94a285d20ade25f9a953f78c935f139309b526251  .tools/install.sh' | shasum -a 256 -c -
 sh .tools/install.sh --version "$version" --root "$PWD/.tools/compiler" --no-default
fi
if [ ! -d .tools/web/.git ]; then
 git init -q .tools/web
 git -C .tools/web fetch -q --depth 1 https://github.com/anomalyco/blood-web.git "$rev"
 git -C .tools/web checkout -q FETCH_HEAD
fi
test "$(git -C .tools/web rev-parse HEAD)" = "$rev"
# Test-only finite-state exploration library at the matching Blood release.
core=c3b7430d145ebedb7248e0b92a86780d14c8c211
if [ ! -d .tools/blood/.git ]; then
 git init -q .tools/blood
 git -C .tools/blood remote add origin https://github.com/anomalyco/blood.git
 git -C .tools/blood sparse-checkout set pkg/verify
 git -C .tools/blood fetch -q --depth 1 --filter=blob:none origin "$core"
 git -C .tools/blood checkout -q FETCH_HEAD
fi
test "$(git -C .tools/blood rev-parse HEAD)" = "$core"
test -f .tools/blood/pkg/verify/package.blood
. scripts/env.sh
blood --version
"${BLOOD_CC:-clang}" --version | head -1
"${BLOOD_WASM_LD:-wasm-ld}" --version
