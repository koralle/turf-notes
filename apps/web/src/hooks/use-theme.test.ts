import { describe, expect, test } from "vite-plus/test";

import { parseThemePreference } from "./use-theme";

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
