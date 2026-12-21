import { useForm } from "@conform-to/react/future";
import { Button, TextField } from "@turf-notes/ui";
import { Lock } from "lucide-react";
import { css } from "styled-system/css";

import { useSignIn } from "../-hooks/use-sign-in";
import type { SignInFormSchema } from "../-lib/schema";
import { signInFormSchema } from "../-lib/schema";
import { ErrorBanner } from "./error-banner";

const bannerSpacing = css({ mt: "14px" });

const buttonSpacing = css({ mt: "18px", w: "100%" });

interface SignInFormProps {
  onSignIn: (value: SignInFormSchema) => Promise<void>;
  onSuccessSignIn: () => Promise<void>;
}

export const SignInForm = ({ onSignIn, onSuccessSignIn }: SignInFormProps) => {
  const label = "パスワードでサインイン";

  const { signIn, isPending, error } = useSignIn({
    onSignIn,
    onSuccess: onSuccessSignIn,
  });

  const { form, fields } = useForm(signInFormSchema, {
    shouldValidate: "onBlur",
    onSubmit: (event, { value }) => {
      event.preventDefault();
      signIn(value);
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
        className={css({ mt: "14px" })}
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
        className={css({ mt: "12px" })}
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
