import { memo } from "react";

import { ConfirmDialog } from "../../confirm-dialog";

const ConfirmOpenLinkDialogBase = ({
  isOpen,
  onCancel,
  onConfirm,
}: {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) => (
  <ConfirmDialog
    action={onConfirm}
    confirmLabel="別タブで開く"
    description="未保存の変更があります。下書きは自動保存されないため、タブを閉じると失われます。"
    isOpen={isOpen}
    onOpenChange={onCancel}
    title="別タブで開きますか？"
    variant="primary"
  />
);

export const ConfirmOpenLinkDialog = memo(ConfirmOpenLinkDialogBase);

ConfirmOpenLinkDialog.displayName = "ConfirmOpenLinkDialog";
