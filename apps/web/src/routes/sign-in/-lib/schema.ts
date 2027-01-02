import { isValidUsername } from "@turf-notes/domain";
import * as v from "valibot";

export const signInFormSchema = v.pipe(
  v.object({
    username: v.pipe(
      v.string(),
      v.trim(),
      v.check(
        isValidUsername,
        "ユーザー名は3〜30文字の英数字と「_」「.」で入力してください。"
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
