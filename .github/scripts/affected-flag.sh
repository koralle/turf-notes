#!/usr/bin/env bash
# PR のテストを、変更したパッケージとその依存先だけに絞るための turbo の引数を出す。
# パッケージの外（lockfile・catalog・root の設定）を触る PR では turbo の
# `--affected` が 0 件になるので、そのときは何も出さずに全件へ倒す。
# 比較元は turbo と同じく TURBO_SCM_BASE（既定 `origin/main`）。
set -euo pipefail

[ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] || exit 0

base="${TURBO_SCM_BASE:-origin/main}"
# 比較元が解決できないとき（履歴が短い等）も全件へ倒す。理由は git が stderr に出す。
outside=$(git diff --name-only "$base...HEAD" -- ':!apps' ':!packages') || exit 0

# パッケージの外を含むなら全件。含まないときだけ絞る。
[ -n "$outside" ] || echo --affected
