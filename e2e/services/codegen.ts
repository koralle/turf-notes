import { defineService } from "e2e";

import { runPnpm } from "./pnpm";

/**
 * アプリ起動前に Panda CSS の生成物（`apps/web/styled-system`）を用意する。
 * turbo の `dev` タスクが `panda:codegen` に依存しているのと同じ理由で、e2e も
 * turbo を通らないのでここで走らせる。
 */
export const codegen = defineService({
  async *start() {
    runPnpm(["--filter", "@turf-notes/web", "panda:codegen"]);

    yield {};
  },
});
