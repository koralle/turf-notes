import type { Screen } from "@e2e-dev/core";
import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

import { replaceBody } from "./body";
import { waitForHydration } from "./hydration";

// 却下されたあと未保存の入力を捨ててホームへ戻る（保存されていないことの確認に使う）。
const discardAndGoHome = async (screen: Screen) => {
  await screen.getByRole("button", "戻る", { visible: true }).tap();
  await screen.getByText("保存していない変更があります。").waitFor();
  await screen.getByRole("button", "破棄して移動").tap();
  await screen.getByRole("button", "検索", { visible: true }).waitFor();
};

/**
 * メモ作成フォームの境界値（探索セッション tmp/explore/edge-cases の観察を決定論的に固定）。
 * すべて screen.* の正確な操作で進め、モデルは使わない。
 * 保存ボタンとエラー表示はデスクトップ／モバイルの両方に出るため、visible な方を1つに絞る。
 * 入力欄は fill ではなくキー入力で打つ（fill は DOM の値だけ差し替え、
 * controlled な draft に載らないため）。長文だけは fill して1打鍵で同期させる。
 */
describe("メモ作成フォームの境界値", { session: "me" }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open("/memos/new");
    // hydration 前に打つとcontrolledな値が空へ巻き戻る。
    // hydration後は日付セグメントの名前が「年, 開催日」などに変わるので、それを待つ。
    await screen.getByRole("spinbutton", "年, 開催日").waitFor();
  });

  test("本文が空のままでは保存できず、メモも作られない", async ({ screen }) => {
    const title = "空本文では保存されないタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen
      .getByText("本文を入力してください", { visible: true })
      .waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("空白のみの本文では保存できない", async ({ screen }) => {
    const title = "空白本文では保存されないタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially("   ");
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen
      .getByText("本文を入力してください", { visible: true })
      .waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("空白のみのタイトルは空として扱われ、見出しは本文の1行目になる", async ({
    screen,
  }) => {
    const firstLine = "空白タイトルのときの見出し";

    await screen.getByLabel("タイトル").pressSequentially("   ");
    await screen
      .getByLabel("本文")
      .pressSequentially(`${firstLine}\n2行目も書く。`);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", firstLine).waitFor();

    await expect(screen.getByRole("heading", firstLine)).toBeVisible();
  });

  test("タイトル200文字ちょうどは保存できる", async ({ screen }) => {
    const title = "あ".repeat(200);

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen
      .getByLabel("本文")
      .pressSequentially("上限ちょうどのタイトル本文。");
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("heading", title)).toBeVisible();
  });

  test("タイトル201文字は保存できず、メモも作られない", async ({ screen }) => {
    const title = "い".repeat(201);

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen
      .getByLabel("本文")
      .pressSequentially("上限を超えたタイトル本文。");
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen
      .getByText("タイトルは200文字までです", { visible: true })
      .waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("本文65,536文字ちょうどは保存でき、リロードしても残る", async ({
    browser,
    screen,
  }) => {
    const title = "本文上限ちょうどのタイトル";
    const body = "う".repeat(65_536);

    await screen.getByLabel("タイトル").pressSequentially(title);
    await replaceBody(screen, browser, body);
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();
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
    const title = "本文上限超過のタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await replaceBody(screen, browser, "え".repeat(65_537));
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen
      .getByText("本文は65,536文字までです", { visible: true })
      .waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
  });

  test("保存ボタンの二重送信でもメモは1件だけ作られる", async ({
    app,
    screen,
  }) => {
    const title = "二重送信されないタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially("二重送信のテスト本文。");
    await screen.getByRole("button", "保存", { visible: true }).dblclick();
    await screen.getByRole("heading", title).waitFor();
    await app.open("/");

    await expect(screen.getByText(title)).toHaveCount(1);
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

  test("競馬場とレース番号を選んだあとでも未選択に戻して保存できる", async ({
    screen,
  }) => {
    const title = "レース情報を外せるタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen.getByLabel("本文").pressSequentially("レース情報を外す本文。");
    await screen.getByRole("button", /競馬場/u, { visible: true }).tap();
    await screen.getByRole("option", "東京").tap();
    await screen.getByRole("button", /レース番号/u, { visible: true }).tap();
    await screen.getByRole("option", "11R").tap();
    await screen.getByRole("button", /競馬場/u, { visible: true }).tap();
    await screen.getByRole("option", "選択しない").tap();
    await screen.getByRole("button", /レース番号/u, { visible: true }).tap();
    await screen.getByRole("option", "選択しない").tap();
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen.getByRole("heading", title).waitFor();

    await expect(screen.getByRole("heading", title)).toBeVisible();
  });

  test("レース情報が開催日だけでは保存できない", async ({ screen }) => {
    const title = "レース情報が不完全なタイトル";

    await screen.getByLabel("タイトル").pressSequentially(title);
    await screen
      .getByLabel("本文")
      .pressSequentially("レース情報が不完全な本文。");
    await screen.getByRole("spinbutton").nth(0).pressSequentially("2026");
    await screen.getByRole("spinbutton").nth(1).pressSequentially("11");
    await screen.getByRole("spinbutton").nth(2).pressSequentially("28");
    await screen.getByRole("button", "保存", { visible: true }).tap();
    await screen
      .getByText("開催日・競馬場・レース番号は3つそろえてください", {
        visible: true,
      })
      .waitFor();
    await discardAndGoHome(screen);

    await expect(screen.getByText(title)).toHaveCount(0);
  });
});
