import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { canSetPasswordSignIn } from "@turf-notes/domain";
import {
  Button,
  ConfirmDialog,
  ErrorBanner,
  SegmentedControl,
  TextField,
} from "@turf-notes/ui";
import {
  Database,
  Download,
  Fingerprint,
  Lock,
  LogOut,
  Palette,
  Pencil,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useState, useTransition } from "react";
import { css } from "styled-system/css";

import { authClient } from "../../../features/auth/auth-client";
import { passkeysQuery } from "../../../features/auth/queries";
import { parseThemePreference, useTheme } from "../../../hooks/use-theme";
import { client, errorCode, orpc } from "../../../rpc/client";
import { authMethodsQuery, meQuery } from "../../../rpc/queries";

export const Route = createFileRoute("/_authenticated/settings/")({
  loader: async ({ context }) => {
    // 画面ごとに出すセクションが違うので、両方を温めてから描く。
    // 片方がコケても設定画面は出す（各セクションは既定値で描ける。エラーはキャッシュに残る）。
    try {
      await Promise.all([
        context.queryClient.query(passkeysQuery),
        context.queryClient.query(authMethodsQuery),
      ]);
    } catch {
      // ここでは投げない。
    }
  },
  head: () => ({ meta: [{ title: "設定 · Turf Notes" }] }),
  component: SettingsPage,
});

const wrap = css({
  // サイドバーが出る幅（= PC 並みに広い）のときだけ列を絞る。タブバー側では横幅いっぱいに使う。
  _sidebar: { maxWidth: "640px" },
  px: "page",
  py: { base: "2xl", md: "4xl" },
});

const section = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "16px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  mt: { base: "xl", md: "xl" },
  p: { base: "xl", md: "3xl" },
});

const sectionTitle = css({
  "& > svg": { color: "textSecondary", flexShrink: 0 },
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  fontSize: "prose",
  gap: "sm",
  m: "0",
  textStyle: "heading",
});

const row = css({
  alignItems: { base: "stretch", md: "center" },
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  gap: { base: "xs", md: "lg" },
  py: "lg",
});

const muted = css({ color: "textSecondary", fontSize: "meta" });
const errorSpacing = css({ mt: "md" });

const accountRow = css({
  alignItems: { base: "stretch", md: "center" },
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  gap: "lg",
  mt: "md",
});

const passkeyActions = css({
  alignItems: "center",
  display: "flex",
  gap: { base: "lg", md: "lg" },
});

const renameInput = css({ flex: 1, minWidth: 0 });

const passkeyAdd = css({
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  gap: "sm",
  mt: "xl",
});

const formatDate = (value: Date | string): string => {
  const ms =
    value instanceof Date ? value.getTime() : new Date(value).getTime();

  if (Number.isNaN(ms)) {
    return "";
  }

  return new Date(ms).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
};

const AccountSection = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useQuery(meQuery);

  const signOut = useMutation({
    mutationFn: async () => await authClient.signOut(),
    onSuccess: async () => {
      // 先に画面を離れる。キャッシュを消すと画面が読み直し、認証なしで 401 になる。
      await navigate({ to: "/sign-in" });
      // サインアウト後に前のユーザーのキャッシュが残らないようにする
      queryClient.clear();
    },
  });

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <User aria-hidden="true" size={16} />
        アカウント
      </h2>
      <div className={accountRow}>
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={css({ fontSize: "ui" })}>{me.data?.name ?? "…"}</div>
          <div className={muted}>{me.data?.email ?? ""}</div>
        </div>
        <Button
          className={css({
            // 押せるボタンなので、区切り線ではなく 3:1 を満たす borderDefault。
            borderColor: "borderDefault",
            borderRadius: "7px",
            borderStyle: "solid",
            borderWidth: "1px",
            flexShrink: 0,
            w: { base: "100%", md: "auto" },
          })}
          isDisabled={signOut.isPending}
          onPress={() => {
            signOut.mutate();
          }}
          size="sm"
          variant="danger"
        >
          <LogOut aria-hidden="true" size={13} />
          サインアウト
        </Button>
      </div>
    </div>
  );
};

