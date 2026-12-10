import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-solid";

import { Loading } from "./loading";

describe("Loading", () => {
  test("読み込み中であることを支援技術に読ませる", async () => {
    const screen = render(() => <Loading />);

    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("読み込み中…");
  });
});
