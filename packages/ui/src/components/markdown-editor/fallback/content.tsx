import { Markdown } from "../../markdown";
import { contentArea, contentShell } from "../content/styles";
import { StaticEditorControls } from "../toolbar/static-controls";
import { ssrFallback } from "./styles";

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
