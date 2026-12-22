import { Pencil, Trash2 } from "lucide-react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Menu, MenuItem } from ".";

const renderMenu = () => {
  const onAction = vi.fn<(id: string) => void>();

  return {
    onAction,
    screen: render(
      <Menu label="その他の操作" onAction={onAction}>
        <MenuItem id="edit" textValue="編集">
          <Pencil aria-hidden="true" size={15} />
          編集
        </MenuItem>
        <MenuItem danger id="delete" textValue="削除">
          <Trash2 aria-hidden="true" size={15} />
          削除
        </MenuItem>
      </Menu>
    ),
  };
};

describe("Menu", () => {
  test("トリガーはアイコンだけのボタンで、押すとメニューが開く", async () => {
    renderMenu();

    const trigger = page.getByRole("button", { name: "その他の操作" });

    await expect.element(trigger).toBeVisible();
    expect(trigger.element().querySelector("svg")).not.toBeNull();

    await userEvent.click(trigger);

    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .toBeVisible();
  });

  test("開いたメニューはEscapeで閉じる（項目は選ばれない）", async () => {
    const { onAction } = renderMenu();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .toBeVisible();

    await userEvent.keyboard("{Escape}");

    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .not.toBeInTheDocument();
    expect(onAction).not.toHaveBeenCalled();
  });

  test("項目を選ぶと、その id だけを親へ知らせる", async () => {
    const { onAction } = renderMenu();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));

    expect(onAction).toHaveBeenCalledExactlyOnceWith("delete");
  });
});
