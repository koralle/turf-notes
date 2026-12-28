import { defineConfig } from "oxlint";
import landmines from "ultracite/oxlint/landmines";

export const landminesConfig = defineConfig({
  extends: [landmines],
  rules: {
    // コメントは「なぜ」を残す規約。差分を語るコメントの検出は要らない。
    "landmines/no-comments": "off",
    // 戻り値型は procedure / hook / port の契約として明示する。
    "landmines/no-explicit-return-types": "off",
  },
});
