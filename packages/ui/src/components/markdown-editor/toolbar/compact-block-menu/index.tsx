import { BlockIcon } from "../block-icon";
import type { BlockMenuProps } from "../block-menu";
import { BlockMenu } from "../block-menu";
import { blockLabel } from "../block-type";
import { mobileBlockTrigger } from "./styles";

export type CompactBlockMenuProps = Pick<
  BlockMenuProps,
  "editor" | "locked" | "onRun" | "state"
>;

export const CompactBlockMenu = ({
  editor,
  locked,
  onRun,
  state,
}: CompactBlockMenuProps) => {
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
