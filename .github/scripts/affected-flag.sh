#!/usr/bin/env bash
# PR のテストを、変更したパッケージとその依存先だけに絞るための vp run の --filter を出す。
# 引数に対象パッケージ名を取る。パッケージの外（lockfile・catalog・root の設定）を触る PR では
# 何も絞らずそのパッケージを全件へ倒し、対象と依存に影響が無ければマッチしない filter を出して
# 何も回さない（vp run はマッチなしで成功終了する）。比較元は AFFECTED_BASE（既定 `origin/main`）。
set -euo pipefail

pkg="${1:?対象パッケージ名を引数に取ること}"

emit() { echo "--filter=$1"; }

# PR 以外（main への workflow_call）は常に全件対象にする。
[ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] || { emit "$pkg"; exit 0; }

base="${AFFECTED_BASE:-origin/main}"
# 比較元が解決できないとき（履歴が短い等）も全件へ倒す。理由は git が stderr に出す。
outside=$(git diff --name-only "$base...HEAD" -- ':!apps' ':!packages') || { emit "$pkg"; exit 0; }

# パッケージの外を含むなら全件。含まないときだけ絞る。
[ -n "$outside" ] && { emit "$pkg"; exit 0; }

changed=$(git diff --name-only "$base...HEAD")
affected=$(CHANGED="$changed" node -e '
const fs = require("node:fs");
const path = require("node:path");
const pkgs = new Map();
for (const root of ["apps", "packages"]) {
  for (const dir of fs.readdirSync(root)) {
    const dirPath = path.join(root, dir);
    const file = path.join(dirPath, "package.json");
    if (!fs.existsSync(file)) continue;
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    const deps = new Set();
    for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
      for (const name of Object.keys(json[field] ?? {})) deps.add(name);
    }
    pkgs.set(json.name, { dir: dirPath, deps });
  }
}
const target = process.argv[1];
const seen = new Set();
const stack = [target];
while (stack.length > 0) {
  const name = stack.pop();
  if (seen.has(name) || !pkgs.has(name)) continue;
  seen.add(name);
  for (const dep of pkgs.get(name).deps) stack.push(dep);
}
const dirs = [...seen].map((name) => pkgs.get(name).dir);
const changed = (process.env.CHANGED ?? "").split("\n").filter(Boolean);
const affected = changed.some((file) =>
  dirs.some((dir) => file === dir || file.startsWith(dir + "/"))
);
process.stdout.write(affected ? "1" : "0");
' "$pkg") || { emit "$pkg"; exit 0; }

if [ "$affected" = "1" ]; then
  emit "$pkg"
else
  emit "@turf-notes/__none__"
fi
