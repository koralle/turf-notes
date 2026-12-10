import { createOxlintConfig } from "@turf-notes/forge/oxlint";

// このファイルを置いた時点で packages/ui-solid 配下はルート oxlint.config.ts の対象外になる
// （Oxlint はファイルごとに最も近い設定だけを使い、親設定とはマージしない）。
// React を使わないパッケージなので、forge の共通設定をそのまま使う。
export default createOxlintConfig({});
