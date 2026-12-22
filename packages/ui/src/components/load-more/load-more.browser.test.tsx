import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { LoadMore } from ".";

describe("LoadMore", () => {
  test("「もっと見る」ボタンを押すと次のページを取りに行く", async () => {
    const action = vi.fn<() => Promise<void>>();

    const screen = await render(<LoadMore action={action} />);

    await userEvent.click(screen.getByRole("button", { name: "もっと見る" }));

    expect(action).toHaveBeenCalledOnce();
  });

  test("キーボードの Enter でも発火する", async () => {
    const action = vi.fn<() => Promise<void>>();

    const screen = await render(<LoadMore action={action} />);

    screen.getByRole("button", { name: "もっと見る" }).element().focus();
    await userEvent.keyboard("{Enter}");

    expect(action).toHaveBeenCalledOnce();
  });

  test("action が終わるまで保留が続き、連打しても1回だけ呼ばれる", async () => {
    let calls = 0;

    const deferred = Promise.withResolvers<boolean>();

    const action = async () => {
      calls += 1;
      await deferred.promise;
    };

    const screen = await render(<LoadMore action={action} />);

    await userEvent.click(screen.getByRole("button", { name: "もっと見る" }));

    const pendingButton = screen.getByRole("button", {
      name: /読み込み中/u,
    });

    await expect.element(pendingButton).toHaveAttribute("data-pending", "true");
    expect(calls).toBe(1);

    deferred.resolve(true);

    await expect
      .element(screen.getByRole("button", { name: "もっと見る" }))
      .toBeVisible();
  });

  test("action が失敗しても保留が解け、もう一度押せる", async () => {
    let calls = 0;

    const action = async (): Promise<void> => {
      calls += 1;
      await Promise.resolve();

      if (calls === 1) {
        throw new Error("失敗");
      }
    };

    const screen = await render(<LoadMore action={action} />);

    await userEvent.click(screen.getByRole("button", { name: "もっと見る" }));
    await expect
      .element(screen.getByRole("button", { name: "もっと見る" }))
      .toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "もっと見る" }));

    expect(calls).toBe(2);
  });
});
