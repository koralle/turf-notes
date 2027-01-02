import { memo } from "react";

import { ConfirmDialog } from "../../confirm-dialog";

export interface ConfirmOpenLinkDialogProps {
  readonly isOpen: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

const ConfirmOpenLinkDialogBase = ({
  isOpen,
  onCancel,
  onConfirm,
}: ConfirmOpenLinkDialogProps) => (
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
