import { definePreview } from "@storybook/tanstack-react";

/**
 * パッケージ単体の story 用。アプリの Storybook が読み込むときの decorator と
 * parameters はアプリ側の `.storybook/preview.tsx` が持つ。ここは `preview.meta()` の
 * 型と、単体で開いたときの既定だけを決める。
 */
export default definePreview({
  parameters: { layout: "fullscreen" },
});
