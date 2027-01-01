#!/usr/bin/env bash
# Playwright のシステム依存を用意する。
# 素の ubuntu-24.04 で足りないのはフォント系だけなので、.deb をキャッシュして
# 次回からは apt のミラー通信（遅い台では 2 分以上かかることがある）を通さずローカルから入れる。
set -euo pipefail

debs_dir="$HOME/.cache/turf-notes-apt-fonts"
packages=(
  fonts-freefont-ttf fonts-ipafont-gothic fonts-tlwg-loma-otf
  fonts-unifont fonts-wqy-zenhei xfonts-cyrillic
  xfonts-encodings xfonts-scalable xfonts-utils
)

missing=0
for pkg in "${packages[@]}"; do
  if ! dpkg-query -W -f='${Status}' "$pkg" 2>/dev/null | grep -q 'install ok installed'; then
    missing=1
    break
  fi
done
if [ "$missing" -eq 0 ]; then
  echo "Font dependencies are already installed."
  exit 0
fi

# キャッシュした .deb があればローカルから入れる（ネットワーク不要）。失敗したら取得に戻る。
shopt -s nullglob
debs=("$debs_dir"/*.deb)
if [ "${#debs[@]}" -gt 0 ] && sudo apt-get install -y --no-install-recommends "${debs[@]}"; then
  exit 0
fi

# apt-get install はインストール後に .deb を消すので、非 root の apt-get download で .deb を取得し、
# runner 所有の .deb だけを debs_dir に残す（apt-get の timeout 超過や失敗時は後段のフォールバックへ）。
tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT
mkdir -p "$debs_dir"
if (cd "$tmp_dir" && timeout 90 apt-get download "${packages[@]}"); then
  cp "$tmp_dir"/*.deb "$debs_dir"/
  if sudo apt-get install -y --no-install-recommends "${debs_dir}"/*.deb; then
    exit 0
  fi
fi

# 古いパッケージリスト等で入らなければ、apt-get update を含む従来の手順に戻す。
pnpm --filter @turf-notes/web exec playwright install-deps chromium