const PasskeySection = () => {
  const queryClient = useQueryClient();
  const [newPasskeyName, setNewPasskeyName] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const passkeys = useQuery(passkeysQuery);
  const methods = useQuery(authMethodsQuery);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: passkeysQuery.queryKey });
    await queryClient.invalidateQueries({ queryKey: orpc.auth.methods.key() });
  };

  const addPasskey = useMutation({
    mutationFn: async () => {
      const result = await authClient.passkey.addPasskey(
        newPasskeyName.trim() === "" ? {} : { name: newPasskeyName.trim() }
      );

      // Better Auth は失敗を返り値で返すので、他の mutation と同じく例外に揃える。
      if (result.error !== null && result.error !== undefined) {
        throw new Error("passkey-add-failed");
      }

      return result;
    },
    onSuccess: async () => {
      setNewPasskeyName("");
      await refresh();
    },
  });

  const deletePasskey = useMutation({
    mutationFn: async (id: string) =>
      await authClient.passkey.deletePasskey({ id }),
    onSuccess: async () => {
      setDeleteTarget(null);
      await refresh();
    },
  });

  const renamePasskey = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) =>
      await authClient.passkey.updatePasskey({ id, name }),
    onSuccess: async () => {
      setRenamingId(null);
      await refresh();
    },
  });

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const deletePasskeyAction = async () => {
    /* v8 ignore if -- @preserve 確認ダイアログが開いているときだけ呼ばれ、対象は必ずある */
    if (deleteTarget === null) {
      return;
    }

    try {
      await deletePasskey.mutateAsync(deleteTarget.id);
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  const passkeyList = passkeys.data?.data ?? [];

  // パスワードサインインが無効なときに最後の1つを消すと、サインイン手段が無くなる。
  const lastPasskeyLocked =
    passkeyList.length === 1 && methods.data?.passwordSignInEnabled !== true;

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

      {passkeyList.length === 0 ? (
        <div
          className={css({
            color: "textTertiary",
            fontSize: "meta",
            mt: "lg",
          })}
        >
          まだ登録されていません。
        </div>
      ) : (
        passkeyList.map((passkey) => (
          <div className={row} key={passkey.id}>
            {renamingId === passkey.id ? (
              <>
                <TextField
                  aria-label="パスキーの名前"
                  autoFocus
                  className={renameInput}
                  error={
                    renamePasskey.isError
                      ? "名前を変更できませんでした"
                      : undefined
                  }
                  name="passkeyName"
                  onChange={(value) => {
                    setRenameValue(value);

                    if (renamePasskey.isError) {
                      renamePasskey.reset();
                    }
                  }}
                  value={renameValue}
                />
                <div className={passkeyActions}>
                  <Button
                    onPress={() => {
                      renamePasskey.mutate({
                        id: passkey.id,
                        name: renameValue.trim(),
                      });
                    }}
                    isDisabled={
                      renameValue.trim() === "" || renamePasskey.isPending
                    }
                    size="sm"
                    variant="subtle"
                  >
                    <Save aria-hidden="true" size={13} />
                    保存
                  </Button>
                  <Button
                    onPress={() => {
                      setRenamingId(null);
                    }}
                    size="sm"
                    variant="ghost"
                  >
                    <X aria-hidden="true" size={13} />
                    やめる
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className={css({ flex: 1, minWidth: 0 })}>
                  <div className={css({ fontSize: "ui" })}>
                    {passkey.name ?? "パスキー"}
                  </div>
                  <div
                    className={css({
                      color: "textTertiary",
                      fontSize: "meta",
                    })}
                  >
                    {formatDate(passkey.createdAt)} 登録
                    {passkey.backedUp ? " ・ バックアップ済み" : ""}
                  </div>
                </div>
                <div className={passkeyActions}>
                  <Button
                    onPress={() => {
                      setRenamingId(passkey.id);
                      setRenameValue(passkey.name ?? "");
                    }}
                    size="sm"
                    variant="subtle"
                  >
                    <Pencil aria-hidden="true" size={13} />
                    名前を変更
                  </Button>
                  <Button
                    isDisabled={lastPasskeyLocked}
                    onPress={() => {
                      deletePasskey.reset();
                      setDeleteTarget({
                        id: passkey.id,
                        name: passkey.name ?? "パスキー",
                      });
                    }}
                    size="sm"
                    variant="danger"
                  >
                    <Trash2 aria-hidden="true" size={13} />
                    削除
                  </Button>
                </div>
              </>
            )}
          </div>
        ))
      )}

      {lastPasskeyLocked ? (
        <div
          className={css({
            color: "textTertiary",
            fontSize: "meta",
            mt: "lg",
          })}
        >
          パスワードサインインが無効なので、最後のパスキーは削除できません。先にパスキーを追加するか、パスワードサインインを有効にしてください。
        </div>
      ) : null}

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
          isDisabled={addPasskey.isPending}
          onPress={() => {
            addPasskey.mutate();
          }}
          size="sm"
          variant="subtle"
        >
          <Plus aria-hidden="true" size={13} />
          パスキーを追加
        </Button>
      </div>

      {addPasskey.isError ? (
        <ErrorBanner className={errorSpacing}>
          パスキーを登録できませんでした
        </ErrorBanner>
      ) : null}
      <ConfirmDialog
        action={deletePasskeyAction}
        confirmLabel="削除"
        description="このパスキーは使えなくなります。この操作は取り消せません。"
        error={
          deletePasskey.isError
            ? "削除に失敗しました。もう一度お試しください。"
            : null
        }
        icon={<Trash2 aria-hidden="true" size={18} />}
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのは行のボタンが持つ */
          if (!open) {
            setDeleteTarget(null);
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

const PasswordSection = () => {
  const queryClient = useQueryClient();
  const methods = useQuery(authMethodsQuery);
  // 無効化にはパスキーが要るので、同じキャッシュを読んで登録有無を見る。
  const passkeys = useQuery(passkeysQuery);

  const togglePassword = useMutation({
    mutationFn: async (enabled: boolean) =>
      await client.settings.setPasswordSignIn({ enabled }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: passkeysQuery.queryKey });
      await queryClient.invalidateQueries({
        queryKey: orpc.auth.methods.key(),
      });
    },
  });

  const hasPasskey = (passkeys.data?.data ?? []).length > 0;
  const passwordEnabled = methods.data?.passwordSignInEnabled ?? true;
  const toggleErrorCode = errorCode(togglePassword.error);
  // パスキーを登録し直したら「パスキーが無い」を理由にしたエラーは成り立たない。
  const staleNoPasskeyError = toggleErrorCode === "no-passkey" && hasPasskey;

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Lock aria-hidden="true" size={16} />
        パスワードサインイン
      </h2>
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          gap: "lg",
          mt: "lg",
        })}
      >
        <div className={css({ flex: 1 })}>
          <div className={css({ fontSize: "ui" })}>
            {passwordEnabled ? "有効" : "無効"}
          </div>
          <div className={muted}>
            無効にすると、パスキーだけがサインイン手段になります。
            {hasPasskey ? "" : "先にパスキーを登録してください。"}
          </div>
        </div>
        <Button
          isDisabled={
            !canSetPasswordSignIn({
              hasPasskey,
              nextEnabled: !passwordEnabled,
            }) || togglePassword.isPending
          }
          onPress={() => {
            togglePassword.mutate(!passwordEnabled);
          }}
          size="sm"
          variant="subtle"
        >
          {passwordEnabled ? "無効にする" : "有効にする"}
        </Button>
      </div>
      <div
        className={css({
          color: "textTertiary",
          fontSize: "meta",
          mt: "lg",
        })}
      >
        パスキーを全部失った場合は、サーバー上で
        <code> pnpm --filter @turf-notes/api enable-password </code>
        を実行すると戻せます。
      </div>
      {togglePassword.isError && !staleNoPasskeyError ? (
        <ErrorBanner className={errorSpacing}>
          {toggleErrorCode === "no-passkey"
            ? "パスキーを1つ登録するまで、パスワードサインインは無効化できません"
            : "設定を保存できませんでした"}
        </ErrorBanner>
      ) : null}
    </div>
  );
};

