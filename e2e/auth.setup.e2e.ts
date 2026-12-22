import { test } from "@e2e-dev/web";
import { credentials, expect } from "e2e";

/**
 * e2e の開発ユーザーでサインインし、以後のテストが `session: 'me'` で使い回す状態を保存する。
 * パスキー未登録のユーザーなので、パスワード欄は最初から出ている（`sign-in/route.tsx`）。
 */
test.setup(
  "開発ユーザーでサインインする",
  { sessions: ["me"] },
  async ({ app, browser, screen, session }) => {
    const me = credentials.user("me");

    await app.open("/sign-in");
    // hydration前に送信するとReactのonSubmitが付いておらず通常のGET送信になってしまうため、
    // ReactがDOMに付随させたプロパティが見えるまで待つ。
    await expect
      .poll(
        async () =>
          await browser.evaluate<boolean>(
            `(() => { const form = document.querySelector("form"); return form !== null && Object.keys(form).some((key) => key.startsWith("__reactFiber$")); })()`
          )
      )
      .toBe(true);
    await screen.getByLabel("メールアドレス").pressSequentially(me.username);
    await screen.getByLabel("パスワード").fill(me.password);
    await screen
      .getByRole("button", "パスワードでサインイン", { visible: true })
      .tap();

    await expect(browser).toHaveURL("/");

    await session.save("me");
  }
);
