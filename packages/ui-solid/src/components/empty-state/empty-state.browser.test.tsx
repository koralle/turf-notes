import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-solid";

import { EmptyState } from ".";

describe("EmptyState", () => {
  test("渡した文言をそのまま出す", async () => {
    const screen = render(() => (
      <EmptyState>このレースのメモはまだありません。</EmptyState>
    ));

    await expect
      .element(screen.getByText("このレースのメモはまだありません。"))
      .toBeVisible();
  });
});