const themeOptions = [
  { id: "light", label: "ライト" },
  { id: "dark", label: "ダーク" },
  { id: "system", label: "システム" },
];

const ThemeSection = () => {
  const { preference, setPreference } = useTheme();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Palette aria-hidden="true" size={16} />
        外観
      </h2>
      {/* ほかのセクションと同じ「左に説明・右に操作」の行にする。 */}
      <div className={accountRow}>
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={muted}>「システム」は端末の設定に従います。</div>
        </div>
        <SegmentedControl
          label="外観"
          onChange={(value) => {
            // 帯の値は文字列なので、知っている3つ以外は通さない。
            setPreference(parseThemePreference(value));
          }}
          options={themeOptions}
          value={preference}
        />
      </div>
    </div>
  );
};

const DataSection = () => {
  const [isExporting, startExport] = useTransition();
  const [exportFailed, setExportFailed] = useState(false);

  // サーバーの状態を変えないので mutation ではない。保留状態だけ React に任せる。
  const exportAll = () => {
    setExportFailed(false);
    startExport(async () => {
      try {
        const data = await client.exportAll();

        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.download = `turf-notes-${new Date().toISOString().slice(0, 10)}.json`;
        anchor.href = url;
        anchor.click();
        URL.revokeObjectURL(url);
      } catch {
        setExportFailed(true);
      }
    });
  };

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Database aria-hidden="true" size={16} />
        データ
      </h2>
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          gap: "lg",
          mt: "lg",
        })}
      >
        <div className={css({ flex: 1 })}>
          <div className={css({ fontSize: "ui" })}>JSON エクスポート</div>
          <div className={muted}>
            メモ・タグ・参照をすべて1つのファイルに書き出します。
          </div>
        </div>
        <Button
          isDisabled={isExporting}
          onPress={exportAll}
          size="sm"
          variant="subtle"
        >
          <Download aria-hidden="true" size={13} />
          エクスポート
        </Button>
      </div>
      {exportFailed ? (
        <ErrorBanner className={errorSpacing}>
          エクスポートに失敗しました
        </ErrorBanner>
      ) : null}
    </div>
  );
};

export function SettingsPage() {
  return (
    <div className={wrap}>
      <h1
        className={css({
          fontSize: "display",
          m: 0,
          textStyle: "heading",
        })}
      >
        設定
      </h1>
      <AccountSection />
      <ThemeSection />
      <PasskeySection />
      <PasswordSection />
      <DataSection />
    </div>
  );
}
