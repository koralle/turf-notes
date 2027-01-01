import type { Screen } from "@e2e-dev/core";
import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

import { replaceBody } from "../support/body";
import { waitForHydration } from "../support/hydration";
import {
  addReference,
  addTags,
  clearRace,
  createMemo,
  expectOnSavedPage,
  openEditMemo,
  removeReference,
  removeTag,
  saveMemo,
  setFieldValue,
  setRace,
  waitForEditor,
} from "../support/memo-editor";

const unique = () => crypto.randomUUID().slice(0, 8);

const saveButton = (screen: Screen) =>
  screen.getByRole("button", "保存", { visible: true });

const openDetailFromSaved = async (screen: Screen) => {
  await screen.getByRole("button", "メモを見る").tap();
};

const openEditFromDetail = async (screen: Screen) => {
  await screen.getByRole("button", "その他の操作", { visible: true }).tap();
  await screen.getByRole("menuitem", "編集").tap();
};

describe("メモ編集", { session: "me" }, () => {
  test("既存メモのタイトル・本文・レース・タグ・参照が編集画面に入る", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const targetTitle = `参照先-${suffix}`;
    const title = `編集の初期値-${suffix}`;
    const body = "4コーナーで外に出すのが遅れた。";
    const tagName = `ソダシ-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body,
        race: {
          date: ["2026", "11", "28"],
          name: "東京優駿",
          number: "11R",
          venue: "東京",
        },
        reference: { heading: targetTitle },
        tags: [{ kind: "馬", name: tagName }],
        title,
      }
    );

    await openEditMemo(app, screen, memoId);

    await expect(screen.getByLabel("タイトル")).toHaveValue(title);
    await expect(screen.getByLabel("本文")).toHaveText(body);
    // 年・月・日の順のセグメント。
    await expect(screen.getByRole("spinbutton").nth(0)).toHaveText("2026");
    await expect(screen.getByRole("spinbutton").nth(1)).toHaveText("11");
    await expect(screen.getByRole("spinbutton").nth(2)).toHaveText("28");
    await expect(
      screen.getByRole("button", /競馬場/u, { visible: true })
    ).toContainText("東京");
    await expect(
      screen.getByRole("button", /レース番号/u, { visible: true })
    ).toContainText("11R");
    await expect(screen.getByLabel("レース名")).toHaveValue("東京優駿");
    await expect(screen.getByLabel(`${tagName} を外す`)).toBeVisible();
    await expect(screen.getByLabel(`${targetTitle} を外す`)).toBeVisible();
    await expect(screen.getByText(targetTitle)).toBeVisible();
  });

  test("編集したタイトルと本文が詳細に残り、リロードしても消えない", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const title = `編集前-${suffix}`;
    const editedTitle = `編集後-${suffix}`;
    const editedBody = "次は内を突きたい。";

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "編集前の本文。", title }
    );

    await openEditMemo(app, screen, memoId);
    await setFieldValue(screen, "タイトル", editedTitle);
    await replaceBody(screen, browser, editedBody);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", editedTitle).waitFor();
    await browser.reload();
    await waitForHydration(browser, "main");

    await expect(screen.getByRole("heading", editedTitle)).toBeVisible();
    await expect(screen.getByText(editedBody)).toBeVisible();
    await expect(browser).toHaveURL(`/memos/${memoId}`);
  });

  test("属性を変えずに保存しても、レース・タグ・参照は残る", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const targetTitle = `保持する参照先-${suffix}`;
    const editedTitle = `属性保持の edited-${suffix}`;
    const tagName = `保持タグ-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "属性を残す本文。",
        race: {
          date: ["2026", "11", "28"],
          name: "東京優駿",
          number: "11R",
          venue: "東京",
        },
        reference: { heading: targetTitle },
        tags: [{ kind: "主題", name: tagName }],
        title: `属性保持-${suffix}`,
      }
    );

    await openEditMemo(app, screen, memoId);
    await setFieldValue(screen, "タイトル", editedTitle);
    await saveMemo(screen);
    await openEditMemo(app, screen, memoId);

    await expect(screen.getByLabel("タイトル")).toHaveValue(editedTitle);
    await expect(screen.getByRole("spinbutton").nth(0)).toHaveText("2026");
    await expect(screen.getByRole("spinbutton").nth(1)).toHaveText("11");
    await expect(screen.getByRole("spinbutton").nth(2)).toHaveText("28");
    await expect(screen.getByLabel("レース名")).toHaveValue("東京優駿");
    await expect(screen.getByLabel(`${tagName} を外す`)).toBeVisible();
    await expect(screen.getByLabel(`${targetTitle} を外す`)).toBeVisible();
  });

  test("レース情報を編集して保存できる", async ({ app, browser, screen }) => {
    const title = `レース編集-${unique()}`;

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "レース編集の本文。",
        race: {
          date: ["2026", "11", "28"],
          name: "東京優駿",
          number: "11R",
          venue: "東京",
        },
        title,
      }
    );

    await openEditMemo(app, screen, memoId);
    await setRace(screen, browser, {
      date: ["2026", "12", "27"],
      name: "ホープフルステークス",
      number: "12R",
      venue: "中山",
    });
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();

    await expect(
      screen.getByRole("link", { name: /中山12R ホープフルステークス/u })
    ).toBeVisible();
    await expect(screen.getByText(/東京11R/u)).toHaveCount(0);
  });

  test("レース情報をすべて外して保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const title = `レースを外す編集-${unique()}`;

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "レースを外す編集の本文。",
        race: {
          date: ["2026", "11", "28"],
          name: "東京優駿",
          number: "11R",
          venue: "東京",
        },
        title,
      }
    );

    await openEditMemo(app, screen, memoId);
    await clearRace(screen, browser);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByText(/東京11R/u)).toHaveCount(0);
    await expect(screen.getByText(/東京優駿/u)).toHaveCount(0);
  });

  test("レース情報が不完全なままでは保存できず、競馬場へフォーカスが戻る", async ({
    app,
    browser,
    screen,
  }) => {
    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "不完全レースの本文。",
        race: {
          date: ["2026", "11", "28"],
          number: "11R",
          venue: "東京",
        },
        title: `不完全レース編集-${unique()}`,
      }
    );

    await openEditMemo(app, screen, memoId);
    await screen.getByRole("button", /競馬場/u, { visible: true }).tap();
    await screen.getByRole("option", "選択しない").tap();
    await saveButton(screen).tap();

    await expect(
      screen.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
    await expect(
      screen.getByRole("button", /競馬場/u, { visible: true })
    ).toBeFocused();
  });

  test("2つのタグのうち2つ目を外して保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const first = `残す編集タグ-${suffix}`;
    const second = `外す編集タグ-${suffix}`;

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "タグ編集の本文。",
        tags: [
          { kind: "主題", name: first },
          { kind: "主題", name: second },
        ],
        title: `タグ編集-${suffix}`,
      }
    );

    await openEditMemo(app, screen, memoId);
    await removeTag(screen, second);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("main").getByText(first, { exact: false }).waitFor();

    await expect(
      screen.getByRole("main").getByText(first, { exact: false })
    ).toBeVisible();
    await expect(screen.getByText(second)).toHaveCount(0);
  });

  test("編集画面でタグを追加して保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const existing = `元からあるタグ-${suffix}`;
    const added = `後から足すタグ-${suffix}`;

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "タグ追加編集の本文。",
        tags: [{ kind: "主題", name: existing }],
        title: `タグ追加編集-${suffix}`,
      }
    );

    await openEditMemo(app, screen, memoId);
    await addTags(screen, [{ kind: "馬", name: added }]);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("main").getByText(added, { exact: false }).waitFor();

    await expect(
      screen.getByRole("main").getByText(existing, { exact: false })
    ).toBeVisible();
    await expect(
      screen.getByRole("main").getByText(added, { exact: false })
    ).toBeVisible();
  });

  test("編集画面で参照を追加して保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const targetTitle = `追加する参照先-${suffix}`;
    const title = `参照追加編集-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "参照追加編集の本文。", title }
    );

    await openEditMemo(app, screen, memoId);
    await addReference(screen, targetTitle, targetTitle);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("link", { name: targetTitle })).toBeVisible();
    await expect(screen.getByText("参照しているメモ")).toBeVisible();
  });

  test("編集画面で参照を外して保存できる", async ({ app, browser, screen }) => {
    const suffix = unique();
    const targetTitle = `外す参照先-${suffix}`;
    const title = `参照削除編集-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );

    const memoId = await createMemo(
      { app, browser, screen },
      {
        body: "参照削除編集の本文。",
        reference: { heading: targetTitle },
        title,
      }
    );

    await openEditMemo(app, screen, memoId);
    await removeReference(screen, targetTitle);
    await saveMemo(screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByText("参照しているメモ")).toHaveCount(0);
  });

  test("自分自身は参照候補に出ない", async ({ app, browser, screen }) => {
    const title = `自己参照の候補-${unique()}`;

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "自分自身の本文。", title }
    );

    await openEditMemo(app, screen, memoId);
    await setFieldValue(screen, "参照するメモを検索", title);

    await expect(screen.getByText("一致するメモはありません")).toBeVisible();
    await expect(screen.getByRole("button", { name: title })).toHaveCount(0);
  });

  test("本文を空にすると保存できず、本文にフォーカスが戻る", async ({
    app,
    browser,
    screen,
  }) => {
    const memoId = await createMemo(
      { app, browser, screen },
      { body: "空にされる本文。", title: `空本文編集-${unique()}` }
    );

    await openEditMemo(app, screen, memoId);
    await replaceBody(screen, browser, "");
    await saveButton(screen).tap();

    await expect(screen.getByText("本文を入力してください")).toBeVisible();
    await expect(screen.getByLabel("本文")).toBeFocused();
  });

  test("タイトル201文字は保存できず、元のメモが残る", async ({
    app,
    browser,
    screen,
  }) => {
    const title = `元のタイトル-${unique()}`;
    const tooLong = "あ".repeat(201);

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "タイトル超過編集の本文。", title }
    );

    await openEditMemo(app, screen, memoId);
    await setFieldValue(screen, "タイトル", tooLong);
    await saveButton(screen).tap();
    await screen.getByText("タイトルは200文字までです").waitFor();
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await screen.getByRole("button", "破棄して移動").tap();
    await screen.getByRole("form", "メモを編集").waitFor({ state: "hidden" });
    await app.open(`/memos/${memoId}`);

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(title)).toHaveCount(1);
    await expect(screen.getByText(tooLong)).toHaveCount(0);
  });

  test("Mod+Sで編集内容を保存できる", async ({ app, browser, screen }) => {
    const title = `ショートカット編集-${unique()}`;
    const editedBody = "ショートカットで保存した本文。";

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "ショートカット前の本文。", title }
    );

    await openEditMemo(app, screen, memoId);
    await replaceBody(screen, browser, editedBody);
    await browser.keyboard.press("ControlOrMeta+s");

    await expectOnSavedPage(browser, screen);
    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByText(editedBody)).toBeVisible();
  });

  test("編集の保存完了画面には新規メモボタンが出ない", async ({
    app,
    browser,
    screen,
  }) => {
    const memoId = await createMemo(
      { app, browser, screen },
      { body: "更新保存の本文。", title: `更新保存-${unique()}` }
    );

    await openEditMemo(app, screen, memoId);
    await replaceBody(screen, browser, "更新保存の本文を書き換えた。");
    await saveMemo(screen);

    await expectOnSavedPage(browser, screen);
    await expect(screen.getByRole("button", "メモを見る")).toBeVisible();
    await expect(screen.getByRole("button", "編集")).toBeVisible();
    await expect(screen.getByRole("button", "新規メモ")).toHaveCount(0);
  });

  test("未保存の変更があるまま戻ろうとすると確認バーが出る", async ({
    app,
    browser,
    screen,
  }) => {
    const memoId = await createMemo(
      { app, browser, screen },
      { body: "未保存編集の本文。", title: `未保存編集-${unique()}` }
    );

    await openEditMemo(app, screen, memoId);
    await replaceBody(screen, browser, "未保存編集の本文を書き換えた。");
    await screen.getByRole("button", "戻る", { visible: true }).tap();

    await expect(
      screen.getByText("保存していない変更があります。")
    ).toBeVisible();
    await expect(screen.getByRole("button", "編集を続ける")).toBeVisible();
    await expect(screen.getByRole("button", "破棄して移動")).toBeVisible();
    await expect(browser).toHaveURL(`/memos/${memoId}/edit`);
  });

  test("編集を続けるを選ぶと変更を残したまま編集画面に留まる", async ({
    app,
    browser,
    screen,
  }) => {
    const editedBody = "編集を続ける、編集画面の本文。";

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "編集前の本文。", title: `編集を続ける編集-${unique()}` }
    );

    await openEditMemo(app, screen, memoId);
    await replaceBody(screen, browser, editedBody);
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await screen.getByRole("button", "編集を続ける").tap();

    await expect(
      screen.getByText("保存していない変更があります。")
    ).toBeHidden();
    await expect(screen.getByLabel("本文")).toHaveText(editedBody);
  });

  test("破棄して移動を選ぶと変更を捨てて詳細に戻る", async ({
    app,
    browser,
    screen,
  }) => {
    const title = `破棄する編集-${unique()}`;
    const discarded = `${title}-没案`;

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "破棄する編集の本文。", title }
    );

    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();
    await openEditFromDetail(screen);
    await waitForEditor(screen, "メモを編集");
    await setFieldValue(screen, "タイトル", discarded);
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await screen.getByRole("button", "破棄して移動").tap();

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(discarded)).toHaveCount(0);
    await expect(browser).toHaveURL(`/memos/${memoId}`);
  });

  test("詳細から編集画面を開き、変更せず戻ると確認なしで詳細へ戻る", async ({
    app,
    browser,
    screen,
  }) => {
    const title = `変更なし編集-${unique()}`;

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "変更なし編集の本文。", title }
    );

    await openDetailFromSaved(screen);
    await screen.getByRole("heading", title).waitFor();
    await openEditFromDetail(screen);
    await waitForEditor(screen, "メモを編集");
    await screen.getByRole("button", "戻る", { visible: true }).tap();

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(
      screen.getByText("保存していない変更があります。")
    ).toHaveCount(0);
    await expect(browser).toHaveURL(`/memos/${memoId}`);
  });

  test("存在しないメモの編集画面はメモが見つかりませんを出す", async ({
    app,
    screen,
  }) => {
    await app.open("/memos/01a175cd-b700-7000-8000-0000000000ff/edit");

    await expect(screen.getByText(/メモが見つかりません。/u)).toBeVisible();
    await expect(
      screen.getByRole("link", { name: "ホームへ戻る" })
    ).toBeVisible();
  });

  test("uuid でない id の編集画面もメモが見つかりませんを出す", async ({
    app,
    screen,
  }) => {
    await app.open("/memos/not-a-uuid/edit");

    await expect(screen.getByText(/メモが見つかりません。/u)).toBeVisible();
  });

  test("見つからない編集画面からホームへ戻れる", async ({ app, screen }) => {
    await app.open("/memos/not-a-uuid/edit");
    await screen.getByText(/メモが見つかりません。/u).waitFor();
    await screen.getByRole("link", { name: "ホームへ戻る" }).tap();

    await expect(screen.getByRole("heading", "メモ")).toBeVisible();
    await expect(screen.getByRole("form", "新規メモ")).toHaveCount(0);
  });

  test("スマートフォン幅でも編集して保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const title = `モバイル編集-${unique()}`;
    const edited = `モバイル編集後-${unique()}`;

    const memoId = await createMemo(
      { app, browser, screen },
      { body: "モバイル編集の本文。", title }
    );

    await browser.setViewport({ height: 844, width: 390 });
    await openEditMemo(app, screen, memoId);
    await setFieldValue(screen, "タイトル", edited);
    await saveMemo(screen);

    await expect(screen.getByRole("heading", edited)).toBeVisible();
    await expect
      .poll(
        async () =>
          await browser.evaluate<boolean>(
            "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
          )
      )
      .toBe(true);
  });

  test("幅320pxでも編集画面が横に溢れない", async ({
    app,
    browser,
    screen,
  }) => {
    const memoId = await createMemo(
      { app, browser, screen },
      { body: "320px編集の本文。", title: `320px編集-${unique()}` }
    );

    await browser.setViewport({ height: 568, width: 320 });
    await openEditMemo(app, screen, memoId);

    await expect
      .poll(
        async () =>
          await browser.evaluate<boolean>(
            "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
          )
      )
      .toBe(true);
    await expect(screen.getByRole("form", "メモを編集")).toBeVisible();
  });
});
