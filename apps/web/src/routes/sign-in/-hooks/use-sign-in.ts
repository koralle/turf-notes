import { useMutation } from "@tanstack/react-query";

interface UseSignInProps<TVariables, TResult> {
  onSignIn: (variables: TVariables) => Promise<TResult>;
  onSuccess: (result: TResult) => Promise<void>;
}

export const useSignIn = <TVariables = void, TResult = void>({
  onSignIn,
  onSuccess,
}: UseSignInProps<TVariables, TResult>) => {
  const mutation = useMutation({
    mutationFn: onSignIn,
    onSuccess,
  });

  // Transition 内で reject させない。理由は mutation.error から出す。
  const signInAction = async (variables: TVariables) => {
    try {
      await mutation.mutateAsync(variables);
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  return {
    error: mutation.error?.message ?? null,
    isPending: mutation.isPending,
    signInAction,
  };
};
