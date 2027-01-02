import type { Editor } from "@tiptap/react";
import { EditorContent } from "@tiptap/react";
import type { HTMLAttributes, MouseEvent as ReactMouseEvent } from "react";
import { memo } from "react";

import { contentArea, contentShell } from "./styles";

const EditorContentAreaBase = ({
  editor,
  contextMenuProps,
  onContextMenuCapture,
}: {
  editor: Editor;
  contextMenuProps: HTMLAttributes<HTMLElement>;
  onContextMenuCapture: (event: ReactMouseEvent<HTMLDivElement>) => void;
}) => (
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
