#!/bin/bash
# Builds the browser version into dist/.
set -euo pipefail
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"
export CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_OPT_LEVEL=s CARGO_PROFILE_RELEASE_STRIP=debuginfo CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16
# node_modules is what Vercel keeps between builds, so later builds are fast
export CARGO_TARGET_DIR="$PWD/node_modules/.cache/cargo"
cargo build --release -p game --target wasm32-unknown-unknown
rm -rf dist && mkdir -p dist
.tools/bin/wasm-opt --version || true
.tools/wasm-bindgen --target web --no-typescript --remove-name-section --out-dir dist --out-name game "$CARGO_TARGET_DIR/wasm32-unknown-unknown/release/game.wasm"
ls -l dist
if timeout 600 .tools/bin/wasm-opt -Os --all-features dist/game_bg.wasm -o dist/opt.wasm; then mv dist/opt.wasm dist/game_bg.wasm; else rm -f dist/opt.wasm; echo "wasm-opt skipped"; fi
cp -r assets dist/assets
rm -rf dist/assets/content
sed "s/__WASM_SIZE__/$(stat -c %s dist/game_bg.wasm)/" web/full.html > dist/full.html
# the simple mission: plain files, no build step
cp web/index.html web/style.css web/app.js web/art.js web/text.js dist/
cp docs/presentation/img/20_menu.jpg dist/cover.jpg
ls -l dist
