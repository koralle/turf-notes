import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

import { e2eUser } from "./services/db";

/**
 * サイドバーの仕様は `sidebar.browser.test.tsx` が部品単体でほぼ全部押さえている
 * （リンク先・件数・最近のタグの 10 件上限と並び・現在地・取得失敗と再試行・
 * 足元の行・列幅と省略・高さのない親でのスクロール）。
 *
 * ここはそのテストでは作れない状態だけを見る。
 * - サーバーが返す初回 HTML（部品をマウントして描くテストでは覗けない）
 * - デスクトップとモバイルでどちらが前面に出るか（サイドバー単体には持ち替えが無い）
 * 実データでの並び順は API 側の規則なので、ここでは重ねて確かめない。
 */
describe("サイドバー", { session: "me" }, () => {
  test("初回の HTML にサイドバーの中身が入っている", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/");
    await screen.getByRole("heading", "メモ").waitFor();

    /*
     * ページの中で取得した文字列を DOMParser に通し、**マークアップとして**
     * 描かれているかだけを見る。ハイドレート用の JSON は textContent に混ざるので、
     * 文字列の検索では「描けている」ことにならない。
     */
    const html = await browser.evaluate<{
      accountName: boolean;
      recentTags: boolean;
    }>(`(async () => {
      const response = await fetch("/", { headers: { accept: "text/html" } });
      const document = new DOMParser().parseFromString(await response.text(), "text/html");
      const name = ${JSON.stringify(e2eUser.name)};
      return {
        accountName: [...document.querySelectorAll('a[href="/settings"]')].some(
          (link) => (link.textContent ?? "").includes(name)
        ),
        recentTags: document.querySelector("nav[aria-labelledby]") !== null,
      };
    })()`);

    // 足元の行は me が解決してから描かれる。
    expect(html.accountName).toBe(true);
    // 最近のタグは `_authenticated` の loader が温めた結果で描かれる（タグ 0 件でも見出しは出る）。
    expect(html.recentTags).toBe(true);
  });

  test("幅が 768px 未満ではサイドバーが畳まれ、上部バーに替わる", async ({
    app,
    browser,
    screen,
  }) => {
    await browser.setViewport({ width: 767, height: 1024 });
    await app.open("/");
    await screen.getByRole("button", "メニュー").waitFor();

    // サイドバーの中身は描かれない（ホームの空表示にも「新規メモ」があるので、
    // サイドバー固有の「最近のタグ」で見る）。
    await expect(screen.getByText("最近のタグ", { visible: true })).toHaveCount(
      0
    );
    await expect(
      screen.getByRole("banner").getByRole("link", "新規メモ")
    ).toBeVisible();
  });
});
