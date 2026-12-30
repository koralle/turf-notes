import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/tanstack-react";
import { a11yParameters } from "@turf-notes/forge/storybook";

/**
 * パッケージ単体の story 用。アプリの Storybook が読み込むときの decorator と
 * parameters はアプリ側の `.storybook/preview.tsx` が持つ。a11y チェックは
 * story テストでも走るので、この preview にも addon と設定を入れる。
 */
export default definePreview({
  addons: [addonA11y()],
  parameters: a11yParameters,
});
