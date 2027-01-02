import { Blockquote } from "@tiptap/extension-blockquote";
import { Bold } from "@tiptap/extension-bold";
import { Code } from "@tiptap/extension-code";
import { CodeBlock } from "@tiptap/extension-code-block";
import { Document } from "@tiptap/extension-document";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Heading } from "@tiptap/extension-heading";
import { HorizontalRule } from "@tiptap/extension-horizontal-rule";
import { Italic } from "@tiptap/extension-italic";
import { Link } from "@tiptap/extension-link";
import {
  BulletList,
  ListItem,
  ListKeymap,
  OrderedList,
} from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Strike } from "@tiptap/extension-strike";
import { TableKit } from "@tiptap/extension-table";
import { Text } from "@tiptap/extension-text";
import {
  Dropcursor,
  Gapcursor,
  Placeholder,
  TrailingNode,
  UndoRedo,
} from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";

import { ActiveTableCell } from "./table/active-table-cell";

/** 現行の閲覧側（markdown-it の breaks: true）に合わせ、単一改行を改行として扱う。 */
export const markdownEditorMarkedOptions = { breaks: true } as const;

/**
 * エディタの拡張構成。表は既存メモで使われているので TableKit を入れ、
 * タスクリストは要件外なので入れない。
 * underline は閲覧側（html: false）でタグ文字になるので使わない。
 * placeholder の文言は `.ProseMirror` の data-placeholder から CSS で描く。
 */
export const markdownEditorExtensions = [
  Bold,
  Blockquote,
  BulletList,
  Code,
  CodeBlock,
  Document,
  Dropcursor,
  Gapcursor,
  HardBreak,
  Heading,
  UndoRedo,
  HorizontalRule,
  Italic,
  ListItem,
  ListKeymap,
  Link.configure({
    // 編集中にリンクを押しても画面遷移させない（カーソルを置く）。
    defaultProtocol: "https",
    openOnClick: false,
  }),
  OrderedList,
  Paragraph,
  Strike,
  Text,
  TrailingNode,
  Markdown.configure({ markedOptions: markdownEditorMarkedOptions }),
  TableKit.configure({
    table: { resizable: false },
  }),
  Placeholder.configure({ placeholder: "" }),
  ActiveTableCell,
];
