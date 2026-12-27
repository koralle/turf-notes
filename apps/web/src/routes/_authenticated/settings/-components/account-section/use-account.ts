import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { authClient } from "../../../../../features/auth/auth-client";
import { meQuery } from "../../../../../rpc/queries";

export const useAccount = () => {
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

  return {
    email: me.data?.email,
    isSigningOut: signOut.isPending,
    name: me.data?.name,
    signOut: () => {
      signOut.mutate();
    },
  };
};
