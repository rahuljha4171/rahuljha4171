#!/usr/bin/env bash
# Downloads the two OFL fonts the SVGs are drawn with.
set -euo pipefail
cd "$(dirname "$0")" && mkdir -p .fonts
base=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -f .fonts/JetBrainsMono.ttf ] || curl -sfL -o .fonts/JetBrainsMono.ttf "$base/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"
[ -f .fonts/Inter.ttf ] || curl -sfL -o .fonts/Inter.ttf "$base/inter/Inter%5Bopsz,wght%5D.ttf"
