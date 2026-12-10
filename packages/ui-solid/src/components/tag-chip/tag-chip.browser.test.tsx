import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-solid";
import { userEvent } from "vitest/browser";

import { TagChip } from ".";

describe("TagChip", () => {
  test("タグの名前を出す", async () => {
    const screen = render(() => (
      <TagChip tag={{ kind: "horse", name: "ソダシ" }} />
    ));

    await expect.element(screen.getByText("ソダシ")).toBeVisible();
  });

  test("onRemove を渡さなければ外すボタンを出さない", () => {
    const screen = render(() => (
      <TagChip tag={{ kind: "horse", name: "ソダシ" }} />
    ));

    expect(screen.getByRole("button").elements()).toHaveLength(0);
  });

  test("× を押すと onRemove を呼ぶ", async () => {
    const onRemove = vi.fn<() => void>();

    const screen = render(() => (
      <TagChip onRemove={onRemove} tag={{ kind: "person", name: "武豊" }} />
    ));

    await userEvent.click(screen.getByRole("button", { name: "武豊 を外す" }));

    expect(onRemove).toHaveBeenCalledOnce();
  });
});
