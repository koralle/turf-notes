import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { authClient } from "../../../../../features/auth/auth-client";
import { passkeysQuery } from "../../../../../features/auth/queries";
import { orpc } from "../../../../../rpc/client";

export const useAddPasskey = () => {
  const queryClient = useQueryClient();
  const [newPasskeyName, setNewPasskeyName] = useState("");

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
      await queryClient.invalidateQueries({
        queryKey: passkeysQuery.queryKey,
      });
      await queryClient.invalidateQueries({
        queryKey: orpc.auth.methods.key(),
      });
    },
  });

  return {
    addPasskey: () => {
      addPasskey.mutate();
    },
    addPasskeyFailed: addPasskey.isError,
    addPasskeyPending: addPasskey.isPending,
    newPasskeyName,
    setNewPasskeyName,
  };
};
