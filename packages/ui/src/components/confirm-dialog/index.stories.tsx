import { Trash2 } from "lucide-react";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { ConfirmDialog } from ".";
import preview from "../../../.storybook/preview";
import { Button } from "../button";

const meta = preview.meta({
  args: {
    confirmLabel: "削除",
    description: "削除したメモは元に戻せません。",
    icon: <Trash2 aria-hidden="true" size={18} />,
    action: fn<() => void>(),
    isOpen: false,
    onOpenChange: fn<(isOpen: boolean) => void>(),
    title: "このメモを削除しますか？",
    variant: "danger",
  },
  component: ConfirmDialog,
});

/** 開閉は親が持つので、story ではボタンで開く器を置く。 */
const Opener = (props: Parameters<typeof ConfirmDialog>[0]) => {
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
      <ConfirmDialog {...props} isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

/** 削除の確認。初期フォーカスはキャンセル、確定は親へ知らせるだけ。 */
export const Default = meta.story({
  args: {},
  render: (args) => <Opener {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );

    // ダイアログはポータルに出るので、画面全体から探す。
    await expect(
      await screen.findByRole("heading", {
        name: "このメモを削除しますか？",
      })
    ).toBeInTheDocument();

    const cancel = await screen.findByRole("button", { name: /キャンセル/u });

    await expect(cancel).toHaveFocus();

    await userEvent.click(cancel);

    // 閉じるアニメーションの間も要素は残るので、消えるまで待つ。
    await waitFor(() => {
      if (
        screen.queryByRole("heading", {
          name: "このメモを削除しますか？",
        }) !== null
      ) {
        throw new Error("ダイアログが閉じていません");
      }
    });
    await expect(args.action).not.toHaveBeenCalled();

    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );
    await userEvent.click(await screen.findByRole("button", { name: /削除/u }));

    await expect(args.action).toHaveBeenCalledOnce();
  },
});

/** 確定に失敗したときは理由を出したまま開き直せる状態を保つ。 */
export const WithError = meta.story({
  args: {
    error: "削除に失敗しました。もう一度お試しください。",
  },
  render: (args) => <Opener {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "ダイアログを開く" })
    );

    await expect(
      await screen.findByText("削除に失敗しました。もう一度お試しください。")
    ).toBeInTheDocument();
    await expect(
      await screen.findByRole("heading", {
        name: "このメモを削除しますか？",
      })
    ).toBeInTheDocument();
  },
});

export default meta;
