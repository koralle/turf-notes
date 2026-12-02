import { test } from "@e2e-dev/web";
import { credentials, expect } from "e2e";

/**
 * e2e の開発ユーザーでサインインし、以後のテストが `session: 'me'` で使い回す状態を保存する。
 * パスキー未登録のユーザーなので、パスワード欄は最初から出ている（`sign-in/route.tsx`）。
 */
test.setup(
  "開発ユーザーでサインインする",
  { sessions: ["me"] },
  async ({ agent, app, browser, session }) => {
    const me = credentials.user("me");

    await app.open("/sign-in");
    await agent.act(
      "メールアドレスに{email}、パスワードに{password}を入れて「パスワードでサインイン」を押し、ホーム画面が表示されるまで進める",
      { params: { email: me.username, password: me.password } }
    );

    await expect(browser).toHaveURL("/");

    await session.save("me");
  }
);
