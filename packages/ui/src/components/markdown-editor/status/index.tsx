import { memo } from "react";

import { InlineError } from "../../inline-error";
import { editorError, readonlyNote } from "./styles";

export interface EditorStatusProps {
  readonly disabled: boolean;
  readonly error: string | undefined;
  readonly errorId: string;
}

const EditorStatusBase = ({ disabled, error, errorId }: EditorStatusProps) => (
  <>
    {disabled ? <p className={readonlyNote}>読み取り専用</p> : null}
    {error === undefined ? null : (
      <InlineError className={editorError} id={errorId}>
        {error}
      </InlineError>
    )}
  </>
);

export const EditorStatus = memo(EditorStatusBase);

EditorStatus.displayName = "EditorStatus";
