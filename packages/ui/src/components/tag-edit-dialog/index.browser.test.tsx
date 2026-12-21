import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Button } from "../button";
import type { TagEditValue } from "./index";
import { TagEditDialog } from "./index";

/** 開閉は親が持つ形で使うので、テストでも状態を持つ器を通す。 */
const Harness = ({
  error,
  nameError,
  onSubmit,
}: {
  error?: string | null;
  nameError?: string | null;
  onSubmit: (value: TagEditValue) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onPress={() => {
          setIsOpen(true);
        }}
      >
        編集ダイアログを開く
      </Button>
      <TagEditDialog
        {...(error === undefined ? {} : { error })}
        isOpen={isOpen}
        {...(nameError === undefined ? {} : { nameError })}
        onOpenChange={setIsOpen}
        onSubmit={onSubmit}
        tag={{ kind: "horse", name: "ソダシ" }}
      />
    </>
  );
};

const openDialog = async () => {
  await userEvent.click(
    page.getByRole("button", { name: "編集ダイアログを開く" })
  );
};

describe("TagEditDialog", () => {
  test("開くと名前欄に現在の名前が入り、変更が無ければ保存できない", async () => {
    await render(<Harness onSubmit={vi.fn<(value: TagEditValue) => void>()} />);
    await openDialog();

    const nameField = page.getByLabelText("名前");

    await expect.element(nameField).toHaveValue("ソダシ");
    await expect.element(nameField).toHaveFocus();
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeDisabled();
  });

  test("名前を変えて保存すると表示形で知らせる", async () => {
    const onSubmit = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness onSubmit={onSubmit} />);
    await openDialog();

    const nameField = page.getByLabelText("名前");

    await nameField.fill("  白毛のソダシ  ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    expect(onSubmit).toHaveBeenCalledWith({
      kind: "horse",
      name: "白毛のソダシ",
    });
  });

  test("名前を空にしてもフォーカスを外すまで理由は出ず、外すと出る", async () => {
    await render(<Harness onSubmit={vi.fn<(value: TagEditValue) => void>()} />);
    await openDialog();

    await page.getByLabelText("名前").fill("");

    // 入力中（全消し直後）は叫ばない。
    await expect
      .element(page.getByText("タグ名を入力してください"))
      .not.toBeInTheDocument();

    await userEvent.click(page.getByRole("heading", { name: "タグを編集" }));

    await expect
      .element(page.getByText("タグ名を入力してください"))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeDisabled();
  });

  test("サーバーの名前エラーは名前欄に出て、名前を変えると消える", async () => {
    await render(
      <Harness
        nameError="同じ名前のタグがすでにあります。別の名前に変えてください。"
        onSubmit={vi.fn<(value: TagEditValue) => void>()}
      />
    );
    await openDialog();

    await expect
      .element(
        page.getByText(
          "同じ名前のタグがすでにあります。別の名前に変えてください。"
        )
      )
      .toBeVisible();
    await expect
      .element(page.getByLabelText("名前"))
      .toHaveAttribute("aria-invalid", "true");

    await page.getByLabelText("名前").fill("白毛のソダシ");

    await expect
      .element(
        page.getByText(
          "同じ名前のタグがすでにあります。別の名前に変えてください。"
        )
      )
      .not.toBeInTheDocument();
  });

  test("サーバーの名前エラーは、届かなくなると消える", async () => {
    const onSubmit = vi.fn<(value: TagEditValue) => void>();

    const screen = await render(
      <Harness nameError="重複しています" onSubmit={onSubmit} />
    );

    await openDialog();

    await expect.element(page.getByText("重複しています")).toBeVisible();

    await screen.rerender(<Harness nameError={null} onSubmit={onSubmit} />);

    await expect
      .element(page.getByText("重複しています"))
      .not.toBeInTheDocument();
  });

  test("isPending を渡さなくても開いて閉じられる", async () => {
    await render(
      <TagEditDialog
        isOpen
        onOpenChange={() => {}}
        onSubmit={() => {}}
        tag={{ kind: "horse", name: "ソダシ" }}
      />
    );

    await expect.element(page.getByLabelText("名前")).toHaveValue("ソダシ");
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeVisible();
  });

  test("送信中は Escape でも閉じない", async () => {
    await render(
      <TagEditDialog
        isOpen
        isPending
        onOpenChange={() => {}}
        onSubmit={() => {}}
        tag={{ kind: "horse", name: "ソダシ" }}
      />
    );

    await userEvent.keyboard("{Escape}");

    await expect.element(page.getByLabelText("名前")).toBeVisible();
  });

  test("種類を変えただけでも保存できる", async () => {
    const onSubmit = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness onSubmit={onSubmit} />);
    await openDialog();

    await userEvent.click(page.getByRole("button", { name: "馬 種類" }));
    await userEvent.click(page.getByRole("option", { name: "主題" }));
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    expect(onSubmit).toHaveBeenCalledWith({ kind: "theme", name: "ソダシ" });
  });

  test("保存に失敗したときの理由をダイアログ内に出せる", async () => {
    await render(
      <Harness
        error="同じ名前のタグがすでにあります。別の名前にしてください。"
        onSubmit={vi.fn<(value: TagEditValue) => void>()}
      />
    );
    await openDialog();

    await expect
      .element(
        page.getByText(
          "同じ名前のタグがすでにあります。別の名前にしてください。"
        )
      )
      .toBeVisible();
  });

  test("閉じるボタンで保存せずに閉じられる", async () => {
    const onSubmit = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness onSubmit={onSubmit} />);
    await openDialog();

    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));

    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("キャンセルして開き直すと、途中の入力は持ち越さない", async () => {
    await render(<Harness onSubmit={vi.fn<(value: TagEditValue) => void>()} />);
    await openDialog();

    await page.getByLabelText("名前").fill("途中の入力");
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await openDialog();

    await expect.element(page.getByLabelText("名前")).toHaveValue("ソダシ");
  });
});
