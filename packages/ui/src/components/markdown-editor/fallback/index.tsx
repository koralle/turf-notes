import { Markdown } from "../../markdown";
import { contentArea, contentShell, root } from "../styles";
import { StaticEditorControls } from "../toolbar/static-controls";
import { ssrFallback } from "./styles";

export { StaticMobileToolbar as MobileToolbarFallback } from "../toolbar/static-controls";

/** エディタ生成前の中身。ツールバーは無効状態で先に描き、本文は value か placeholder を出す。 */
export const MarkdownEditorFallbackContent = ({
  mobileToolbarContainer,
  placeholder,
  value,
}: {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  placeholder?: string | undefined;
  value?: string | undefined;
}) => (
  <>
    <StaticEditorControls mobileToolbarContainer={mobileToolbarContainer} />
    {value === undefined || value === "" ? (
      <div className={ssrFallback} data-placeholder={placeholder}>
        {placeholder ?? ""}
      </div>
    ) : (
      <div className={contentShell}>
        <div className={contentArea}>
          <Markdown source={value} variant="editor" />
        </div>
      </div>
    )}
  </>
);

/** エディタの読み込み前に、ツールバーと本文の枠を先に描く。 */
export const MarkdownEditorFallback = ({
  mobileToolbarContainer,
  placeholder,
  value,
}: {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  placeholder?: string | undefined;
  value?: string | undefined;
}) => (
  <div aria-busy="true" className={root}>
    <MarkdownEditorFallbackContent
      mobileToolbarContainer={mobileToolbarContainer}
      placeholder={placeholder}
      value={value}
    />
  </div>
);
