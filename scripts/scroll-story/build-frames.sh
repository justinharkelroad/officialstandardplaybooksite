#!/usr/bin/env bash
# Rebuilds public/scroll/playbook/{d,m} (the /scroll-preview frame sequence) from the source clips.
# Run from the repo root: bash scripts/scroll-story/build-frames.sh
# Needs ffmpeg and bun. 151 frames: every 4th frame of five 121-frame clips, keyframes at 1, 31, 61, 91, 121, 151.
set -euo pipefail

CLIPS=docs/scroll-story/clips
OUT=public/scroll/playbook
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/seq" "$WORK/c3"
FIT="scale=1600:900:force_original_aspect_ratio=increase:flags=lanczos,crop=1600:900"

n=1
for i in 1 2 3 4 5; do
  if [ "$i" = 1 ]; then sel='not(mod(n\,4))'; else sel='not(mod(n\,4))*gt(n\,0)'; fi
  ffmpeg -v error -y -i "$CLIPS/clip$i.mp4" -vf "select='$sel',$FIT" -vsync 0 -start_number "$n" "$WORK/seq/%04d.png"
  n=$(( $(find "$WORK/seq" -name '*.png' | wc -l) + 1 ))
done

# Clip 3 has a smeared stretch; replace its 30 samples with a resample that dissolves across it.
ffmpeg -v error -y -i "$CLIPS/clip3.mp4" -vf "$FIT" -vsync 0 -start_number 0 "$WORK/c3/%03d.png"
bun scripts/scroll-story/resample-clip3.ts "$WORK/c3" "$WORK/seq"

rm -f "$OUT"/d/*.webp "$OUT"/m/*.webp 2>/dev/null || true
bun scripts/scroll-story/process-frames.ts "$WORK/seq" "$OUT"
