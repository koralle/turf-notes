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
  openNewMemo,
  removeReference,
  removeTag,
  saveMemo,
  setFieldValue,
  setRace,
  waitForEditor,
  waitForHome,
} from "../support/memo-editor";

const unique = () => crypto.randomUUID().slice(0, 8);

const discardAndGoHome = async (screen: Screen) => {
  await screen.getByRole("button", "戻る", { visible: true }).tap();
  await screen.getByText("保存していない変更があります。").waitFor();
  await screen.getByRole("button", "破棄して移動").tap();
  await waitForHome(screen);
};

const saveButton = (screen: Screen) =>
  screen.getByRole("button", "保存", { visible: true });

describe("新規メモ作成", { session: "me" }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await openNewMemo(app, screen);
  });

  test("保存したメモがメモのページに残り、リロードしても消えない", async ({
    browser,
    screen,
  }) => {
    const title = `皐月賞の反省-${unique()}`;
    const body = "4コーナーで外に出すのが遅れた。次は内を突きたい。";

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially(body);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", title).waitFor();
    await browser.reload();
    await waitForHydration(browser, "main");

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByText(body)).toBeVisible();
    await expect(browser).toHaveURL(/\/memos\/[^/]+$/u);
  });

  test("保存完了画面に保存内容とメモを見る・編集・新規メモの導線が出る", async ({
    browser,
    screen,
  }) => {
    const title = `保存完了画面-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("保存完了の本文。");
    await saveMemo(screen);

    await expectOnSavedPage(browser, screen);
    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(screen.getByRole("button", "メモを見る")).toBeVisible();
    await expect(screen.getByRole("button", "編集")).toBeVisible();
    await expect(screen.getByRole("button", "新規メモ")).toBeVisible();
  });

  test("保存完了画面の新規メモから続けて新しいメモを書ける", async ({
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("最初のメモの本文。");
    await saveMemo(screen);
    await screen.getByRole("button", "新規メモ").tap();
    await waitForEditor(screen, "新規メモ");

    await expect(screen.getByLabel("タイトル")).toHaveValue("");
    await expect(screen.getByRole("form", "新規メモ")).toBeVisible();
  });

  test("保存完了画面の編集から編集画面へ進む", async ({ screen }) => {
    const title = `保存から編集-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("編集へ進む本文。");
    await saveMemo(screen);
    await screen.getByRole("button", "編集").tap();
    await waitForEditor(screen, "メモを編集");

    await expect(screen.getByLabel("タイトル")).toHaveValue(title);
    await expect(screen.getByLabel("本文")).toHaveText("編集へ進む本文。");
  });

  test("タイトルが空のときは本文の1行目が見出しになる", async ({ screen }) => {
    const firstLine = `空白タイトルの見出し-${unique()}`;

    await screen
      .getByLabel("本文")
      .pressSequentially(`${firstLine}\n2行目も書く。`);
    await saveMemo(screen);

    await expect(screen.getByRole("heading", firstLine)).toBeVisible();
  });

  test("タイトルの前後の空白は保存時に取り除かれる", async ({ screen }) => {
    const core = `空白を除くタイトル-${unique()}`;

    await setFieldValue(screen, "タイトル", `  ${core}  `);
    await screen.getByLabel("本文").pressSequentially("タイトルの空白検証。");
    await saveMemo(screen);

    await expect(screen.getByRole("heading", core)).toBeVisible();
  });

  test("空白のみのタイトルは空として扱われ、見出しは本文の1行目になる", async ({
    screen,
  }) => {
    const firstLine = `空白タイトルの見出し-${unique()}`;

    await setFieldValue(screen, "タイトル", "   ");
    await screen
      .getByLabel("本文")
      .pressSequentially(`${firstLine}\n2行目も書く。`);
    await saveMemo(screen);

    await expect(screen.getByRole("heading", firstLine)).toBeVisible();
  });

  test("本文が空のままでは保存できず、本文にフォーカスが戻る", async ({
    screen,
  }) => {
    const title = `空本文-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await saveButton(screen).tap();

    await expect(screen.getByText("本文を入力してください")).toBeVisible();
    await expect(screen.getByLabel("本文")).toBeFocused();
  });

  test("本文が空のままでは保存されず、破棄して戻ってもメモは作られない", async ({
    browser,
    screen,
  }) => {
    const title = `空本文で未保存-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await saveButton(screen).tap();
    await screen.getByText("本文を入力してください").waitFor();
    await discardAndGoHome(screen);

    await expect(browser).toHaveURL("/");
    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("空白のみの本文では保存できない", async ({ browser, screen }) => {
    const title = `空白本文-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("   ");
    await saveButton(screen).tap();

    await expect(screen.getByText("本文を入力してください")).toBeVisible();
    await expect(browser).toHaveURL("/memos/new");
  });

  test("タイトル200文字ちょうどは保存できる", async ({ screen }) => {
    const title = "あ".repeat(200);

    await setFieldValue(screen, "タイトル", title);
    await screen
      .getByLabel("本文")
      .pressSequentially("上限ちょうどのタイトル本文。");
    await saveMemo(screen);

    await expect(screen.getByRole("heading", title)).toBeVisible();
  });

  test("タイトル201文字は保存できず、メモも作られない", async ({ screen }) => {
    const title = `い${"い".repeat(200)}-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen
      .getByLabel("本文")
      .pressSequentially("上限を超えたタイトル本文。");
    await saveButton(screen).tap();
    await screen.getByText("タイトルは200文字までです").waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
    await expect(screen.getByText(/タイトルは200文字までです/u)).toHaveCount(0);
  });

  test("本文65,536文字ちょうどは保存でき、リロードしても残る", async ({
    browser,
    screen,
  }) => {
    const title = `本文上限ちょうど-${unique()}`;
    const body = "う".repeat(65_536);

    await setFieldValue(screen, "タイトル", title);
    await replaceBody(screen, browser, body);
    await saveMemo(screen);
    await browser.reload();
    await screen.getByRole("heading", title).waitFor();
    await waitForHydration(browser, "main");
    await screen.getByRole("button", "メモを見る").tap();
    await screen
      .getByRole("button", "その他の操作", { visible: true })
      .waitFor();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("heading", title)).toBeVisible();
    await expect(
      screen.getByText("う".repeat(100), { exact: false })
    ).toBeVisible();
  });

  test("本文65,537文字は保存できず、メモも作られない", async ({
    browser,
    screen,
  }) => {
    const title = `本文上限超過-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await replaceBody(screen, browser, "え".repeat(65_537));
    await saveButton(screen).tap();
    await screen.getByText("本文は65,536文字までです").waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
    await expect(screen.getByText(/本文は65,536文字までです/u)).toHaveCount(0);
  });

  test("保存ボタンの二重送信でもメモは1件だけ作られる", async ({
    app,
    screen,
  }) => {
    const title = `二重送信-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("二重送信の本文。");
    await saveButton(screen).dblclick();
    await screen.getByRole("heading", "保存しました").waitFor();
    await app.open("/");
    await waitForHome(screen);

    await expect(screen.getByText(title)).toHaveCount(1);
  });

  test("タイトル欄でEnterを押しても保存しない", async ({ browser, screen }) => {
    await setFieldValue(screen, "タイトル", `Enterで保存しない-${unique()}`);
    await screen.getByLabel("本文").pressSequentially("Enter検証の本文。");
    await screen.getByLabel("タイトル").press("Enter");

    await expect(browser).toHaveURL("/memos/new");
    await expect(screen.getByRole("form", "新規メモ")).toBeVisible();
  });

  test("Mod+Sで保存できる", async ({ browser, screen }) => {
    await setFieldValue(screen, "タイトル", `ショートカット保存-${unique()}`);
    await screen.getByLabel("本文").pressSequentially("ショートカットの本文。");
    await browser.keyboard.press("ControlOrMeta+s");

    await expectOnSavedPage(browser, screen);
    await expect(
      screen.getByRole("heading", `ショートカット保存-`, {
        exact: false,
      })
    ).toBeVisible();
  });

  test("レース情報を入れて保存すると詳細にレースバッジが出る", async ({
    browser,
    screen,
  }) => {
    const title = `レース付き-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("レース付きの本文。");
    await setRace(screen, browser, {
      date: ["2026", "11", "28"],
      name: "東京優駿",
      number: "11R",
      venue: "東京",
    });
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", title).waitFor();

    await expect(
      screen.getByRole("link", { name: /東京11R 東京優駿/u })
    ).toBeVisible();
    await expect(
      screen.getByRole("link", { name: /2026年11月28日/u })
    ).toBeVisible();
  });

  test("レース名が空でも3つ組だけで保存できる", async ({ browser, screen }) => {
    const title = `レース名なし-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("レース名なしの本文。");
    await setRace(screen, browser, {
      date: ["2026", "12", "27"],
      number: "10R",
      venue: "中山",
    });
    await saveMemo(screen);

    await expect(screen.getByText(/中山10R$/u)).toBeVisible();
    await expect(screen.getByText(/東京優駿/u)).toHaveCount(0);
  });

  test("レース名64文字ちょうどは保存できる", async ({ browser, screen }) => {
    const title = `レース名上限-${unique()}`;
    const raceName = "い".repeat(64);

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("レース名上限の本文。");
    await setRace(screen, browser, {
      date: ["2026", "11", "28"],
      name: raceName,
      number: "11R",
      venue: "東京",
    });
    await saveMemo(screen);

    await expect(screen.getByRole("heading", title)).toBeVisible();
  });

  test("レース名65文字は保存できず、レース名の欄にフォーカスが戻る", async ({
    browser,
    screen,
  }) => {
    const raceName = "あ".repeat(65);

    await screen.getByLabel("本文").pressSequentially("レース名超過の本文。");
    await setRace(screen, browser, {
      date: ["2026", "11", "28"],
      name: raceName,
      number: "11R",
      venue: "東京",
    });
    await saveButton(screen).tap();

    await expect(screen.getByText("レース名は64文字までです")).toBeVisible();
    await expect(screen.getByLabel("レース名")).toBeFocused();
  });

  test("開催日だけでは保存できず、競馬場の欄にフォーカスが戻る", async ({
    browser,
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("開催日だけの本文。");
    await setRace(screen, browser, { date: ["2026", "11", "28"] });
    await saveButton(screen).tap();

    await expect(
      screen.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
    await expect(
      screen.getByRole("button", /競馬場/u, { visible: true })
    ).toBeFocused();
  });

  test("競馬場とレース番号だけでは保存できず、開催日にフォーカスが戻る", async ({
    browser,
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("競馬場だけの本文。");
    await setRace(screen, browser, { number: "11R", venue: "東京" });
    await saveButton(screen).tap();

    await expect(
      screen.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
    // 年・月・日の順で最初のセグメントが開催日。
    await expect(screen.getByRole("spinbutton").nth(0)).toBeFocused();
  });

  test("レース名だけでは保存できない", async ({ screen }) => {
    await screen.getByLabel("本文").pressSequentially("レース名だけの本文。");
    await setFieldValue(screen, "レース名", "東京優駿");
    await saveButton(screen).tap();

    await expect(
      screen.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
  });

  test("レース情報をすべて選択しないに戻すと、レースなしで保存できる", async ({
    browser,
    screen,
  }) => {
    const title = `レース情報を外す-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("レースを外す本文。");
    await setRace(screen, browser, {
      date: ["2026", "11", "28"],
      name: "東京優駿",
      number: "11R",
      venue: "東京",
    });
    await clearRace(screen, browser);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByText(/東京11R/u)).toHaveCount(0);
    await expect(screen.getByText(/東京優駿/u)).toHaveCount(0);
  });

  test("レース番号の選択肢はEscapeで閉じられる", async ({
    browser,
    screen,
  }) => {
    await screen.getByRole("button", /レース番号/u, { visible: true }).tap();
    await screen.getByRole("listbox").waitFor();
    await browser.keyboard.press("Escape");

    await expect(screen.getByRole("listbox")).toBeHidden();
  });

  test("種類を選んで新規タグを付け、保存後も詳細に残る", async ({ screen }) => {
    const suffix = unique();
    const horseName = `馬タグ-${suffix}`;
    const personName = `人タグ-${suffix}`;
    const themeName = `主題タグ-${suffix}`;

    await screen.getByLabel("本文").pressSequentially("タグ付きの本文。");
    await addTags(screen, [
      { kind: "馬", name: horseName },
      { kind: "人", name: personName },
      { kind: "主題", name: themeName },
    ]);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen
      .getByRole("main")
      .getByText(horseName, { exact: false })
      .waitFor();

    await expect(
      screen.getByRole("main").getByText(horseName, { exact: false })
    ).toBeVisible();
    await expect(
      screen.getByRole("main").getByText(personName, { exact: false })
    ).toBeVisible();
    await expect(
      screen.getByRole("main").getByText(themeName, { exact: false })
    ).toBeVisible();
  });

  test("既存タグを検索して付けて保存できる", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const tagName = `既存タグ-${suffix}`;

    await createMemo(
      { app, browser, screen },
      {
        body: "既存タグの元になるメモ。",
        tags: [{ kind: "馬", name: tagName }],
        title: `既存タグ元-${suffix}`,
      }
    );
    await openNewMemo(app, screen);
    await screen.getByLabel("本文").pressSequentially("既存タグを付ける本文。");
    await addTags(screen, [{ name: tagName }]);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen
      .getByRole("main")
      .getByText(tagName, { exact: false })
      .waitFor();

    await expect(
      screen.getByRole("main").getByText(tagName, { exact: false })
    ).toBeVisible();
  });

  test("タグ追加モーダルを完了せずに閉じると下書きは捨てられる", async ({
    screen,
  }) => {
    const tagName = `破棄タグ-${unique()}`;

    await screen.getByRole("button", "タグを追加").tap();
    await screen.getByLabel("タグを検索・追加").pressSequentially(tagName);
    await screen.getByLabel("タグを検索・追加").press("Enter");
    await screen.getByLabel(`${tagName}を外す`).waitFor();
    await screen.getByRole("button", "閉じる").tap();

    await expect(screen.getByText(tagName)).toHaveCount(0);
    await expect(screen.getByLabel(`${tagName} を外す`)).toHaveCount(0);
  });

  test("タグ名が32文字を超えると作成できず、入力欄にエラーが出る", async ({
    screen,
  }) => {
    const tagName = "あ".repeat(33);

    await screen.getByRole("button", "タグを追加").tap();
    await screen.getByLabel("タグを検索・追加").pressSequentially(tagName);

    await expect(screen.getByText("タグ名は32文字までです")).toBeVisible();
    await expect(screen.getByLabel("タグを検索・追加")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    await expect(screen.getByText(`『${tagName}』を作成`)).toHaveCount(0);
  });

  test("付いているタグと同じ名前は大小文字が違っても重複して付かない", async ({
    screen,
  }) => {
    const base = `重複タグ-${unique()}-Abc`;
    const lower = base.toLowerCase();

    await screen.getByRole("button", "タグを追加").tap();
    await screen.getByLabel("タグを検索・追加").pressSequentially(base);
    await screen.getByLabel("タグを検索・追加").press("Enter");
    await screen.getByLabel(`${base}を外す`).waitFor();
    await screen.getByLabel("タグを検索・追加").pressSequentially(lower);

    await expect(
      screen.getByText(`『${base}』はすでに付いています`)
    ).toBeVisible();
    await expect(screen.getByRole("button", { name: /を作成$/u })).toHaveCount(
      0
    );
  });

  test("2つのタグのうち2つ目を外すと、1つ目は残して保存できる", async ({
    screen,
  }) => {
    const suffix = unique();
    const first = `残すタグ-${suffix}`;
    const second = `外すタグ-${suffix}`;

    await screen.getByLabel("本文").pressSequentially("タグ削除の本文。");
    await addTags(screen, [
      { kind: "主題", name: first },
      { kind: "主題", name: second },
    ]);
    await removeTag(screen, second);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("main").getByText(first, { exact: false }).waitFor();

    await expect(
      screen.getByRole("main").getByText(first, { exact: false })
    ).toBeVisible();
    await expect(screen.getByText(second)).toHaveCount(0);
  });

  test("タグが20個を超えると保存できない", async ({ screen }) => {
    const suffix = unique();

    const hashtags = Array.from(
      { length: 20 },
      (_, index) => `#t${suffix}a${index + 1}`
    ).join(" ");

    await screen.getByLabel("本文").pressSequentially(`${hashtags} 本文。`);
    await addTags(screen, [{ kind: "主題", name: `追加タグ-${suffix}` }]);
    await saveButton(screen).tap();

    await expect(screen.getByText("タグは20個までです")).toBeVisible();
    await expect(screen.getByRole("button", "タグを追加")).toBeFocused();
  });

  test("参照するメモを選ぶと保存され、参照先からもたどれる", async ({
    app,
    browser,
    screen,
  }) => {
    const suffix = unique();
    const targetTitle = `参照先-${suffix}`;
    const sourceTitle = `参照元-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );
    await openNewMemo(app, screen);
    await setFieldValue(screen, "タイトル", sourceTitle);
    await screen.getByLabel("本文").pressSequentially("参照元の本文。");
    await addReference(screen, targetTitle, targetTitle);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", sourceTitle).waitFor();
    await screen.getByRole("link", { name: targetTitle }).tap();
    await screen.getByRole("heading", targetTitle).waitFor();

    await expect(screen.getByRole("heading", targetTitle)).toBeVisible();
    await expect(screen.getByText("このメモを参照しているメモ")).toBeVisible();
    await expect(screen.getByRole("link", { name: sourceTitle })).toBeVisible();
    await expect(browser).toHaveURL(/\/memos\/[^/]+$/u);
  });

  test("付けた参照を外して保存できる", async ({ app, browser, screen }) => {
    const suffix = unique();
    const targetTitle = `外す参照先-${suffix}`;
    const sourceTitle = `外す参照元-${suffix}`;

    await createMemo(
      { app, browser, screen },
      { body: "参照先の本文。", title: targetTitle }
    );
    await openNewMemo(app, screen);
    await setFieldValue(screen, "タイトル", sourceTitle);
    await screen.getByLabel("本文").pressSequentially("参照元の本文。");
    await addReference(screen, targetTitle, targetTitle);
    await removeReference(screen, targetTitle);
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", sourceTitle).waitFor();

    await expect(screen.getByText("参照しているメモ")).toHaveCount(0);
  });

  test("参照の検索で一致するメモが無いときはその旨を出す", async ({
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("参照検索の本文。");
    await setFieldValue(
      screen,
      "参照するメモを検索",
      `一致しない検索-${unique()}`
    );

    await expect(screen.getByText("一致するメモはありません")).toBeVisible();
  });

  test("未保存の変更があるまま戻ろうとすると確認バーが出る", async ({
    browser,
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("未保存の変更の本文。");
    await screen.getByRole("button", "戻る", { visible: true }).tap();

    await expect(
      screen.getByText("保存していない変更があります。")
    ).toBeVisible();
    await expect(screen.getByRole("button", "編集を続ける")).toBeVisible();
    await expect(screen.getByRole("button", "破棄して移動")).toBeVisible();
    await expect(browser).toHaveURL("/memos/new");
  });

  test("確認バーで編集を続けるを選ぶと入力が残る", async ({ screen }) => {
    const body = "編集を続ける本文。";

    await setFieldValue(screen, "タイトル", `編集を続ける-${unique()}`);
    await screen.getByLabel("本文").pressSequentially(body);
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await screen.getByRole("button", "編集を続ける").tap();

    await expect(
      screen.getByText("保存していない変更があります。")
    ).toBeHidden();
    await expect(screen.getByLabel("本文")).toHaveText(body);
  });

  test("確認バーで破棄して移動を選ぶとホームに戻り、メモは作られない", async ({
    browser,
    screen,
  }) => {
    const title = `破棄するメモ-${unique()}`;

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("破棄する本文。");
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await screen.getByRole("button", "破棄して移動").tap();
    await waitForHome(screen);

    await expect(browser).toHaveURL("/");
    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("何も変更していなければ確認なしでホームへ戻る", async ({
    browser,
    screen,
  }) => {
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await waitForHome(screen);

    await expect(browser).toHaveURL("/");
    await expect(
      screen.getByText("保存していない変更があります。")
    ).toHaveCount(0);
  });

  test("確認バーが出ている間に保存すると保存完了画面へ移動する", async ({
    browser,
    screen,
  }) => {
    await screen.getByLabel("本文").pressSequentially("確認中に保存する本文。");
    await screen.getByRole("button", "戻る", { visible: true }).tap();
    await screen.getByText("保存していない変更があります。").waitFor();
    await saveButton(screen).tap();

    await expectOnSavedPage(browser, screen);
    await expect(
      screen.getByText("保存していない変更があります。")
    ).toHaveCount(0);
  });

  test("本文の Markdown 記号は一覧の抜粋でバックスラッシュ付きにならない", async ({
    app,
    screen,
  }) => {
    const title = `抜粋の記号-${unique()}`;
    const body = "1周目は内枠有利。**先行**を意識したい。";

    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially(body);
    await saveMemo(screen);
    await app.open("/");
    await waitForHome(screen);

    await expect(screen.getByText(body)).toBeVisible();
    await expect(screen.getByText(/\\\*/u)).toHaveCount(0);
  });

  test("スマートフォン幅でも属性パネルを開いて保存できる", async ({
    browser,
    screen,
  }) => {
    const title = `モバイル新規-${unique()}`;

    await browser.setViewport({ height: 844, width: 390 });
    await setFieldValue(screen, "タイトル", title);
    await screen.getByLabel("本文").pressSequentially("モバイルの本文。");
    await screen.getByRole("button", "属性", { visible: true }).tap();
    await screen.getByRole("region", "メモの属性").waitFor();
    await setRace(screen, browser, {
      date: ["2026", "11", "28"],
      number: "11R",
      venue: "東京",
    });
    await saveMemo(screen);
    await screen.getByRole("button", "メモを見る").tap();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("link", { name: /東京11R/u })).toBeVisible();
    await expect
      .poll(
        async () =>
          await browser.evaluate<boolean>(
            "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
          )
      )
      .toBe(true);
  });

  test("幅320pxでも横に溢れない", async ({ browser, screen }) => {
    await browser.setViewport({ height: 568, width: 320 });

    await expect
      .poll(
        async () =>
          await browser.evaluate<boolean>(
            "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
          )
      )
      .toBe(true);
    await expect(screen.getByRole("form", "新規メモ")).toBeVisible();
  });
});
