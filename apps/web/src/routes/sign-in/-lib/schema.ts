import * as v from "valibot";

export const signInFormSchema = v.pipe(
  v.object({
    username: v.pipe(
      v.string(),
      v.trim(),
      v.minLength(3, "ユーザー名は3文字以上で入力してください。"),
      v.maxLength(30, "ユーザー名は30文字以内で入力してください。"),
      v.regex(
        /^[a-zA-Z0-9_.]+$/u,
        "ユーザー名は英数字と「_」「.」で入力してください。"
      )
    ),
    password: v.pipe(
      v.string(),
      v.minLength(1, "パスワードを入力してください。"),
      v.maxLength(128)
    ),
  }),
  v.brand("SignInFormSchema")
);

export type SignInFormSchema = v.InferOutput<typeof signInFormSchema>;
