import { definePackageLint } from "./profile.ts";

export const domainLint = definePackageLint("packages/domain", {
  overrides: [
    {
      // パース結果を型レベルで readonly にする変換。readonly は型にしか現れないため、
      // 実行時の値は入力と同一で、valibot の検証では示せない。
      files: ["src/readonly.ts"],
      rules: { "typescript/no-unsafe-type-assertion": "off" },
    },
  ],
});
