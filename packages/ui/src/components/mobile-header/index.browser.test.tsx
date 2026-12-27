import { beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MobileHeader } from ".";

describe("MobileHeader", () => {
  // スマートフォン用のヘッダー。既定の viewport に頼らず、幅を明示する。
  // （runner の既定は 414x896 だが、切り替えのテストが後続へ漏れないようにする）
  beforeEach(async () => {
    await page.viewport(390, 844);
  });

  test("戻るボタンで onBack を呼ぶ", async () => {
    const onBack = vi.fn<() => void>();

    const screen = await render(
      <MobileHeader onBack={onBack} title="メモを編集" />
    );

    await userEvent.click(screen.getByRole("button", { name: "戻る" }));

    expect(onBack).toHaveBeenCalledOnce();
  });

  test("タイトルと、操作の代わりに出す一行を表示する", async () => {
    const screen = await render(
      <MobileHeader note="未保存" onBack={() => {}} title="メモを編集" />
    );

    await expect.element(screen.getByText("メモを編集")).toBeVisible();
    await expect.element(screen.getByText("未保存")).toBeVisible();
  });

  test("操作を渡すとそちらを優先し、一行は出さない", async () => {
    const screen = await render(
      <MobileHeader
        action={<button type="button">保存</button>}
        note="未保存"
        onBack={() => {}}
        title="メモを編集"
      />
    );

    await expect
      .element(screen.getByRole("button", { name: "保存" }))
      .toBeVisible();
    expect(screen.getByText("未保存").elements()).toHaveLength(0);
  });

  test("検索の入口を右側に置ける", async () => {
    const screen = await render(
      <MobileHeader
        onBack={() => {}}
        search={<button type="button">検索</button>}
        title="メモ"
      />
    );

    await expect
      .element(screen.getByRole("button", { name: "検索" }))
      .toBeVisible();
  });

  test("action も note も渡さないとき、右側には何も置かない", async () => {
    const screen = await render(
      <MobileHeader onBack={() => {}} title="メモを編集" />
    );

    await expect.element(screen.getByText("メモを編集")).toBeVisible();
    // 戻るボタン以外の操作も、状態の一行も無い。
    expect(screen.getByRole("button").elements()).toHaveLength(1);
    expect(screen.getByText("未保存").elements()).toHaveLength(0);
  });
});
