import { expect } from "e2e";

import {
  backTest,
  openMobile,
  tapBack,
  waitForHydrated,
} from "./back-navigation.fixture";

backTest.describe("戻るボタンの仕様", { session: "me" }, () => {
  backTest(
    "ホームから開いたメモ詳細の戻るはホームへ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, "/");
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL("/");
      await expect(screen.getByRole("heading", "メモ")).toBeVisible();
    }
  );

  backTest(
    "タグ詳細から開いたメモ詳細の戻るはタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
      await expect(
        screen.getByRole("heading", { name: seeded.tag.name })
      ).toBeVisible();
    }
  );

  backTest(
    "レースページから開いたメモ詳細の戻るはレースページへ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, "/races/2026-11-02/%E6%9D%B1%E4%BA%AC/11");
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(/\/races\/2026-11-02\/.*\/11$/u);
      await expect(
        screen.getByRole("heading", { name: /東京 11R/u })
      ).toBeVisible();
    }
  );

  backTest(
    "検索結果ページから開いたメモ詳細の戻るは検索語を保って検索結果へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(
        app,
        browser,
        `/search?q=${encodeURIComponent(seeded.memoA.title)}`
      );
      await screen
        .getByRole("heading", {
          name: `「${seeded.memoA.title}」の検索結果`,
        })
        .waitFor();
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(/\/search\?q=/u);
      await expect(
        screen.getByRole("heading", {
          name: `「${seeded.memoA.title}」の検索結果`,
        })
      ).toBeVisible();
    }
  );

  backTest(
    "検索モーダルから開いたメモ詳細の戻るは、モーダルを開いていたタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen.getByRole("heading", { name: seeded.tag.name }).waitFor();
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen
        .getByLabel("メモを検索")
        .pressSequentially(seeded.memoA.title);
      await screen
        .getByRole("option", new RegExp(seeded.memoA.title, "u"))
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "参照リンクで開いたメモ詳細の戻るは参照元のメモへ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/memos/${seeded.memoA.id}`);
      await screen.getByRole("link", { name: seeded.memoB.title }).tap();
      await screen.getByRole("heading", seeded.memoB.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/memos/${seeded.memoA.id}`);
      await expect(
        screen.getByRole("heading", seeded.memoA.title)
      ).toBeVisible();
    }
  );

  backTest(
    "参照先のメモを削除しても、参照元の戻るはタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByRole("link", { name: seeded.memoB.title }).tap();
      await screen.getByRole("heading", seeded.memoB.title).waitFor();
      await screen.getByRole("button", "その他の操作", { visible: true }).tap();
      await screen.getByRole("menuitem", "削除").tap();
      await screen.getByRole("button", "削除", { visible: true }).tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "検索モーダルで同じメモを開き直したあとに削除しても、削除した画面に留まらない",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen
        .getByLabel("メモを検索")
        .pressSequentially(seeded.memoA.title);
      await screen
        .getByRole("option", new RegExp(seeded.memoA.title, "u"))
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByRole("button", "その他の操作", { visible: true }).tap();
      await screen.getByRole("menuitem", "削除").tap();
      await screen.getByRole("button", "削除", { visible: true }).tap();

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
      await expect(
        screen.getByRole("heading", { name: seeded.tag.name })
      ).toBeVisible();
    }
  );

  backTest(
    "既存メモを編集して戻ると、詳細を経てタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByRole("button", "その他の操作", { visible: true }).tap();
      await screen.getByRole("menuitem", "編集").tap();
      await screen.getByLabel("本文").waitFor();

      await tapBack(screen);
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "既存メモを編集して保存したあとも、戻るでタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      const editedBody = `${seeded.body}追記`;

      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByRole("button", "その他の操作", { visible: true }).tap();
      await screen.getByRole("menuitem", "編集").tap();

      const bodyField = screen.getByLabel("本文");
      await bodyField.waitFor();
      await bodyField.fill(editedBody);
      await bodyField.pressSequentially("x");
      await bodyField.press("Backspace");
      await screen.getByRole("button", "保存", { visible: true }).tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();
      await screen.getByText(editedBody).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "タグ詳細の検索モーダルから新規メモを開いて戻ると、タグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen.getByRole("heading", { name: seeded.tag.name }).waitFor();
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen.getByRole("link", "新規メモ", { visible: true }).tap();
      await screen.getByLabel("本文").waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "新規メモを保存したあとも、詳細の戻るはタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      const title = `新規戻る検証-${crypto.randomUUID()}`;

      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen.getByRole("heading", { name: seeded.tag.name }).waitFor();
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen.getByRole("link", "新規メモ", { visible: true }).tap();
      await screen.getByRole("spinbutton", "年, 開催日").waitFor();
      await screen.getByLabel("タイトル").pressSequentially(title);
      await screen.getByLabel("本文").pressSequentially("新規メモの本文。");
      await screen.getByRole("button", "保存", { visible: true }).tap();
      await screen.getByRole("heading", title).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "モバイルヘッダーの新規メモから開いて戻ると、元のタグ一覧へ戻る",
    async ({ app, browser, screen }) => {
      await openMobile(app, browser, "/tags");
      await screen.getByRole("link", "新規メモ", { visible: true }).tap();
      await screen.getByLabel("本文").waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL("/tags");
    }
  );

  backTest(
    "タグ詳細の戻るは、タグ一覧から来たときタグ一覧へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, "/tags");
      await screen
        .getByRole("link", { name: new RegExp(seeded.tag.name, "u") })
        .tap();
      await screen.getByRole("heading", { name: seeded.tag.name }).waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL("/tags");
    }
  );

  backTest(
    "検索結果ページの戻るは、検索モーダルを開いていたタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await openMobile(app, browser, `/tags/${seeded.tag.id}`);
      await screen.getByRole("heading", { name: seeded.tag.name }).waitFor();
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen
        .getByLabel("メモを検索")
        .pressSequentially(seeded.memoA.title);
      await screen
        .getByRole("link", "すべての結果を見る", { visible: true })
        .waitFor();
      await screen
        .getByRole("link", "すべての結果を見る", { visible: true })
        .tap();
      await screen
        .getByRole("heading", { name: `「${seeded.memoA.title}」の検索結果` })
        .waitFor();

      await tapBack(screen);

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "検索モーダルから開いたメモのデスクトップの戻るリンクは、モーダルを開いていたタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await browser.setViewport({ height: 720, width: 1280 });
      await app.open(`/tags/${seeded.tag.id}`);
      await waitForHydrated(browser);
      await screen.getByRole("button", "検索", { visible: true }).tap();
      await screen
        .getByLabel("メモを検索")
        .pressSequentially(seeded.memoA.title);
      await screen
        .getByRole("option", new RegExp(seeded.memoA.title, "u"))
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      const backLink = screen.getByRole("link", "タグに戻る", {
        visible: true,
      });

      await backLink.waitFor();
      await backLink.tap();

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );

  backTest(
    "デスクトップの戻るリンクでタグ詳細へ戻る",
    async ({ app, browser, screen, seeded }) => {
      await browser.setViewport({ height: 720, width: 1280 });
      await app.open(`/tags/${seeded.tag.id}`);
      await waitForHydrated(browser);
      await screen
        .getByRole("link", { name: new RegExp(seeded.memoA.title, "u") })
        .tap();
      await screen.getByRole("heading", seeded.memoA.title).waitFor();

      const backLink = screen.getByRole("link", "タグに戻る", {
        visible: true,
      });

      await backLink.waitFor();
      await backLink.tap();

      await expect(browser).toHaveURL(`/tags/${seeded.tag.id}`);
    }
  );
});
