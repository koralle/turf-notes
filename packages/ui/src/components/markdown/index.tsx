import MarkdownIt from "markdown-it";
import { useMemo } from "react";
import { css } from "styled-system/css";

/** 生の HTML は通さない（`html: false`）。リンクは自動リンクのみ。 */
const md = new MarkdownIt({ breaks: true, html: false, linkify: true });

// markdown-it 15 の linkify-it 6 は素のドメインをリンクにしない。14 までの挙動に戻す。
md.linkify.set({ fuzzyLink: true });

// 表だけを横スクロールできるように包む（本文やページ全体を横に伸ばさない）。
md.renderer.rules["table_open"] = (tokens, idx, options, _env, self) =>
  `<div class="markdown-table">${self.renderToken(tokens, idx, options)}`;

md.renderer.rules["table_close"] = (tokens, idx, options, _env, self) =>
  `${self.renderToken(tokens, idx, options)}</div>`;

export const Markdown = ({
  source,
  variant = "viewer",
}: {
  source: string;
  variant?: "editor" | "viewer";
}) => {
  const html = useMemo(() => md.render(source), [source]);
  const isEditor = variant === "editor";

  return (
    <div
      className={
        isEditor
          ? "ProseMirror"
          : `markdown ${css({ fontSize: "prose", textStyle: "body" })}`
      }
      data-preview={isEditor ? "" : undefined}
      // markdown-it は html:false で生 HTML をエスケープするため、出力は安全
      // （`<script>` は `&lt;script&gt;`、`javascript:` / `data:` / `vbscript:` のリンクは
      // リンク化されず本文のまま残ることを実際の入力で確認済み）。
      // Semgrep の dangerouslySetInnerHTML 警告はこの設定を見ないので出る（誤検知）。
      // oxlint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
