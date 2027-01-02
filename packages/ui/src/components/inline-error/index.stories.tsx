import { css } from "styled-system/css";

import { InlineError } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: InlineError,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "420px", p: "3xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/InlineError",
});

/** 保存の失敗。操作の直後に、その操作の近くへ一行で出す。 */
export const SaveFailed = meta.story({
  args: {
    children: "保存に失敗しました。読み込み直してもう一度お試しください。",
  },
});

/** 入力欄ごとのエラー。`id` を入力欄の `aria-describedby` から指す。 */
export const FieldError = meta.story({
  args: { children: "レース名が長すぎます。", id: "title-error" },
});
