import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { createAppQueryClient } from "../../../rpc/query-client";
import { SignInForm } from "./sign-in-form";

describe("SignInForm", () => {
  test("送信中にパスワード欄でEnterを連打してもサインインは1回だけ呼ばれる", async () => {
    let calls = 0;

    const deferred = Promise.withResolvers<boolean>();

    const onSignIn = async (): Promise<void> => {
      calls += 1;
      await deferred.promise;
    };

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <SignInForm onSignIn={onSignIn} onSuccessSignIn={async () => {}} />
      </QueryClientProvider>
    );

    await userEvent.type(
      page.getByLabelText("メールアドレス"),
      "me@example.com"
    );
    await userEvent.type(page.getByLabelText("パスワード"), "password123");
    await userEvent.type(page.getByLabelText("パスワード"), "{Enter}{Enter}");

    expect(calls).toBe(1);

    deferred.resolve(true);
  });
});
