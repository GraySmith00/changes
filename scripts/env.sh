# Source from repository root.
export BLOOD_TOOLCHAIN=local BLOOD_TOOLCHAIN_AUTO=0 BLOOD_CALLS=off
export PATH="$PWD/.tools/compiler/toolchains/v0.0.28:$PWD/.tools/lld@21/21.1.8_1/bin:$PATH"
if [ -x /opt/homebrew/opt/llvm/bin/clang ]; then export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"; fi
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.tools/browsers"
