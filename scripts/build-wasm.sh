#!/usr/bin/env bash
# Construit le module wasm du gateway FigCraft, l'optimise, génère le glue et
# vérifie le budget de taille.
#
#   scripts/build-wasm.sh [--target web|nodejs]   (défaut : web)
#
# Le clone FigCraft et le crate wasm vivent hors du dépôt web :
#   FIGCRAFT_DIR  défaut ../../engines/figcraft
#   TARGET_DIR    défaut $FIGCRAFT_DIR/target
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FIGCRAFT_DIR="${FIGCRAFT_DIR:-$REPO_ROOT/../../engines/figcraft}"
TARGET_DIR="${CARGO_TARGET_DIR:-$FIGCRAFT_DIR/target}"
BUDGET_BYTES="${BUDGET_BYTES:-10000000}"
BINDGEN_TARGET="web"
[[ "${1:-}" == "--target" ]] && BINDGEN_TARGET="$2"

export PATH="$REPO_ROOT/node_modules/.bin:$HOME/.cargo/bin:$PATH"

for tool in cargo wasm-bindgen wasm-opt; do
  command -v "$tool" >/dev/null || { echo "outil manquant : $tool" >&2; exit 1; }
done

WASM="$TARGET_DIR/wasm32-unknown-unknown/release/mira_engine_figcraft_wasm.wasm"
OUT="$REPO_ROOT/public/engine"

CARGO_PROFILE_DEV_DEBUG=0 CARGO_TARGET_DIR="$TARGET_DIR" \
  cargo build --release --target wasm32-unknown-unknown -j 2 \
  --manifest-path "$REPO_ROOT/engines/mira-engine-figcraft-wasm/Cargo.toml"

mkdir -p "$OUT"
wasm-opt -Oz "$WASM" -o "$OUT/mira_engine_figcraft_wasm.wasm"
rm -rf "$OUT/pkg"
wasm-bindgen --target "$BINDGEN_TARGET" --out-dir "$OUT/pkg" "$OUT/mira_engine_figcraft_wasm.wasm"

RAW=$(stat -c%s "$OUT/mira_engine_figcraft_wasm.wasm")
GZ=$(gzip -9 -n -c "$OUT/mira_engine_figcraft_wasm.wasm" | wc -c)
echo "brut : $RAW octets | gzip : $GZ octets | budget : $BUDGET_BYTES octets"
if (( GZ > BUDGET_BYTES )); then
  echo "budget dépassé de $(( GZ - BUDGET_BYTES )) octets" >&2
  exit 1
fi
