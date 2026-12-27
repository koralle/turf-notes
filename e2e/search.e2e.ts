import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

/**
 * 検索モーダルから候補を選んでメモ詳細へ遷移する一連の流れ。
 * 部品ごとの状態は Vitest Browser Mode が押さえているので、ここでは実データ・
 * 実ルーティングで検索から詳細まで通ることを確かめる。
 */
describe("検索モーダルからメモ詳細へ", { session: "me" }, () => {
  test("検索した候補を開くとメモ詳細が表示される", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = crypto.randomUUID();
    const title = `検索テストメモ-${suffix}`;
    const body = `検索テスト本文-${suffix}`;

    await app.open("/memos/new");
    await screen.getByRole("spinbutton", "年, 開催日").waitFor();

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially(body);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();

    await screen.getByRole("button", "検索", { visible: true }).tap();
    await screen.getByLabel("メモを検索").pressSequentially(title);
    await screen.getByRole("option", new RegExp(title, "u")).tap();
    await screen.getByRole("heading", title).waitFor();
    await screen.getByRole("dialog", "検索").waitFor({ state: "hidden" });

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(body)).toBeVisible();
    await expect(browser).toHaveURL(/\/memos\//u);
  });
});
