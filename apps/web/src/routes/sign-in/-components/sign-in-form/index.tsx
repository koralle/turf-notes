import { useForm } from "@conform-to/react/future";
import { Button, ErrorBanner, TextField } from "@turf-notes/ui";
import { Lock } from "lucide-react";
import { useTransition } from "react";
import { css } from "styled-system/css";

import { useSignIn } from "../../-hooks/use-sign-in";
import type { SignInFormSchema } from "../../-lib/schema";
import { signInFormSchema } from "../../-lib/schema";

const bannerSpacing = css({ mt: "xl" });

const buttonSpacing = css({ mt: "xl", w: "100%" });

interface SignInFormProps {
  onSignIn: (value: SignInFormSchema) => Promise<void>;
  onSuccessSignIn: () => Promise<void>;
}

export const SignInForm = ({ onSignIn, onSuccessSignIn }: SignInFormProps) => {
  const label = "パスワードでサインイン";

  const {
    signInAction,
    isPending: mutationPending,
    error,
  } = useSignIn({
    onSignIn,
    onSuccess: onSuccessSignIn,
  });

  // 送信の保留はフォーム単位で持つ。
  const [isSubmitting, startSubmit] = useTransition();
  const isPending = isSubmitting || mutationPending;

  const { form, fields } = useForm(signInFormSchema, {
    shouldValidate: "onBlur",
    onSubmit: (event, { value }) => {
      event.preventDefault();
      startSubmit(async () => {
        await signInAction(value);
      });
    },
  });

  return (
    <form {...form.props}>
      {error === null ? null : (
        <ErrorBanner className={bannerSpacing}>{error}</ErrorBanner>
      )}

      <TextField
        ariaDescribedBy={fields.email.ariaDescribedBy}
        ariaInvalid={fields.email.ariaInvalid}
        autoComplete="username"
        className={css({ mt: "xl" })}
        error={fields.email.errors}
        errorId={fields.email.errorId}
        id={fields.email.id}
        inputMode="email"
        label="メールアドレス"
        name={fields.email.name}
        required
        spellCheck={false}
        type="email"
      />

      <TextField
        ariaDescribedBy={fields.password.ariaDescribedBy}
        ariaInvalid={fields.password.ariaInvalid}
        autoComplete="current-password"
        className={css({ mt: "lg" })}
        error={fields.password.errors}
        errorId={fields.password.errorId}
        id={fields.password.id}
        label="パスワード"
        name={fields.password.name}
        required
        spellCheck={false}
        type="password"
      />

      <Button
        // 保留に入ると RAC がボタン名を assertive で読み上げるので、名前を進行中の文言に差し替える。
        aria-label={isPending ? `${label}しています` : label}
        className={buttonSpacing}
        isPending={isPending}
        size="lg"
        type="submit"
      >
        <Lock aria-hidden="true" size={16} />
        {label}
      </Button>
    </form>
  );
};
