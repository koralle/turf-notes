import { beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MobileHeader } from ".";

describe("MobileHeader", () => {
  // スマートフォン用のヘッダー。既定の viewport に頼らず、幅を明示する。
  // （runner の既定は 414x896 だが、切り替えのテストが後続へ漏れないようにする）
  beforeEach(async () => {
    await page.viewport(390, 844);
  });

  test("BrandMark の左に置いたアイコンボタンを表示し、押せる", async () => {
    const onBack = vi.fn<() => void>();

    const screen = await render(
      <MobileHeader
        leading={
          <button aria-label="戻る" onClick={onBack} type="button">
            戻る
          </button>
        }
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "戻る" }));

    expect(onBack).toHaveBeenCalledOnce();
    await expect.element(screen.getByText("Turf Notes")).toBeVisible();
  });

  test("右側に渡したコンポーネントを表示する", async () => {
    const screen = await render(
      <MobileHeader
        trailing={
          <>
            <button type="button">検索</button>
            <button type="button">保存</button>
          </>
        }
      />
    );

    await expect
      .element(screen.getByRole("button", { name: "検索" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: "保存" }))
      .toBeVisible();
  });

  test("どちらも渡さないとき、ブランドだけを表示する", async () => {
    const screen = await render(<MobileHeader />);

    await expect.element(screen.getByText("Turf Notes")).toBeVisible();
    expect(screen.getByRole("button").elements()).toHaveLength(0);
  });

  test("brand を渡すと、既定のブランドの代わりに表示する", async () => {
    const screen = await render(
      <MobileHeader brand={<a href="/">ホームへ</a>} />
    );

    await expect
      .element(screen.getByRole("link", { name: "ホームへ" }))
      .toBeVisible();
    expect(screen.container.textContent).not.toContain("Turf Notes");
  });
});
