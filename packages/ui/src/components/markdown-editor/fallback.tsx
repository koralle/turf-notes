import { root } from "./styles/editor";
import { ssrFallback } from "./styles/status";
import { StaticEditorControls } from "./toolbar/toolbar-view";

export { StaticMobileToolbar as MobileToolbarFallback } from "./toolbar/toolbar-view";

/** エディタ生成前の中身。ツールバーは無効状態で先に描き、本文は placeholder を出す。 */
export const MarkdownEditorFallbackContent = ({
  mobileToolbarContainer,
  placeholder,
}: {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  placeholder?: string | undefined;
}) => (
  <>
    <StaticEditorControls mobileToolbarContainer={mobileToolbarContainer} />
    <div className={ssrFallback} data-placeholder={placeholder}>
      {placeholder ?? ""}
    </div>
  </>
);

/** エディタの読み込み前に、ツールバーと本文の枠を先に描く。 */
export const MarkdownEditorFallback = ({
  mobileToolbarContainer,
  placeholder,
}: {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  placeholder?: string | undefined;
}) => (
  <div aria-busy="true" className={root}>
    <MarkdownEditorFallbackContent
      mobileToolbarContainer={mobileToolbarContainer}
      placeholder={placeholder}
    />
  </div>
);
