import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { Kbd } from ".";

describe("Kbd", () => {
  test("キー表記として出す", async () => {
    const screen = await render(<Kbd>Enter</Kbd>);

    await expect.element(screen.getByText("Enter")).toBeVisible();
    expect(screen.getByText("Enter").element().tagName).toBe("KBD");
  });

  test("ショートカット表記も同じ要素で出せる", async () => {
    const screen = await render(<Kbd variant="shortcut">⌘ K</Kbd>);

    await expect.element(screen.getByText("⌘ K")).toBeVisible();
    expect(screen.getByText("⌘ K").element().tagName).toBe("KBD");
  });
});
