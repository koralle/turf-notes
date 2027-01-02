import { memo } from "react";

import { InlineError } from "../../inline-error";
import { editorError, readonlyNote } from "./styles";

const EditorStatusBase = ({
  disabled,
  error,
  errorId,
}: {
  disabled: boolean;
  error: string | undefined;
  errorId: string;
}) => (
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
