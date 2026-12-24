import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { BrandMark } from ".";

describe("BrandMark", () => {
  test("指定した大きさで描き、読み上げには出さない", async () => {
    const screen = await render(<BrandMark size={26} />);

    const svg = screen.container.querySelector("svg");

    expect(svg?.getAttribute("width")).toBe("26");
    expect(svg?.getAttribute("height")).toBe("26");
    // 名前は隣のアプリ名が持つので、マーク自体は飾り扱い。
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });
});
