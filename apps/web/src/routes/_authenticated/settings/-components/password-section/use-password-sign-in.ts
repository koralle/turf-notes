import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { canSetPasswordSignIn } from "@turf-notes/domain";

import { passkeysQuery } from "../../../../../features/auth/queries";
import { client, errorCode, orpc } from "../../../../../rpc/client";
import { authMethodsQuery } from "../../../../../rpc/queries";

export const usePasswordSignIn = () => {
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
  const code = errorCode(togglePassword.error);
  // パスキーを登録し直したら「パスキーが無い」を理由にしたエラーは成り立たない。
  const staleNoPasskeyError = code === "no-passkey" && hasPasskey;

  return {
    canToggle:
      canSetPasswordSignIn({ hasPasskey, nextEnabled: !passwordEnabled }) &&
      !togglePassword.isPending,
    hasPasskey,
    passwordEnabled,
    toggle: () => {
      togglePassword.mutate(!passwordEnabled);
    },
    toggleErrorCode:
      togglePassword.isError && !staleNoPasskeyError ? code : null,
  };
};
