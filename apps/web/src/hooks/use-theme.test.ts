import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { parseThemePreference, useTheme } from "./use-theme";

const Probe = () => {
  const { preference } = useTheme();

  return createElement("span", null, preference);
};

describe("parseThemePreference", () => {
  test("保存された選択はそのまま返す", () => {
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");
  });

  test("未設定・未知の値は system に寄せる", () => {
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("")).toBe("system");
    expect(parseThemePreference("Dark")).toBe("system");
    expect(parseThemePreference("auto")).toBe("system");
  });
});

describe("useTheme のサーバー描画", () => {
  test("サーバーは system を返す", () => {
    expect(renderToStaticMarkup(createElement(Probe))).toContain("system");
  });
});
