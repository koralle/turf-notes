import type { MarkdownEditorFallbackContentProps } from "../../fallback/content";
import { EditorControlsView } from "../controls-view";
import { MobileToolbar } from "../mobile-toolbar";
import { defaultToolbarState } from "../toolbar-state";
import type { ToolbarCommonProps } from "../types";

/* v8 ignore next -- @preserve 無効状態のツールバーからは操作が起きない */
const noop = (): void => {
  // エディタ生成前は操作しない。
};

const staticToolbarProps: ToolbarCommonProps = {
  editor: null,
  imeBadge: null,
  locked: true,
  onOpenLink: noop,
  onRequestDeleteTable: noop,
  onRun: noop,
  state: defaultToolbarState,
};

/** エディタ生成前でも、実物と同じ無効状態のツールバーを描く。 */
export type StaticEditorControlsProps = Pick<
  MarkdownEditorFallbackContentProps,
  "mobileToolbarContainer"
>;

export const StaticEditorControls = ({
  mobileToolbarContainer,
}: StaticEditorControlsProps) => (
  <EditorControlsView
    {...staticToolbarProps}
    mobileToolbarContainer={mobileToolbarContainer}
  />
);

/** モバイル書式バーの受け皿ができるまで、受け皿側に描く無効状態のツールバー。 */
export const StaticMobileToolbar = () => (
  <MobileToolbar {...staticToolbarProps} />
);
