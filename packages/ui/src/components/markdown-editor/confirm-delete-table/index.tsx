import type { Editor } from "@tiptap/react";
import { memo } from "react";

import { ConfirmDialog } from "../../confirm-dialog";

const ConfirmDeleteTableDialogBase = ({
  editor,
  isOpen,
  onOpenChange,
}: {
  editor: Editor;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) => (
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
