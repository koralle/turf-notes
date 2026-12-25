import { expect, within } from "storybook/test";

import { DiscardBar } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  args: { onContinue: () => {}, onDiscard: () => {} },
  component: DiscardBar,
  parameters: { layout: "fullscreen" },
  title: "Components/MemoEditor/DiscardBar",
});

export default meta;

/**
 * 未保存のまま離れようとしたときの確認バー。`<form>` の外に置き、送信に巻き込まない。
 * 何も起きていないように見えないよう、安全側の「編集を続ける」にフォーカスが移る。
 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByText("保存していない変更があります。")
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "編集を続ける" })
    ).toHaveFocus();
  },
});
