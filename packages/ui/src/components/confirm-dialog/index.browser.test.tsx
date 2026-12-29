import { Trash2 } from "lucide-react";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { ConfirmDialog } from ".";
import { Button } from "../button";

/** 開閉は親が持つ形で使うので、テストでも状態を持つ器を通す。 */
const Harness = ({
  action,
  cancelLabel,
  confirmLabel = "削除",
  description = "削除したメモは元に戻せません。",
  error,
  icon = true,
  title = "このメモを削除しますか？",
  variant = "danger" as const,
}: {
  action?: () => void | Promise<void>;
  cancelLabel?: string;
  confirmLabel?: string;
  description?: string | null;
  error?: string | null;
  icon?: boolean;
  title?: string;
  variant?: "danger" | "primary";
}) => {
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
      <ConfirmDialog
        {...(action === undefined ? {} : { action })}
        {...(cancelLabel === undefined ? {} : { cancelLabel })}
        confirmLabel={confirmLabel}
        {...(description === null ? {} : { description })}
        {...(error === undefined ? {} : { error })}
        icon={icon ? <Trash2 aria-hidden="true" size={18} /> : undefined}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={title}
        variant={variant}
      />
    </>
  );
};

const openDialog = async () => {
  await userEvent.click(page.getByRole("button", { name: "ダイアログを開く" }));
};

describe("ConfirmDialog", () => {
  test("開くと安全側のキャンセルにフォーカスが移り、説明が出る", async () => {
    const action = vi.fn<() => void>();

    await render(<Harness action={action} />);
    await openDialog();

    await expect
      .element(page.getByText("削除したメモは元に戻せません。"))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: /キャンセル/u }))
      .toHaveFocus();
  });

  test("キャンセルを押すと閉じ、確定は呼ばれない", async () => {
    const action = vi.fn<() => void>();

    await render(<Harness action={action} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  test("キャンセルで閉じたあとも、もう一度開くとキャンセルにフォーカスが移る", async () => {
    await render(<Harness action={vi.fn<() => void>()} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();

    await openDialog();

    await expect
      .element(page.getByRole("button", { name: /キャンセル/u }))
      .toHaveFocus();
  });

  test("削除を押すと親へだけ知らせる", async () => {
    const action = vi.fn<() => void>();

    await render(<Harness action={action} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /削除/u }));

    expect(action).toHaveBeenCalledOnce();
  });

  test("Escape で閉じ、確定は呼ばれない", async () => {
    const action = vi.fn<() => void>();

    await render(<Harness action={action} />);
    await openDialog();
    await userEvent.keyboard("{Escape}");

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  test("失敗理由が渡されれば、ダイアログ内に残る", async () => {
    await render(
      <Harness error="削除に失敗しました。もう一度お試しください。" />
    );
    await openDialog();

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();
  });

  test("失敗理由が null でも開き、エラーは出ない", async () => {
    await render(<Harness error={null} />);
    await openDialog();

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();
  });

  test("キャンセルの文言は差し替えられる", async () => {
    await render(<Harness cancelLabel="やめる" />);
    await openDialog();

    await expect
      .element(page.getByRole("button", { name: /やめる/u }))
      .toBeVisible();
  });

  test("primary ではアイコンも説明も無く、押してからも保留中は読み込み中になる", async () => {
    const deferred = Promise.withResolvers<boolean>();

    const action = async () => {
      await deferred.promise;
    };

    await render(
      <Harness
        action={action}
        confirmLabel="保存"
        description={null}
        icon={false}
        title="保存しますか？"
        variant="primary"
      />
    );
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /保存/u }));

    await expect
      .element(page.getByRole("progressbar", { name: "読み込み中" }))
      .toBeVisible();

    deferred.resolve(true);
  });

  test("送信中は Escape でもキャンセルでも閉じない", async () => {
    const deferred = Promise.withResolvers<boolean>();

    const action = async () => {
      await deferred.promise;
    };

    await render(<Harness action={action} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /削除/u }));

    await userEvent.keyboard("{Escape}");

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();

    deferred.resolve(true);
  });

  test("action が失敗しても開いたまま保留が解け、再押下できる", async () => {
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
    await userEvent.click(page.getByRole("button", { name: /削除/u }));

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: /削除/u }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: /削除/u }));

    expect(calls).toBe(2);
  });
});
