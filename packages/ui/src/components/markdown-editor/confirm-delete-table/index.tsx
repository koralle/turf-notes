import type { Editor } from "@tiptap/react";
import { memo } from "react";

import { ConfirmDialog } from "../../confirm-dialog";

export interface ConfirmDeleteTableDialogProps {
  readonly editor: Editor;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
}

const ConfirmDeleteTableDialogBase = ({
  editor,
  isOpen,
  onOpenChange,
}: ConfirmDeleteTableDialogProps) => (
  <ConfirmDialog
    action={() => {
      editor.chain().deleteTable().run();
      onOpenChange(false);
    }}
    confirmLabel="表を削除"
    description="表を削除します。元に戻すボタンで取り消せます。"
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    title="表を削除"
    variant="danger"
  />
);

export const ConfirmDeleteTableDialog = memo(ConfirmDeleteTableDialogBase);

ConfirmDeleteTableDialog.displayName = "ConfirmDeleteTableDialog";
