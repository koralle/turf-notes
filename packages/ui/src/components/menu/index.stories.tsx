import { Pencil, Trash2 } from "lucide-react";
import { expect, fn, screen } from "storybook/test";

import { Menu, MenuItem } from ".";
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
    children: (
      <>
        <MenuItem id="edit" textValue="編集">
          <Pencil aria-hidden="true" size={15} />
          編集
        </MenuItem>
        <MenuItem danger id="delete" textValue="削除">
          <Trash2 aria-hidden="true" size={15} />
          削除
        </MenuItem>
      </>
    ),
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "その他の操作" })
    );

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
