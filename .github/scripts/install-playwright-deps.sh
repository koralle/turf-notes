#!/usr/bin/env bash
# Playwright のシステム依存を用意する。
# 素の ubuntu-24.04 で足りないのはフォント系だけなので、不足時は .deb をキャッシュして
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

# ミス時はダウンロードした .deb を debs_dir に残してから導入し、次回のキャッシュに載せる。
mkdir -p "$debs_dir/partial"
if sudo apt-get -o Dir::Cache::archives="$debs_dir" \
  install -y --no-install-recommends "${packages[@]}"; then
  exit 0
fi

# 古いパッケージリスト等で入らなければ、apt-get update を含む従来の手順に戻す。
pnpm --filter @turf-notes/web exec playwright install-deps chromium
