import { expect } from "vite-plus/test";

/** トークンの計算値を実際に解決して返す。色のリテラルをテストに書かないため。 */
export const colorOf = (token: string): string => {
  const probe = document.createElement("div");
  probe.style.backgroundColor = `var(--colors-${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).backgroundColor;
  probe.remove();
  expect(value).not.toBe("");

  return value;
};

/**
 * 同じ色かどうかを、文字列ではなく 1px に塗った画素で比べる。
 * ブラウザは計算値の書式を文脈しだいで `oklch(...)` にも `oklab(...)` にも変えるので、
 * 文字列の一致で比べると環境によって落ちる（CI の UI package で実際に起きた）。
 */
export const pixelOf = (color: string): string => {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");

  if (context === null) {
    throw new Error("2D canvas is unavailable");
  }

  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);

  return [...context.getImageData(0, 0, 1, 1).data].join(",");
};

export const expectSameColor = (actual: string, token: string): void => {
  expect(pixelOf(actual)).toBe(pixelOf(colorOf(token)));
};

/**
 * 塗りボタンが下向き（既定の `to bottom`）の 2 色グラデーションで、上から
 * topToken → bottomToken の順に置かれているかを画素比較で確認する。
 * ブラウザの計算値では `to bottom` は省略されて先頭が色になる。
 */
export const expectGradientFill = (
  element: Element,
  topToken: string,
  bottomToken: string
): void => {
  const image = getComputedStyle(element).backgroundImage;
  expect(image.startsWith("linear-gradient(")).toBe(true);
  expect(image).not.toContain("var(");

  const inner = image.slice("linear-gradient(".length, -1);
  const firstArg = inner.split(",")[0]?.trim() ?? "";
  expect(
    firstArg === "to bottom" ||
      firstArg.startsWith("oklch") ||
      firstArg.startsWith("rgb") ||
      firstArg.startsWith("#")
  ).toBe(true);

  const stops =
    inner.match(/(?:oklch|oklab|rgb|rgba)\([^)]+\)|#[0-9a-fA-F]+/gu) ?? [];

  expect(stops).toHaveLength(2);

  expect(pixelOf(stops[0] ?? "")).toBe(pixelOf(colorOf(topToken)));
  expect(pixelOf(stops[1] ?? "")).toBe(pixelOf(colorOf(bottomToken)));
};
