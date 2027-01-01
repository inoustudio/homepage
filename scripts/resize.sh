#!/usr/bin/env bash
# 큰 사진을 홈페이지용(긴 변 2400px, 용량 1MB 안팎)으로 자동으로 줄입니다.
set -euo pipefail
MAX=2400
LIMIT=900000   # 이보다 큰 사진은 다시 압축 (약 900KB)
if command -v magick >/dev/null 2>&1; then CONV="magick"; IDENT="magick identify"
elif command -v convert >/dev/null 2>&1; then CONV="convert"; IDENT="identify"
else sudo apt-get update -qq && sudo apt-get install -y -qq imagemagick >/dev/null; CONV="convert"; IDENT="identify"; fi
count=0
while IFS= read -r -d '' f; do
  info=$($IDENT -ping -format '%w %h %c\n' "${f}[0]" 2>/dev/null | head -1) || continue
  case "$info" in *inou-resized*) continue;; esac
  w=${info%% *}; rest=${info#* }; h=${rest%% *}
  size=$(stat -c %s "$f")
  if [ "$w" -gt "$MAX" ] || [ "$h" -gt "$MAX" ] || [ "$size" -gt "$LIMIT" ]; then
    ext="${f##*.}"; tmp="${f%.*}.tmp.${ext}"
    $CONV "${f}[0]" -auto-orient -resize "${MAX}x${MAX}>" -strip -sampling-factor 4:2:0 -interlace Plane -quality 82 -set comment inou-resized "$tmp"
    mv "$tmp" "$f"; count=$((count+1))
    echo "줄임: $f (${w}x${h}, $((size/1024))KB -> $(( $(stat -c %s "$f")/1024 ))KB)"
  fi
done < <(find images -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' \) -print0)
echo "줄인 사진: ${count}장"
