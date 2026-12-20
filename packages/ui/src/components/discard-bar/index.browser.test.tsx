import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { DiscardBar } from ".";

const renderBar = () => {
  const onContinue = vi.fn<() => void>();
  const onDiscard = vi.fn<() => void>();

  return {
    onContinue,
    onDiscard,
    screen: render(
      <DiscardBar onContinue={onContinue} onDiscard={onDiscard} />
    ),
  };
};

describe("DiscardBar", () => {
  test("何も起きていないように見えないよう、安全側の「編集を続ける」にフォーカスが移る", async () => {
    renderBar();

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "編集を続ける" }))
      .toHaveFocus();
  });

  test("破棄して移動を押すと、離脱を進める側にだけ知らせる", async () => {
    const { onContinue, onDiscard } = renderBar();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    expect(onDiscard).toHaveBeenCalledOnce();
    expect(onContinue).not.toHaveBeenCalled();
  });

  test("編集を続けるを押すと、離脱を止める側にだけ知らせる", async () => {
    const { onContinue, onDiscard } = renderBar();

    await userEvent.click(page.getByRole("button", { name: "編集を続ける" }));

    expect(onContinue).toHaveBeenCalledOnce();
    expect(onDiscard).not.toHaveBeenCalled();
  });
});
