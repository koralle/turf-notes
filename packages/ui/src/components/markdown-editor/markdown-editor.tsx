import { EditorContent } from "@tiptap/react";

import { root } from "./styles";
import { useMarkdownEditor } from "./use-markdown-editor";

export interface MarkdownEditorProps {
  /** Markdown 文字列。 */
  value: string;
  /** ユーザーの編集で Markdown 文字列が変わったときだけ呼ぶ。 */
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  "aria-label"?: string | undefined;
}

/** Markdown 文字列を受け取り、編集された Markdown 文字列を返す本文エディタ。 */
export const MarkdownEditor = (props: MarkdownEditorProps) => {
  const { editor, onCompositionEnd } = useMarkdownEditor(props);

  return (
    <div className={root} onCompositionEnd={onCompositionEnd}>
      <EditorContent editor={editor} />
    </div>
  );
};
