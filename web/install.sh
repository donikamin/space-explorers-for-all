#!/bin/bash
# Vercel install step: Rust with the browser target, wasm-bindgen (same version as Cargo.lock), wasm-opt.
set -euo pipefail
command -v cc >/dev/null || dnf install -y gcc
curl -sSfL https://sh.rustup.rs | sh -s -- -y --profile minimal --target wasm32-unknown-unknown
V=$(grep -A1 '^name = "wasm-bindgen"$' Cargo.lock | tail -1 | cut -d'"' -f2)
mkdir -p .tools
curl -sSfL "https://github.com/wasm-bindgen/wasm-bindgen/releases/download/$V/wasm-bindgen-$V-x86_64-unknown-linux-musl.tar.gz" | tar xz --strip-components=1 -C .tools
curl -sSfL https://github.com/WebAssembly/binaryen/releases/download/version_123/binaryen-version_123-x86_64-linux.tar.gz | tar xz --strip-components=1 -C .tools
