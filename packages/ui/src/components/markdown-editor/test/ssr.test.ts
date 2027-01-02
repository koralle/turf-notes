import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { MarkdownEditor } from "..";

describe("MarkdownEditor の SSR", () => {
  test("サーバーでは editor を生成せず、placeholder を aria-busy の枠に描く", () => {
    const html = renderToString(
      createElement(MarkdownEditor, {
        "aria-label": "本文",
        placeholder: "レースの感想",
        value: "# 見出し",
      })
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("レースの感想");
    expect(html).toContain('aria-label="太字"');
    expect(html).not.toContain('contenteditable="true"');
    expect(html).not.toContain("<h1");
  });
});
