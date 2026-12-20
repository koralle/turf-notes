import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";

import { LoadMore } from ".";

describe("LoadMore", () => {
  test("「もっと見る」ボタンを押すと次のページを取りに行く", async () => {
    const onClick = vi.fn<() => void>();

    const screen = await render(<LoadMore onClick={onClick} />);

    await userEvent.click(screen.getByRole("button", { name: "もっと見る" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  test("キーボードの Enter でも発火する", async () => {
    const onClick = vi.fn<() => void>();

    const screen = await render(<LoadMore onClick={onClick} />);

    screen.getByRole("button", { name: "もっと見る" }).element().focus();
    await userEvent.keyboard("{Enter}");

    expect(onClick).toHaveBeenCalledOnce();
  });
});
