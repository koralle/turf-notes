import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

describe("メモを書いて保存する", { session: "me" }, () => {
  // 見出しはタイトル、本文は Markdown の段落として出る（`MemoDetail`）。
  const title = "皐月賞の反省";
  const body = "4コーナーで外に出すのが遅れた。次は内を突きたい。";

  test("保存したメモがメモのページに残る", async ({
    agent,
    app,
    browser,
    screen,
  }) => {
    await app.open("/memos/new");

    await agent.act(
      "タイトルに{title}を、本文に{body}を入力して、保存ボタンを押す",
      { params: { body, title } }
    );
    await screen.getByRole("heading", title).waitFor();
    // 保存されたことを画面の状態ではなく保存後のページで確かめる。
    await browser.reload();

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(body)).toBeVisible();
  });
});
