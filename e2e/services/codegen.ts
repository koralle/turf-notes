import { defineService } from "e2e";

import { runPnpm } from "./pnpm";

/**
 * アプリ起動前に Panda CSS の生成物（`apps/web/styled-system`）を用意する。
 * web の `dev` スクリプトが先に `panda codegen` を走らせるのと同じ理由で、
 * e2e も起動前にここで走らせる。
 */
export const codegen = defineService({
  async *start() {
    runPnpm([
      "exec",
      "vp",
      "run",
      "--fail-if-no-match",
      "--filter=@turf-notes/web",
      "panda-codegen",
    ]);

    yield {};
  },
});
