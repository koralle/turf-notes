import { useState } from "react";
import { expect, fn, screen } from "storybook/test";

import { TagEditDialog } from ".";
import type { TagEditValue } from ".";
import preview from "../../../.storybook/preview";
import { Button } from "../button";

const meta = preview.meta({
  args: {
    action: fn<(value: TagEditValue) => void>(),
    isOpen: false,
    onOpenChange: fn<(isOpen: boolean) => void>(),
    tag: { kind: "horse", name: "ソダシ" },
  },
  component: TagEditDialog,
});

/** 開閉は親が持つので、story ではボタンで開く器を置く。 */
const Opener = (
  props: Parameters<typeof TagEditDialog>[0] & { error?: string | null }
) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onPress={() => {
          setIsOpen(true);
        }}
      >
        ダイアログを開く
      </Button>
      <TagEditDialog
        {...props}
        isOpen={isOpen}
        onOpenChange={(open) => {
          props.onOpenChange(open);
          setIsOpen(open);
        }}
      />
    </>
  );
};

/** 名前を変えて保存すると、表示形と種類を親へ知らせる。 */
export const Default = meta.story({
  args: {},
  render: (args) => <Opener {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );

    const nameField = await screen.findByLabelText("名前");

    await expect(nameField).toHaveValue("ソダシ");
    await userEvent.clear(nameField);
    await userEvent.type(nameField, "白毛のソダシ");
    await userEvent.click(await screen.findByRole("button", { name: "保存" }));

    await expect(args.action).toHaveBeenCalledWith({
      kind: "horse",
      name: "白毛のソダシ",
    });
  },
});

/** サーバーが名前を弾いた理由は、名前欄のエラーとして欄の真下に出る。 */
export const WithNameError = meta.story({
  args: {
    nameError: "同じ名前のタグがすでにあります。別の名前に変えてください。",
  },
  render: (args) => <Opener {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );

    await expect(
      await screen.findByText(
        "同じ名前のタグがすでにあります。別の名前に変えてください。"
      )
    ).toBeInTheDocument();
    await expect(await screen.findByLabelText("名前")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  },
});

/** 保存に失敗したときは理由を出したまま開き直せる状態を保つ。 */
export const WithError = meta.story({
  args: {
    error: "保存に失敗しました。もう一度お試しください。",
  },
  render: (args) => <Opener {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );

    await expect(
      await screen.findByText("保存に失敗しました。もう一度お試しください。")
    ).toBeInTheDocument();
  },
});

export default meta;
