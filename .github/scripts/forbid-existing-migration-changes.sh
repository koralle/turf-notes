#!/usr/bin/env bash
# 適用済みのマイグレーションを書き換えると、既存の DB と食い違う。
# PR の差分のうち「base にすでに存在したマイグレーションのフォルダ」への変更を失敗させる。
set -euo pipefail

base="${BASE_REF:-origin/main}"

# `rev-parse --verify` は存在しない 40 桁の SHA でも成功する（オブジェクトを確かめない）。
# `^{commit}` を付けて解決させる。付けないとガードが効かず、後の diff が
# `Invalid symmetric difference expression` で落ちる。
if ! git rev-parse --verify --quiet "$base^{commit}" >/dev/null 2>&1; then
  echo "base ref が見つからないためスキップします: $base"
  exit 0
fi

# 比較できたかをログから確かめられるようにする。解決に失敗して origin/main（＝HEAD）に
# 落ちた場合と出力が同じだと、ゲートが効いているか分からない。
echo "base: $base ($(git rev-parse --short "$base^{commit}"))"

# プロセス置換で流すと git の失敗が終了コードに乗らず、差分なしとして通ってしまう。
# 履歴を書き換えた main では merge base が取れずにここで失敗する。
if ! changed=$(git diff --name-only "$base...HEAD" -- packages/db/drizzle); then
  echo "::error::比較元と差分を取れません: $base"
  exit 1
fi

status=0

while IFS= read -r file; do
  [ -z "$file" ] && continue

  case "$file" in
    packages/db/drizzle/*) ;;
    *) continue ;;
  esac

  dir="$(dirname "$file")"
  if git cat-file -e "$base:$dir" 2>/dev/null; then
    echo "::error file=$file::既存のマイグレーションは変更できません。新しいマイグレーションを追加してください。"
    status=1
  fi
done <<< "$changed"

exit "$status"
