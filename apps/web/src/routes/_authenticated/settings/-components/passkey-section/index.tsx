import { Button, ConfirmDialog, ErrorBanner, TextField } from "@turf-notes/ui";
import { Fingerprint, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { errorSpacing, section, sectionTitle } from "../../-lib/styles";
import { PasskeyRow } from "../passkey-row";
import { useAddPasskey } from "./use-add-passkey";
import { useDeletePasskey } from "./use-delete-passkey";
import { usePasskeys } from "./use-passkeys";

const passkeyAdd = css({
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  flexWrap: "wrap",
  gap: "sm",
  mt: "xl",
});

const note = css({
  color: "textTertiary",
  fontSize: "meta",
  mt: "lg",
});

const Note = ({ children }: { children: ReactNode }) => (
  <div className={note}>{children}</div>
);

export const PasskeySection = () => {
  const {
    clearRename,
    lastPasskeyLocked,
    passkeyList,
    renamingId,
    startRename,
  } = usePasskeys();

  const {
    addPasskey,
    addPasskeyFailed,
    addPasskeyPending,
    newPasskeyName,
    setNewPasskeyName,
  } = useAddPasskey();

  const {
    closeDeleteDialog,
    deleteAction,
    deleteFailed,
    deleteTarget,
    requestDelete,
  } = useDeletePasskey();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Fingerprint aria-hidden="true" size={16} />
        パスキー
      </h2>
      <div
        className={css({
          color: "textSecondary",
          fontSize: "meta",
          mt: "sm",
        })}
      >
        パスキーは端末の生体認証やセキュリティキーでサインインする手段です。
      </div>

      <PasskeyRows
        lastPasskeyLocked={lastPasskeyLocked}
        onRenameDone={clearRename}
        onRequestDelete={requestDelete}
        onStartRename={startRename}
        passkeys={passkeyList}
        renamingId={renamingId}
      />

      {lastPasskeyLocked && (
        <Note>
          パスワードサインインが無効なので、最後のパスキーは削除できません。先にパスキーを追加するか、パスワードサインインを有効にしてください。
        </Note>
      )}

      <div className={passkeyAdd}>
        <TextField
          aria-label="パスキーに付ける名前"
          className={css({ flex: 1, minWidth: 0 })}
          name="newPasskeyName"
          onChange={setNewPasskeyName}
          placeholder="パスキーに付ける名前（任意）"
          value={newPasskeyName}
        />
        <Button
          isDisabled={addPasskeyPending}
          onPress={addPasskey}
          size="sm"
          variant="subtle"
        >
          <Plus aria-hidden="true" size={13} />
          パスキーを追加
        </Button>
      </div>

      {addPasskeyFailed && (
        <ErrorBanner className={errorSpacing}>
          パスキーを登録できませんでした
        </ErrorBanner>
      )}
      <ConfirmDialog
        action={deleteAction}
        confirmLabel="削除"
        description="このパスキーは使えなくなります。この操作は取り消せません。"
        error={
          deleteFailed ? "削除に失敗しました。もう一度お試しください。" : null
        }
        icon={<Trash2 aria-hidden="true" size={18} />}
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのは行のボタンが持つ */
          if (!open) {
            closeDeleteDialog();
          }
        }}
        title={
          deleteTarget === null
            ? ""
            : `「${deleteTarget.name}」を削除しますか？`
        }
        variant="danger"
      />
    </div>
  );
};

const PasskeyRows = ({
  lastPasskeyLocked,
  onRenameDone,
  onRequestDelete,
  onStartRename,
  passkeys,
  renamingId,
}: {
  lastPasskeyLocked: boolean;
  onRenameDone: () => void;
  onRequestDelete: (target: { id: string; name: string }) => void;
  onStartRename: (id: string) => void;
  passkeys: ReturnType<typeof usePasskeys>["passkeyList"];
  renamingId: string | null;
}) => {
  if (passkeys.length === 0) {
    return <Note>まだ登録されていません。</Note>;
  }

  return passkeys.map((passkey) => (
    <PasskeyRow
      isRenaming={renamingId === passkey.id}
      key={passkey.id}
      locked={lastPasskeyLocked}
      onRenameDone={onRenameDone}
      onRequestDelete={() => {
        onRequestDelete({ id: passkey.id, name: passkey.name ?? "パスキー" });
      }}
      onStartRename={() => {
        onStartRename(passkey.id);
      }}
      passkey={passkey}
    />
  ));
};
