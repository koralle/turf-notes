import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { StarterKit } from "@tiptap/starter-kit";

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
  StarterKit.configure({
    // 編集中にリンクを押しても画面遷移させない（カーソルを置く）。
    link: { defaultProtocol: "https", openOnClick: false },
    underline: false,
  }),
  Markdown.configure({ markedOptions: markdownEditorMarkedOptions }),
  TableKit.configure({
    table: { resizable: false },
  }),
  Placeholder.configure({ placeholder: "" }),
  ActiveTableCell,
];
