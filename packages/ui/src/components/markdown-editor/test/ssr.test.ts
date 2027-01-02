import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { MarkdownEditor } from "..";

describe("MarkdownEditor の SSR", () => {
  test("サーバーでは editor を生成せず、value を静的に描画する", () => {
    const html = renderToString(
      createElement(MarkdownEditor, {
        "aria-label": "本文",
        placeholder: "レースの感想",
        value: "# 見出し",
      })
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("<h1>見出し</h1>");
    expect(html).toContain('aria-label="太字"');
    expect(html).not.toContain('contenteditable="true"');
  });

  test("value が空なら placeholder を描く", () => {
    const html = renderToString(
      createElement(MarkdownEditor, {
        "aria-label": "本文",
        placeholder: "レースの感想",
        value: "",
      })
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("レースの感想");
    expect(html).not.toContain('contenteditable="true"');
  });
});
