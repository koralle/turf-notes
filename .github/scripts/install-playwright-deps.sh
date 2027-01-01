#!/usr/bin/env bash
# Playwright のシステム依存を用意する。
# 素の ubuntu-24.04 で足りないのはフォント系だけなので、.deb をキャッシュして
# 次回からは apt のミラー通信（priority:1 の Azure ミラーが台によって停滞する）を通さずローカルから入れる。
set -euo pipefail

# ブラウザと同じキャッシュに同梱する（Playwright の掃除対象プレフィックスとは違う名前）。
debs_dir="$HOME/.cache/ms-playwright/.font-debs"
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

# キャッシュした .deb があれば dpkg -i でローカルから入れる（apt-get とは違いネットワークを一切使わない）。
# 依存順は一括指定で解決される。失敗したら取得に戻る。
shopt -s nullglob
debs=("$debs_dir"/*.deb)
if [ "${#debs[@]}" -gt 0 ] && sudo dpkg -i "${debs[@]}"; then
  exit 0
fi

# apt-mirrors.txt の priority:1（azure.archive.ubuntu.com）を避け、公式 HTTPS ミラーだけを指定する。
# 非 root の apt-get download で .deb を取得し、runner 所有の .deb だけを debs_dir に残してキャッシュに載せる。
tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT
sources_file="$tmp_dir/sources.list"
lists_dir="$tmp_dir/lists"
mkdir -p "$lists_dir/partial" "$tmp_dir/debs/partial" "$debs_dir"
printf 'deb https://archive.ubuntu.com/ubuntu noble main universe\n' > "$sources_file"
printf 'deb https://archive.ubuntu.com/ubuntu noble-updates main universe\n' >> "$sources_file"

apt_opts=(
  -o "Dir::Etc::sourcelist=$sources_file"
  -o "Dir::Etc::sourceparts=-"
  -o "Dir::State::lists=$lists_dir"
  -o "APT::Sandboxes::User=root"
)

if sudo apt-get "${apt_opts[@]}" update &&
  (cd "$tmp_dir/debs" && timeout -k 10 60 apt-get "${apt_opts[@]}" download "${packages[@]}") &&
  cp "$tmp_dir"/debs/*.deb "$debs_dir"/ &&
  sudo apt-get install -y --no-install-recommends "${debs_dir}"/*.deb; then
  exit 0
fi

# それでも入らなければ、従来の install-deps に戻す。
pnpm --filter @turf-notes/web exec playwright install-deps chromium
