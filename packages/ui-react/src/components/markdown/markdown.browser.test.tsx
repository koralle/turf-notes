import { describe, expect, test } from "vitest";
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
    expect(document.querySelector("strong")?.textContent).toBe("行き脚");
    expect(document.querySelectorAll("li")).toHaveLength(2);
    expect(document.querySelector("blockquote")?.textContent).toContain(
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
    await render(<Markdown source={"1行目\n2行目"} />);

    expect(document.querySelectorAll("br")).toHaveLength(1);
    expect(document.body.textContent).toContain("1行目");
    expect(document.body.textContent).toContain("2行目");
  });

  test("空文字でも壊れず、何も描かない", async () => {
    const screen = await render(<Markdown source="" />);

    expect(screen.container.textContent).toBe("");
  });

  test("生の HTML はタグとして通さず、文字として出す", async () => {
    const screen = await render(<Markdown source={rawHtml} />);

    await expect
      .element(screen.getByText(/<b>太字にしない<\/b>/u))
      .toBeVisible();
    expect(document.querySelector("b")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });
});
