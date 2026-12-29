import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Button } from "../button";
import type { TagEditValue } from "./index";
import { TagEditDialog } from "./index";

/** 開閉は親が持つ形で使うので、テストでも状態を持つ器を通す。 */
const Harness = ({
  action,
  error,
  nameError,
}: {
  action: (value: TagEditValue) => void | Promise<void>;
  error?: string | null;
  nameError?: string | null;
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
        action={action}
        {...(error === undefined ? {} : { error })}
        isOpen={isOpen}
        {...(nameError === undefined ? {} : { nameError })}
        onOpenChange={setIsOpen}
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
    await render(<Harness action={vi.fn<(value: TagEditValue) => void>()} />);
    await openDialog();

    const nameField = page.getByLabelText("名前");

    await expect.element(nameField).toHaveValue("ソダシ");
    await expect.element(nameField).toHaveFocus();
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeDisabled();
  });

  test("名前を変えて保存すると表示形で知らせる", async () => {
    const action = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness action={action} />);
    await openDialog();

    const nameField = page.getByLabelText("名前");

    await nameField.fill("  白毛のソダシ  ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    expect(action).toHaveBeenCalledWith({
      kind: "horse",
      name: "白毛のソダシ",
    });
  });

  test("名前を空にしてもフォーカスを外すまで理由は出ず、外すと出る", async () => {
    await render(<Harness action={vi.fn<(value: TagEditValue) => void>()} />);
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
  });

  test("名前が空でも保存は押せて、押すと理由を出して名前欄へフォーカスする", async () => {
    const action = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness action={action} />);
    await openDialog();

    const nameField = page.getByLabelText("名前");
    await nameField.fill("");

    // 欄から外さず押しても、無効で行き止まりにならない。
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByText("タグ名を入力してください"))
      .toBeVisible();
    await expect.element(nameField).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  test("サーバーの名前エラーは名前欄に出て、名前を変えると消える", async () => {
    await render(
      <Harness
        action={vi.fn<(value: TagEditValue) => void>()}
        nameError="同じ名前のタグがすでにあります。別の名前に変えてください。"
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
    const action = vi.fn<(value: TagEditValue) => void>();

    const screen = await render(
      <Harness action={action} nameError="重複しています" />
    );

    await openDialog();

    await expect.element(page.getByText("重複しています")).toBeVisible();

    await screen.rerender(<Harness action={action} nameError={null} />);

    await expect
      .element(page.getByText("重複しています"))
      .not.toBeInTheDocument();
  });

  test("閉じている間に届いたサーバーの名前エラーは、次に開いたとき名前欄に出る", async () => {
    const action = vi.fn<(value: TagEditValue) => void>();
    const screen = await render(<Harness action={action} nameError={null} />);

    await openDialog();
    await userEvent.click(page.getByRole("button", { name: "キャンセル" }));
    await expect
      .element(page.getByRole("dialog", { name: "タグを編集" }))
      .not.toBeInTheDocument();

    await screen.rerender(
      <Harness action={action} nameError="重複しています" />
    );
    await openDialog();

    await expect.element(page.getByText("重複しています")).toBeVisible();
  });

  test("action を渡さなくても開いて閉じられる", async () => {
    await render(
      <TagEditDialog
        isOpen
        onOpenChange={() => {}}
        tag={{ kind: "horse", name: "ソダシ" }}
      />
    );

    await expect.element(page.getByLabelText("名前")).toHaveValue("ソダシ");
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeVisible();
  });

  test("送信中は Escape でも閉じず、入力欄も無効になる", async () => {
    const deferred = Promise.withResolvers<boolean>();

    const action = async () => {
      await deferred.promise;
    };

    await render(<Harness action={action} />);
    await openDialog();
    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByRole("progressbar", { name: "読み込み中" }))
      .toBeVisible();
    await expect.element(page.getByLabelText("名前")).toBeDisabled();

    await userEvent.keyboard("{Escape}");

    await expect.element(page.getByLabelText("名前")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));

    await expect.element(page.getByLabelText("名前")).toBeVisible();

    deferred.resolve(true);
  });

  test("action が失敗しても開いたまま再送信できる", async () => {
    let calls = 0;

    const action = async (): Promise<void> => {
      calls += 1;
      await Promise.resolve();

      if (calls === 1) {
        throw new Error("失敗");
      }
    };

    await render(<Harness action={action} />);
    await openDialog();
    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByLabelText("名前")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    expect(calls).toBe(2);
  });

  test("種類を変えただけでも保存できる", async () => {
    const action = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness action={action} />);
    await openDialog();

    await userEvent.click(page.getByRole("button", { name: "馬 種類" }));
    await userEvent.click(page.getByRole("option", { name: "主題" }));
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    expect(action).toHaveBeenCalledWith({ kind: "theme", name: "ソダシ" });
  });

  test("保存に失敗したときの理由をダイアログ内に出せる", async () => {
    await render(
      <Harness
        action={vi.fn<(value: TagEditValue) => void>()}
        error="同じ名前のタグがすでにあります。別の名前にしてください。"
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
    const action = vi.fn<(value: TagEditValue) => void>();

    await render(<Harness action={action} />);
    await openDialog();

    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));

    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .not.toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  test("キャンセルして開き直すと、途中の入力は持ち越さない", async () => {
    await render(<Harness action={vi.fn<(value: TagEditValue) => void>()} />);
    await openDialog();

    await page.getByLabelText("名前").fill("途中の入力");
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await openDialog();

    await expect.element(page.getByLabelText("名前")).toHaveValue("ソダシ");
  });
});
