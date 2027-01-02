import { css } from "styled-system/css";

import { ErrorBanner } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: ErrorBanner,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "420px", p: "3xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/ErrorBanner",
});

/** 操作そのものの失敗。ダイアログや画面の、操作をした場所の近くへ出す。 */
export const SaveFailed = meta.story({
  args: { children: "保存に失敗しました。もう一度お試しください。" },
});
