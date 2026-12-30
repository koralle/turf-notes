import { pandaUiConfig } from "./panda.ts";
import { definePackageLint } from "./profile.ts";
import { reactConfig, reactOverrides } from "./react.ts";
import { storybookOverrides } from "./storybook.ts";

export const uiLint = definePackageLint("packages/ui", {
  plugins: reactConfig.plugins,
  jsPlugins: pandaUiConfig.jsPlugins,
  rules: {
    ...reactConfig.rules,
    ...pandaUiConfig.rules,
    // React Aria の <Label> は htmlFor を field の context から受け取るため、
    // 静的に辿れる関連付けが無い。ラベルの結線は React Aria 側が持つ。
    "jsx-a11y/label-has-associated-control": "off",
  },
  overrides: [
    ...reactOverrides,
    ...storybookOverrides,
    {
      // プロパティベーステストは生成値によって分岐するため、分岐ごとの expect が前提。
      // 通常の test の条件付き expect は vitest/no-conditional-expect が見る。
      files: ["src/**/*.property.test.ts"],
      rules: { "landmines/no-conditional-expect": "off" },
    },
  ],
});
