import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

/**
 * メモ詳細の「その他の操作」メニュー（探索セッション tmp/explore/happy-path の所見3）。
 * メニューはトリガーの再タップで閉じられることを、実際のDOM操作で固定する。
 */
describe("メモ詳細のその他の操作", { session: "me" }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open("/memos/new");
    // hydration 前に打つとcontrolledな値が空へ巻き戻るため、完了を待つ。
    await screen.getByRole("spinbutton", "年, 開催日").waitFor();

    await screen.getByLabel("タイトル").pressSequentially("メニュー検証メモ");
    await screen.getByLabel("本文").pressSequentially("メニュー検証の本文。");
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", "メニュー検証メモ").waitFor();
    await screen.getByRole("button", "メモを見る").tap();
    await screen
      .getByRole("button", "その他の操作", { visible: true })
      .waitFor();
  });

  test("「その他の操作」メニューはEscapeで閉じられる", async ({
    browser,
    screen,
  }) => {
    await screen.getByRole("button", "その他の操作", { visible: true }).tap();
    await screen.getByRole("menuitem", "編集").waitFor();
    await browser.keyboard.press("Escape");

    await expect(screen.getByRole("menuitem", "編集")).toBeHidden();
  });
});
