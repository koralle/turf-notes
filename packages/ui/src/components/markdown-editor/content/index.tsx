import type { Editor } from "@tiptap/react";
import { EditorContent } from "@tiptap/react";
import type { HTMLAttributes, MouseEvent as ReactMouseEvent } from "react";
import { memo } from "react";

import { contentArea, contentShell } from "./styles";

export interface EditorContentAreaProps {
  readonly contextMenuProps: HTMLAttributes<HTMLElement>;
  readonly editor: Editor;
  readonly onContextMenuCapture: (
    event: ReactMouseEvent<HTMLDivElement>
  ) => void;
}

const EditorContentAreaBase = ({
  contextMenuProps,
  editor,
  onContextMenuCapture,
}: EditorContentAreaProps) => (
  <div
    className={contentShell}
    {...contextMenuProps}
    onContextMenuCapture={onContextMenuCapture}
  >
    <EditorContent className={contentArea} editor={editor} />
  </div>
);

export const EditorContentArea = memo(EditorContentAreaBase);

EditorContentArea.displayName = "EditorContentArea";
