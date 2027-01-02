import type { Editor } from "@tiptap/react";
import type { ReactNode } from "react";

import type { ToolbarState } from "./toolbar-state";

export interface ToolbarCommonProps {
  editor: Editor | null;
  imeBadge: ReactNode;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}
