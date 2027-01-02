import { afterEach, beforeEach, describe, expect, test } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { useMediaQuery } from ".";

const Probe = () => {
  const matches = useMediaQuery("(min-width: 768px)");

  return <p>{matches ? "wide" : "narrow"}</p>;
};

beforeEach(async () => {
  await page.viewport(390, 844);
});

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("useMediaQuery", () => {
  test("ビューポートの変化に合わせて結果を更新する", async () => {
    await render(<Probe />);

    await expect.element(page.getByText("narrow")).toBeVisible();

    await page.viewport(900, 844);

    await expect.element(page.getByText("wide")).toBeVisible();

    await page.viewport(390, 844);

    await expect.element(page.getByText("narrow")).toBeVisible();
  });
});
