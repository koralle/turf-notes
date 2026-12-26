import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SearchTrigger } from "./trigger";

const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);

describe("SearchTrigger", () => {
  test("検索ボタンとして出て、押すと onOpen を呼ぶ", async () => {
    const onOpen = vi.fn<() => void>();

    await render(<SearchTrigger onOpen={onOpen} />);

    const button = page.getByRole("button", { name: "検索" });

    await expect.element(button).toBeVisible();
    expect(button.element().getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.element().getAttribute("type")).toBe("button");

    await userEvent.click(button);

    expect(onOpen).toHaveBeenCalledExactlyOnceWith();
  });

  test("ショートカットの表記をプラットフォームに合わせて出し、読み上げからは隠す", async () => {
    await render(<SearchTrigger onOpen={() => {}} />);

    const kbd = page
      .getByRole("button", { name: "検索" })
      .element()
      .querySelector("kbd");

    if (kbd === null) {
      throw new Error("ショートカット表記が見つからない");
    }

    expect(kbd.getAttribute("aria-hidden")).toBe("true");
    expect(kbd.textContent).toBe(isMac ? "⌘ K" : "Ctrl+K");
  });
});
