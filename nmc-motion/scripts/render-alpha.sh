#!/usr/bin/env bash
# 导出带真 Alpha 透明通道的视频（适用于 C2_overlay / C5_device 模板）
# 默认输出 ProRes 4444 (.mov, yuva444p10le)，传入 .webm 后缀则输出 VP9 Alpha (.webm, yuva420p)
# 用法: ./scripts/render-alpha.sh <CompositionId> [out/alpha/file.mov|file.webm] [--props='{"..."}']
set -euo pipefail

ID="${1:-OverlayKeywordCard}"
OUT="${2:-out/alpha/${ID}-alpha.mov}"
shift $(( $# >= 2 ? 2 : $# ))

TMP="$(mktemp -d /tmp/nmc-alpha-XXXXXX)"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$(dirname "$OUT")"
npx remotion render "$ID" "$TMP" --sequence --image-format=png "$@"

if [[ "$OUT" == *.webm ]]; then
  ffmpeg -y -loglevel error -framerate 30 \
    -pattern_type glob -i "$TMP/*.png" \
    -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24 \
    "$OUT"
else
  ffmpeg -y -loglevel error -framerate 30 \
    -pattern_type glob -i "$TMP/*.png" \
    -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le \
    "$OUT"
fi

echo "→ $OUT"
