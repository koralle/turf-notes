import { test } from "@e2e-dev/web";
import { expect } from "e2e";

/**
 * 編集画面を開いた状態を用意する。下ごしらえなので、入力と保存だけはエージェントに任せ、
 * 保存後の画面遷移は待ってから画面の操作で進める（DB は実行ごとに作り直すので、タイトルは固定でよい）。
 */
const editorTest = test.extend<{ editor: { body: string; title: string } }>({
  editor: async ({ agent, app, screen }, use) => {
    const title = "皐月賞の反省";
    const body = "4コーナーで外に出すのが遅れた。";

    await app.open("/memos/new");
    await agent.act("新規メモにタイトルと本文を入れて保存する", {
      params: { body, title },
    });
    await screen.getByRole("heading", title).waitFor();

    await screen.getByRole("link", "編集").tap();
    await screen.getByDisplayValue(title).waitFor();

    await use({ body, title });
  },
});

editorTest.describe("メモを編集する", { session: "me" }, () => {
  editorTest(
    "編集したタイトルと本文が詳細ページに残る",
    async ({ agent, browser, editor, screen }) => {
      const editedTitle = `${editor.title}（追記）`;
      const editedBody = `${editor.body}次は内を突きたい。`;

      await agent.act("タイトルを{title}に、本文を{body}に書き換えて保存する", {
        params: { body: editedBody, title: editedTitle },
      });
      await screen.getByRole("heading", editedTitle).waitFor();
      await browser.reload();

      await expect(screen.getByRole("heading", editedTitle)).toBeVisible();
      await expect(screen.getByText(editedBody)).toBeVisible();
    }
  );

  editorTest(
    "未保存の変更があるまま離れようとすると確認する",
    async ({ agent, editor, screen }) => {
      await agent.act("本文を{body}に書き換えてから「← 戻る」を押す", {
        params: { body: `${editor.body}次は内を突きたい。` },
      });

      await expect(
        screen.getByText("保存していない変更があります。")
      ).toBeVisible();
      await expect(screen.getByRole("button", "破棄して移動")).toBeVisible();
      await expect(screen.getByRole("button", "編集を続ける")).toBeVisible();
    }
  );

  editorTest(
    "「編集を続ける」を選ぶと変更を残したまま編集画面に留まる",
    async ({ agent, editor, screen }) => {
      const editedBody = `${editor.body}次は内を突きたい。`;

      await agent.act(
        "本文を{body}に書き換えてから「← 戻る」を押し、「編集を続ける」を選ぶ",
        { params: { body: editedBody } }
      );

      await expect(screen.getByLabel("本文")).toHaveValue(editedBody);
      await expect(
        screen.getByText("保存していない変更があります。")
      ).toBeHidden();
    }
  );

  editorTest(
    "「破棄して移動」を選ぶと変更を捨ててホームに移る",
    async ({ agent, editor, screen }) => {
      const discardedTitle = `${editor.title}（没案）`;

      await agent.act(
        "タイトルを{title}に書き換えてから「← 戻る」を押し、「破棄して移動」を選ぶ",
        { params: { title: discardedTitle } }
      );

      await expect(screen.getByRole("heading", "メモ")).toBeVisible();
      await expect(screen.getByText(discardedTitle)).toBeHidden();
    }
  );
});
