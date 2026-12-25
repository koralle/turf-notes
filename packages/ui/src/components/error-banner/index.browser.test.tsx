import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { ErrorBanner } from ".";

describe("ErrorBanner", () => {
  test("支援技術へ割り込んで読ませる alert として文言を出す", async () => {
    const screen = await render(
      <ErrorBanner>保存に失敗しました。もう一度お試しください。</ErrorBanner>
    );

    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("保存に失敗しました。もう一度お試しください。");
  });

  test("className は既定の見た目に足される（置き換えない）", async () => {
    const screen = await render(
      <ErrorBanner className="custom-spacing">削除に失敗しました。</ErrorBanner>
    );

    const banner = screen.getByRole("alert").element();

    expect(banner.classList.contains("custom-spacing")).toBe(true);
    // 足しただけなので、渡さなかったときの枠も残っている。
    expect(getComputedStyle(banner).borderStyle).toBe("solid");
  });
});
