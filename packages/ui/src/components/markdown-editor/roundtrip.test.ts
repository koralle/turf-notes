import { MarkdownManager } from "@tiptap/markdown";
import { describe, expect, test } from "vite-plus/test";

import {
  markdownEditorExtensions,
  markdownEditorMarkedOptions,
} from "./extensions";
import fixture from "./fixtures/roundtrip.md?raw";

const manager = new MarkdownManager({
  extensions: markdownEditorExtensions,
  markedOptions: markdownEditorMarkedOptions,
});

describe("MarkdownEditor の往復変換", () => {
  test("棚卸しの記法が欠落せず、再 parse した文書が等価になる", () => {
    const doc = manager.parse(fixture);
    const serialized = manager.serialize(doc);
    const reparsed = manager.parse(serialized);
    const types = doc.content?.map((node) => node.type) ?? [];

    expect(reparsed).toStrictEqual(doc);
    expect(types).toStrictEqual(
      expect.arrayContaining([
        "heading",
        "bulletList",
        "orderedList",
        "blockquote",
        "codeBlock",
        "horizontalRule",
        "table",
      ])
    );
    expect(serialized).toMatch(/逃げ馬[\s\S]*3F 34\.5/u);
    expect(serialized).toContain("JRA の開催情報");
    expect(serialized).toContain("1行目  \n2行目");
  });
});
