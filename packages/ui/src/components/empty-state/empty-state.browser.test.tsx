import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { EmptyState } from ".";

describe("EmptyState", () => {
  test("渡した文言をそのまま出す", async () => {
    const screen = await render(
      <EmptyState>このレースのメモはまだありません。</EmptyState>
    );

    await expect
      .element(screen.getByText("このレースのメモはまだありません。"))
      .toBeVisible();
  });
});
