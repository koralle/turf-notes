import { Trash2 } from "lucide-react";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { ConfirmDialog } from ".";
import { Button } from "../button";

/** 開閉は親が持つ形で使うので、テストでも状態を持つ器を通す。 */
const Harness = ({
  cancelLabel,
  confirmLabel = "削除",
  description = "削除したメモは元に戻せません。",
  error,
  icon = true,
  isPending,
  onConfirm,
  title = "このメモを削除しますか？",
  variant = "danger" as const,
}: {
  cancelLabel?: string;
  confirmLabel?: string;
  /** null のときは説明を渡さない。 */
  description?: string | null;
  error?: string | null;
  icon?: boolean;
  isPending?: boolean;
  onConfirm: () => void;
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
        {...(cancelLabel === undefined ? {} : { cancelLabel })}
        confirmLabel={confirmLabel}
        {...(description === null ? {} : { description })}
        {...(error === undefined ? {} : { error })}
        {...(icon ? { icon: <Trash2 aria-hidden="true" size={18} /> } : {})}
        isOpen={isOpen}
        {...(isPending === undefined ? {} : { isPending })}
        onConfirm={onConfirm}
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
    const onConfirm = vi.fn<() => void>();

    await render(<Harness onConfirm={onConfirm} />);
    await openDialog();

    await expect
      .element(page.getByText("削除したメモは元に戻せません。"))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: /キャンセル/u }))
      .toHaveFocus();
  });

  test("キャンセルを押すと閉じ、確定は呼ばれない", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(<Harness onConfirm={onConfirm} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test("削除を押すと親へだけ知らせる", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(<Harness onConfirm={onConfirm} />);
    await openDialog();
    await userEvent.click(page.getByRole("button", { name: /削除/u }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  test("Escape で閉じ、確定は呼ばれない", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(<Harness onConfirm={onConfirm} />);
    await openDialog();
    await userEvent.keyboard("{Escape}");

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test("失敗理由が渡されれば、ダイアログ内に残る", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(
      <Harness
        error="削除に失敗しました。もう一度お試しください。"
        onConfirm={onConfirm}
      />
    );
    await openDialog();

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();
  });

  test("失敗理由が null でも開き、エラーは出ない", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(<Harness error={null} onConfirm={onConfirm} />);
    await openDialog();

    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();
  });

  test("キャンセルの文言は差し替えられる", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(<Harness cancelLabel="やめる" onConfirm={onConfirm} />);
    await openDialog();

    await expect
      .element(page.getByRole("button", { name: /やめる/u }))
      .toBeVisible();
  });

  test("primary ではアイコンも説明も無く、保留中は読み込み中になる", async () => {
    const onConfirm = vi.fn<() => void>();

    await render(
      <Harness
        confirmLabel="保存"
        description={null}
        icon={false}
        isPending
        onConfirm={onConfirm}
        title="保存しますか？"
        variant="primary"
      />
    );
    await openDialog();

    await expect
      .element(page.getByRole("progressbar", { name: "読み込み中" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: /保存/u }))
      .toBeVisible();
  });
});
