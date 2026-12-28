import { Button, TextField } from "@turf-notes/ui";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { css } from "styled-system/css";

import { formatDate } from "./format-date";
import { useRenamePasskey } from "./use-rename-passkey";

const row = css({
  alignItems: { base: "stretch", md: "center" },
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  flexWrap: "wrap",
  gap: { base: "xs", md: "lg" },
  py: "lg",
});

const passkeyActions = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: { base: "lg", md: "lg" },
});

const renameInput = css({ flex: 1, minWidth: 0 });

interface Passkey {
  backedUp: boolean;
  createdAt: Date | string;
  id: string;
  name?: string | undefined;
}

interface PasskeyRowProps {
  isRenaming: boolean;
  locked: boolean;
  onRenameDone: () => void;
  onRequestDelete: () => void;
  onStartRename: () => void;
  passkey: Passkey;
}

export const PasskeyRow = ({
  isRenaming,
  locked,
  onRenameDone,
  onRequestDelete,
  onStartRename,
  passkey,
}: PasskeyRowProps) => {
  const rename = useRenamePasskey({ id: passkey.id, onRenameDone });

  if (isRenaming) {
    return (
      <div className={row}>
        <PasskeyRename onCancel={onRenameDone} rename={rename} />
      </div>
    );
  }

  return (
    <div className={row}>
      <PasskeySummary
        locked={locked}
        onRequestDelete={onRequestDelete}
        onStartRename={() => {
          rename.start(passkey.name ?? "");
          onStartRename();
        }}
        passkey={passkey}
      />
    </div>
  );
};

const PasskeyRename = ({
  onCancel,
  rename,
}: {
  onCancel: () => void;
  rename: ReturnType<typeof useRenamePasskey>;
}) => (
  <>
    <TextField
      aria-label="パスキーの名前"
      autoFocus
      className={renameInput}
      error={rename.isError ? "名前を変更できませんでした" : undefined}
      name="passkeyName"
      onChange={(value) => {
        rename.change(value);
      }}
      value={rename.value}
    />
    <div className={passkeyActions}>
      <Button
        isDisabled={!rename.canSave}
        onPress={() => {
          rename.save();
        }}
        size="sm"
        variant="subtle"
      >
        <Save aria-hidden="true" size={13} />
        保存
      </Button>
      <Button onPress={onCancel} size="sm" variant="ghost">
        <X aria-hidden="true" size={13} />
        やめる
      </Button>
    </div>
  </>
);

const PasskeySummary = ({
  locked,
  onRequestDelete,
  onStartRename,
  passkey,
}: {
  locked: boolean;
  onRequestDelete: () => void;
  onStartRename: () => void;
  passkey: Passkey;
}) => (
  <>
    <div className={css({ flex: 1, minWidth: 0 })}>
      <div className={css({ fontSize: "ui" })}>
        {passkey.name ?? "パスキー"}
      </div>
      <div className={css({ color: "textTertiary", fontSize: "meta" })}>
        {formatDate(passkey.createdAt)} 登録
        {passkey.backedUp ? " ・ バックアップ済み" : ""}
      </div>
    </div>
    <div className={passkeyActions}>
      <Button onPress={onStartRename} size="sm" variant="subtle">
        <Pencil aria-hidden="true" size={13} />
        名前を変更
      </Button>
      <Button
        isDisabled={locked}
        onPress={onRequestDelete}
        size="sm"
        variant="danger"
      >
        <Trash2 aria-hidden="true" size={13} />
        削除
      </Button>
    </div>
  </>
);
