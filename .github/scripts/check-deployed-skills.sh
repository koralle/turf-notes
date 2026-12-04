#!/usr/bin/env bash
# `.agents/skills` は apm が apm.lock.yaml から配置する生成物。手で直すとロックと
# ずれるので CI で検出する。
#
# apm の `audit --ci` は drift 判定のため毎回 lock の全依存をクローンし直す
# （apm_modules が無いと 40 秒・約 2GB）。ここで見たいのは配置物が lockfile と
# 同じかだけなので、lockfile が持つハッシュと突き合わせる。
#
# shortcut: apm.lock.yaml を YAML として読まず、生成される字下げに頼って拾う。
# apm を上げて lockfile の形が変わったらここも直す。
set -euo pipefail

cd "$(dirname "$0")/../.."

sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | cut -d' ' -f1
  else
    shasum -a 256 "$1" | cut -d' ' -f1
  fi
}

status=0

error() {
  echo "::error::$*"
  status=1
}

error_file() {
  echo "::error file=$1::$2"
  status=1
}

# deployed_file_hashes の各項目は 4 スペース字下げで `path: sha256:<hex>`。
declare -A expected=()
while read -r path hash; do
  expected["$path"]="$hash"
done < <(sed -nE 's/^ {4}([^ ]+): sha256:([0-9a-f]{64})$/\1 \2/p' apm.lock.yaml)

if [ "${#expected[@]}" -eq 0 ]; then
  error "apm.lock.yaml から deployed_file_hashes を読めませんでした（lockfile の形が変わった？）"
  exit 1
fi

# 配置物が lockfile と同じ内容か。
for path in "${!expected[@]}"; do
  if [ ! -f "$path" ]; then
    error_file "$path" "無い（lockfile には記録がある）"
    continue
  fi
  if [ "$(sha256 "$path")" != "${expected[$path]}" ]; then
    error_file "$path" "lockfile と内容が違う"
  fi
done

# lockfile に無いファイルが置かれていないか（e2e のスキルは `pnpm exec e2e init` が置く別管理の生成物）。
while IFS= read -r -d '' path; do
  if [ -z "${expected[$path]:-}" ]; then
    error_file "$path" "lockfile に無い（apm install していない？）"
  fi
done < <(find .agents/skills -path .agents/skills/e2e -prune -o -type f -print0)

# apm.yml で固定した ref が lockfile に反映されているか。`apm install` を忘れたまま
# ref を上げると、配置物は古いままハッシュも合ってしまう。
while read -r ref; do
  if ! grep -qF "$ref" apm.lock.yaml; then
    error "apm.yml の ref $ref: lockfile に無い（apm install していない？）"
  fi
done < <(grep -oE '[0-9a-f]{40}' apm.yml)

# 依存（owner/repo。サブディレクトリ指定ならその手前まで）が lockfile にあるか。
while read -r source; do
  repo="$(printf '%s' "${source%%#*}" | cut -d/ -f1,2 | tr '[:upper:]' '[:lower:]')"
  if ! grep -qiF "repo_url: $repo" apm.lock.yaml; then
    error "apm.yml の依存 $repo: lockfile に無い（apm install していない？）"
  fi
done < <(sed -nE 's/^ *- *git: *//p' apm.yml)

if [ "$status" -ne 0 ]; then
  exit 1
fi

echo "OK: ${#expected[@]} files match apm.lock.yaml"
