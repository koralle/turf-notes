import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

import { waitForHydration } from "./hydration";

describe("メモを書いて保存する", { session: "me" }, () => {
  // 見出しはタイトル、本文は Markdown の段落として出る（`MemoDetail`）。
  const title = "皐月賞の反省";
  const body = "4コーナーで外に出すのが遅れた。次は内を突きたい。";

  test("保存したメモがメモのページに残る", async ({ app, browser, screen }) => {
    await app.open("/memos/new");
    // hydration 前に打つとcontrolledな値が空へ巻き戻るため、完了を待つ。
    await screen.getByRole("spinbutton", "年, 開催日").waitFor();

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially(body);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();
    // 保存されたことを画面の状態ではなく保存後のページで確かめる。
    await browser.reload();
    await screen.getByRole("heading", title).waitFor();
    await waitForHydration(browser, "main");
    await screen.getByRole("button", "メモを見る").tap();
    await screen
      .getByRole("button", "その他の操作", { visible: true })
      .waitFor();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(body)).toBeVisible();
  });
});
