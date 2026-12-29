import { Pencil, Trash2 } from "lucide-react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Menu } from ".";

const renderMenu = () => {
  const onAction = vi.fn<(id: string) => void>();

  return {
    onAction,
    screen: render(
      <Menu
        items={[
          {
            icon: <Pencil aria-hidden="true" size={15} />,
            id: "edit",
            label: "編集",
          },
          {
            danger: true,
            icon: <Trash2 aria-hidden="true" size={15} />,
            id: "delete",
            label: "削除",
          },
        ]}
        label="その他の操作"
        onAction={onAction}
      />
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
      .element(page.getByRole("menuitem", { name: /編集/u }))
      .toHaveFocus();
    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .toBeVisible();
  });

  test("↓キーでも開き、Escapeで閉じるとトリガーへフォーカスが戻る", async () => {
    renderMenu();

    const trigger = page.getByRole("button", { name: "その他の操作" });

    await expect.element(trigger).toBeVisible();
    trigger.element().focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(page.getByRole("menuitem", { name: /編集/u }))
      .toHaveFocus();

    await userEvent.keyboard("{Escape}");

    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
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
    await expect
      .element(page.getByRole("menuitem", { name: /削除/u }))
      .not.toBeInTheDocument();
  });
});
