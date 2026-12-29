import { queryOptions } from "@tanstack/react-query";

import { FRESH_FOR } from "../../rpc/queries";

/**
 * パスキーは Better Auth のクライアントから読む（oRPC の外）。
 * `src/rpc/queries.ts` に混ぜると、サイドバーが読む共通チャンクに Better Auth が入る。
 * クライアント自体も設定画面を開くまで読み込まない（entry に載せない）。
 */
export const passkeysQuery = queryOptions({
  queryFn: async () => {
    const { authClient } = await import("./auth-client");

    return await authClient.passkey.listUserPasskeys();
  },
  queryKey: ["passkeys"],
  staleTime: FRESH_FOR,
});
