#!/usr/bin/env bash
# 导出标准 1080p 30fps MP4（兼容 glibc < 2.35：先输出帧序列，再由系统 ffmpeg 编码）
# 用法: ./scripts/render-mp4.sh <CompositionId> [out/file.mp4] [--props='{"..."}']
set -euo pipefail

ID="${1:-ParallelSeries}"
OUT="${2:-out/${ID}.mp4}"
shift $(( $# >= 2 ? 2 : $# ))

TMP="$(mktemp -d /tmp/nmc-mp4-XXXXXX)"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$(dirname "$OUT")"
npx remotion render "$ID" "$TMP" --sequence --image-format=jpeg "$@"

ffmpeg -y -loglevel error -framerate 30 \
  -pattern_type glob -i "$TMP/*.jpeg" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -preset fast -movflags +faststart \
  "$OUT"

echo "→ $OUT"
