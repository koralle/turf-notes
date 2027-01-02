import { root } from "../styles";
import type { MarkdownEditorFallbackContentProps } from "./content";
import { MarkdownEditorFallbackContent } from "./content";

export { StaticMobileToolbar as MobileToolbarFallback } from "../toolbar/static-controls";

/** エディタの読み込み前に、ツールバーと本文の枠を先に描く。 */
export const MarkdownEditorFallback = ({
  mobileToolbarContainer,
  placeholder,
  value,
}: MarkdownEditorFallbackContentProps) => (
  <div aria-busy="true" className={root}>
    <MarkdownEditorFallbackContent
      mobileToolbarContainer={mobileToolbarContainer}
      placeholder={placeholder}
      value={value}
    />
  </div>
);
