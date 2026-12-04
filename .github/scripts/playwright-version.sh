#!/usr/bin/env bash
# Playwright の版を pnpm-workspace.yaml の catalog から取り出す。E2E の
# コンテナイメージはこの値から組み立てるので、Dependabot が npm 側を上げる
# だけで済む（イメージの版を workflow に書かない）。
set -euo pipefail

cd "$(dirname "$0")/../.."

catalog=$(awk '
  /^  test:$/ { in_catalog = 1; next }
  in_catalog && /^  [^ ]/ { in_catalog = 0 }
  in_catalog && /^    playwright:/ { gsub(/"/, "", $2); print $2; exit }
' pnpm-workspace.yaml)

if [ -z "$catalog" ]; then
  echo "::error::pnpm-workspace.yaml の catalogs.test に playwright がありません" >&2
  exit 1
fi

# 固定バージョンなら catalog が確定値。範囲指定に変わったときだけ lock を見る。
# 複数の版が併存しうるので、最も新しいものを取る（古い方を選ぶとイメージと
# クライアントがずれてブラウザが見つからなくなる）。
if [[ "$catalog" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  version=$catalog
else
  version=$(grep -oE '^  playwright@[0-9]+\.[0-9]+\.[0-9]+:' pnpm-lock.yaml |
    sed -E 's/^  playwright@(.*):$/\1/' | sort -Vu | tail -1)
fi

if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "::error::Playwright の版を取り出せませんでした（catalog: ${catalog}, lock: ${version:-該当なし}）" >&2
  exit 1
fi

echo "version=$version" >>"$GITHUB_OUTPUT"
echo "Playwright ${version}"
