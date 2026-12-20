import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { LoadFailed } from "./load-failed";

describe("LoadFailed", () => {
  test("失敗を alert で知らせ、再試行の入口を出す", async () => {
    const screen = await render(<LoadFailed onRetry={() => {}} />);

    await expect.element(screen.getByRole("alert")).toBeVisible();
    await expect
      .element(screen.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: "もう一度読み込む" }))
      .toBeVisible();
  });

  test("「もう一度読み込む」で onRetry を呼ぶ", async () => {
    const onRetry = vi.fn<() => void>();

    const screen = await render(<LoadFailed onRetry={onRetry} />);

    await userEvent.click(
      screen.getByRole("button", { name: "もう一度読み込む" })
    );

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
