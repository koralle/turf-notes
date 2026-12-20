import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { Loading } from "./loading";

describe("Loading", () => {
  test("読み込み中であることを支援技術に読ませる", async () => {
    const screen = await render(<Loading />);

    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("読み込み中…");
  });
});
