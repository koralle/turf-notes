import { Markdown } from "../../markdown";
import { contentArea, contentShell } from "../content/styles";
import type { MarkdownEditorProps } from "../markdown-editor";
import { StaticEditorControls } from "../toolbar/static-controls";
import { ssrFallback } from "./styles";

export type MarkdownEditorFallbackContentProps = Pick<
  MarkdownEditorProps,
  "mobileToolbarContainer" | "placeholder"
> & {
  value?: string | undefined;
};

/** エディタ生成前の中身。ツールバーは無効状態で先に描き、本文は value か placeholder を出す。 */
export const MarkdownEditorFallbackContent = ({
  mobileToolbarContainer,
  placeholder,
  value,
}: MarkdownEditorFallbackContentProps) => (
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
