import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { TagKindIcon } from ".";

describe("TagKindIcon", () => {
  test("種類ごとに読み上げ用の名前を添える（アイコンは名前を持たない）", async () => {
    const screen = await render(
      <>
        <TagKindIcon kind="horse" />
        <TagKindIcon kind="person" />
        <TagKindIcon kind="theme" />
      </>
    );

    // アイコンは意味を持たないので、名前は同じ並びのテキストが担う。
    await expect.element(screen.getByText(/馬/u)).toBeVisible();
    await expect.element(screen.getByText(/人/u)).toBeVisible();
    await expect.element(screen.getByText(/主題/u)).toBeVisible();
  });
});
