import type { Editor } from "@tiptap/react";

import { BlockIcon } from "../block-icon";
import { BlockMenu } from "../block-menu";
import { blockLabel } from "../block-type";
import type { ToolbarState } from "../toolbar-state";
import { mobileBlockTrigger } from "./styles";

export const CompactBlockMenu = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor | null;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const label = `見出しレベル: ${blockLabel(state.blockType)}`;

  return (
    <BlockMenu
      ariaLabel={label}
      className={mobileBlockTrigger}
      editor={editor}
      locked={locked}
      onRun={onRun}
      state={state}
      tooltipLabel={label}
    >
      <BlockIcon blockType={state.blockType} />
    </BlockMenu>
  );
};
