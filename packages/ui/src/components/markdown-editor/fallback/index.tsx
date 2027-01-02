import { root } from "../styles";
import { MarkdownEditorFallbackContent } from "./content";

export { StaticMobileToolbar as MobileToolbarFallback } from "../toolbar/static-controls";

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
