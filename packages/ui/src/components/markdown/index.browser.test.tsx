import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { Markdown } from ".";

const rawHtml = '<b>太字にしない</b> <img src="x.png">';

const body = `## 道中の力み

スタートで**行き脚**がついてしまい、向正面でも収まらなかった。

- 次走は距離短縮で見直し
- 乗り替わりは想定しない

> 折り合いを欠いた時点で、上がり勝負には持ち込めない。`;

describe("Markdown", () => {
  test("見出し・強調・箇条書き・引用を組み立てる", async () => {
    const screen = await render(<Markdown source={body} />);

    await expect
      .element(screen.getByRole("heading", { level: 2 }))
      .toHaveTextContent("道中の力み");
    // 見るのは描いた Markdown の出力だけ（同じページに残る他の render を拾わない）。
    const output = screen.container;

    expect(output.querySelector("strong")?.textContent).toBe("行き脚");
    expect(output.querySelectorAll("li")).toHaveLength(2);
    expect(output.querySelector("blockquote")?.textContent).toContain(
      "折り合いを欠いた時点で"
    );
  });

  test("素のドメインと明示的なリンクの両方をリンクにする", async () => {
    const screen = await render(
      <Markdown
        source={
          "turf-notes.example.com の記録も参照。\n\n詳しくは [JRA の開催情報](https://www.jra.go.jp/) を見る。"
        }
      />
    );

    await expect
      .element(screen.getByRole("link", { name: "turf-notes.example.com" }))
      .toHaveAttribute("href", "http://turf-notes.example.com");

    await expect
      .element(screen.getByRole("link", { name: "JRA の開催情報" }))
      .toHaveAttribute("href", "https://www.jra.go.jp/");
  });

  test("1 つの改行も改行として出す（breaks: true）", async () => {
    const screen = await render(<Markdown source={"1行目\n2行目"} />);

    expect(screen.container.querySelectorAll("br")).toHaveLength(1);
    expect(screen.container.textContent).toContain("1行目");
    expect(screen.container.textContent).toContain("2行目");
  });

  test("空文字でも壊れず、何も描かない", async () => {
    const screen = await render(<Markdown source="" />);

    expect(screen.container.textContent).toBe("");
  });

  test("表を横スクロール用のラッパーで包んで組み立てる", async () => {
    const screen = await render(
      <Markdown source={"| A | B |\n| --- | --- |\n| 1 | 2 |"} />
    );

    expect(
      screen.container.querySelector(".markdown-table > table")
    ).not.toBeNull();
    expect(screen.container.querySelectorAll("th")).toHaveLength(2);
    expect(screen.container.querySelectorAll("td")).toHaveLength(2);
  });

  test("生の HTML はタグとして通さず、文字として出す", async () => {
    const screen = await render(<Markdown source={rawHtml} />);

    await expect
      .element(screen.getByText(/<b>太字にしない<\/b>/u))
      .toBeVisible();
    expect(screen.container.querySelector("b")).toBeNull();
    expect(screen.container.querySelector("img")).toBeNull();
  });
});
