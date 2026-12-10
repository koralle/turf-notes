import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-solid";

import { TagKindIcon } from ".";

describe("TagKindIcon", () => {
  test("種類ごとに読み上げ用の名前を添える（アイコンは名前を持たない）", async () => {
    const screen = render(() => (
      <>
        <TagKindIcon kind="horse" />
        <TagKindIcon kind="person" />
        <TagKindIcon kind="theme" />
      </>
    ));

    // アイコンは意味を持たないので、名前は同じ並びのテキストが担う。
    await expect.element(screen.getByText(/馬/u)).toBeVisible();
    await expect.element(screen.getByText(/人/u)).toBeVisible();
    await expect.element(screen.getByText(/主題/u)).toBeVisible();
  });
});
