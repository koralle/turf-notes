import { Pencil, Trash2 } from "lucide-react";
import { expect, fn, screen } from "storybook/test";

import { Menu } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  args: {
    label: "その他の操作",
    onAction: fn<(id: string) => void>(),
  },
  component: Menu,
});

/** 「…」から開くメニュー。削除は赤字の項目として入れる。 */
export const Default = meta.story({
  args: {
    items: [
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
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "その他の操作" }));

    // メニューはポータルに出るので、画面全体から探す。
    const deleteItem = await screen.findByRole("menuitem", {
      name: /削除/u,
    });

    await expect(deleteItem).toBeInTheDocument();

    await userEvent.click(deleteItem);

    await expect(args.onAction).toHaveBeenCalledWith("delete");
  },
});

export default meta;
