import type { Screen } from "@e2e-dev/core";
import { test } from "@e2e-dev/web";
import { expect } from "e2e";

import { replaceBody } from "./body";
import { waitForHydration } from "./hydration";

/**
 * 欄の値を新しい値に置き換える。fill は DOM の値だけを差し替え controlled な draft に
 * 載らないため、1打鍵で同期させて最後の1字を戻す。
 */
const replaceFieldValue = async (
  screen: Screen,
  label: string,
  value: string
) => {
  const field = screen.getByLabel(label);

  await field.fill(value);
  await field.pressSequentially("x");
  await field.press("Backspace");
};

/**
 * 編集画面を開いた状態を用意する（DB は実行ごとに作り直すので、タイトルは固定でよい）。
 */
const editorTest = test.extend<{ editor: { body: string; title: string } }>({
  editor: async ({ app, screen }, use) => {
    const title = "皐月賞の反省";
    const body = "4コーナーで外に出すのが遅れた。";

    await app.open("/memos/new");
    // hydration 前に打つとcontrolledな値が空へ巻き戻るため、完了を待つ。
    await screen.getByRole("spinbutton", "年, 開催日").waitFor();
    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially(body);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();
    await screen.getByRole("button", "編集").tap();
    await screen.getByDisplayValue(title).waitFor();

    await use({ body, title });
  },
});

editorTest.describe("メモを編集する", { session: "me" }, () => {
  editorTest(
    "編集したタイトルと本文が詳細ページに残る",
    async ({ browser, editor, screen }) => {
      const editedTitle = `${editor.title}（追記）`;
      const editedBody = `${editor.body}次は内を突きたい。`;

      await replaceFieldValue(screen, "タイトル", editedTitle);
      await replaceBody(screen, browser, editedBody);
      await screen.getByRole("button", "保存", { visible: true }).tap();
      await screen.getByRole("heading", editedTitle).waitFor();
      await browser.reload();
      await screen.getByRole("heading", editedTitle).waitFor();
      await waitForHydration(browser, "main");
      await screen.getByRole("button", "メモを見る").tap();
      await screen
        .getByRole("button", "その他の操作", { visible: true })
        .waitFor();
      await screen.getByRole("heading", editedTitle).waitFor();

      await expect(screen.getByRole("heading", editedTitle)).toBeVisible();
      await expect(screen.getByText(editedBody)).toBeVisible();
    }
  );

  editorTest(
    "未保存の変更があるまま離れようとすると確認する",
    async ({ browser, editor, screen }) => {
      await replaceBody(screen, browser, `${editor.body}次は内を突きたい。`);
      await screen.getByRole("button", "戻る", { visible: true }).tap();
      await screen.getByText("保存していない変更があります。").waitFor();

      await expect(
        screen.getByText("保存していない変更があります。")
      ).toBeVisible();
      await expect(screen.getByRole("button", "破棄して移動")).toBeVisible();
      await expect(screen.getByRole("button", "編集を続ける")).toBeVisible();
    }
  );

  editorTest(
    "「編集を続ける」を選ぶと変更を残したまま編集画面に留まる",
    async ({ browser, editor, screen }) => {
      const editedBody = `${editor.body}次は内を突きたい。`;

      await replaceBody(screen, browser, editedBody);
      await screen.getByRole("button", "戻る", { visible: true }).tap();
      await screen.getByText("保存していない変更があります。").waitFor();
      await screen.getByRole("button", "編集を続ける").tap();

      await expect(screen.getByLabel("本文")).toHaveText(editedBody);
      await expect(
        screen.getByText("保存していない変更があります。")
      ).toBeHidden();
    }
  );

  editorTest(
    "「破棄して移動」を選ぶと変更を捨てて詳細に戻る",
    async ({ editor, screen }) => {
      const discardedTitle = `${editor.title}（没案）`;

      await replaceFieldValue(screen, "タイトル", discardedTitle);
      await screen.getByRole("button", "戻る", { visible: true }).tap();
      await screen.getByText("保存していない変更があります。").waitFor();
      await screen.getByRole("button", "破棄して移動").tap();
      await screen.getByRole("heading", editor.title).waitFor();

      await expect(screen.getByRole("heading", editor.title)).toBeVisible();
      await expect(screen.getByText(discardedTitle)).toBeHidden();
    }
  );
});
