#!/bin/sh
# Optional local linker for a machine with Homebrew LLVM 21 on arm64 Tahoe.
set -eu
mkdir -p .tools
cd .tools
digest=ac2b17659f0a2434c6ed399b3a0fe31c8d052f7433568020a692dfe6a213a1f4
[ -f lld.tar.gz ] || curl -fsSL -H "Authorization: Bearer QQ==" "https://ghcr.io/v2/homebrew/core/lld/21/blobs/sha256:$digest" -o lld.tar.gz
echo "$digest  lld.tar.gz" | shasum -a 256 -c -
tar -xzf lld.tar.gz
cd lld@21/21.1.8_1
for item in lib/*.dylib bin/lld; do
 chmod u+w "$item"
 install_name_tool -change '@@HOMEBREW_PREFIX@@/opt/zstd/lib/libzstd.1.dylib' /opt/homebrew/opt/zstd/lib/libzstd.1.dylib -change '@@HOMEBREW_PREFIX@@/opt/llvm@21/lib/libLLVM.dylib' /opt/homebrew/opt/llvm/lib/libLLVM.dylib "$item"
 codesign --force --sign - "$item"
done
bin/wasm-ld --version
