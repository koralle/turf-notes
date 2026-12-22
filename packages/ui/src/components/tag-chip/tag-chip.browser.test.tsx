import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { TagChip } from ".";

describe("TagChip", () => {
  test("タグの名前を出す", async () => {
    const screen = await render(
      <TagChip tag={{ kind: "horse", name: "ソダシ" }} />
    );

    await expect.element(screen.getByText(/ソダシ/u)).toBeVisible();
  });

  test("onRemove を渡さなければ外すボタンを出さない", async () => {
    const screen = await render(
      <TagChip tag={{ kind: "horse", name: "ソダシ" }} />
    );

    expect(screen.getByRole("button").elements()).toHaveLength(0);
  });

  test("種類は読み上げ用の名前でも伝える（色だけに頼らない）", async () => {
    const screen = await render(
      <TagChip tag={{ kind: "person", name: "武豊" }} />
    );

    expect(screen.container.textContent).toContain("人");
  });

  test("外すボタンを押すと onRemove を呼ぶ", async () => {
    const onRemove = vi.fn<() => void>();

    const screen = await render(
      <TagChip onRemove={onRemove} tag={{ kind: "person", name: "武豊" }} />
    );

    await userEvent.click(screen.getByRole("button", { name: "武豊 を外す" }));

    expect(onRemove).toHaveBeenCalledOnce();
  });
});
