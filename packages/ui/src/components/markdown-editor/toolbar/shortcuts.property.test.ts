import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import {
  isApplePlatform,
  isApplePlatformName,
  mod,
  shifted,
  shiftedShortcutFor,
  shortcutModifierFor,
} from "./shortcuts";

const applePlatforms = fc.constantFrom(
  "MacIntel",
  "iPhone",
  "iPad",
  "iPod",
  "macOS"
);

const otherPlatforms = fc.constantFrom(
  "Windows NT 10.0",
  "Linux x86_64",
  "Android 14",
  ""
);

describe("isApplePlatformName", () => {
  test.prop([applePlatforms])(
    "Apple 系のプラットフォーム名を判定する",
    (platform) => {
      expect(isApplePlatformName(platform)).toBe(true);
    }
  );

  test.prop([otherPlatforms])(
    "それ以外のプラットフォーム名は false を返す",
    (platform) => {
      expect(isApplePlatformName(platform)).toBe(false);
    }
  );
});

describe("ショートカット表記", () => {
  test.prop([fc.boolean()])(
    "修飾キーを Apple とそれ以外で切り替える",
    (apple) => {
      expect(shortcutModifierFor(apple)).toBe(apple ? "⌘" : "Ctrl+");
    }
  );

  test.prop([fc.string(), fc.boolean()])(
    "キーをプラットフォームに応じた Shift 表記へ整形する",
    (key, apple) => {
      expect(shiftedShortcutFor(key, apple)).toBe(
        apple ? `⌘⇧${key}` : `Ctrl+Shift+${key}`
      );
    }
  );

  test.prop([fc.string()])("現在のプラットフォームの表記と一致する", (key) => {
    const expectedApple = isApplePlatformName(
      navigator.platform || navigator.userAgent
    );

    expect(isApplePlatform).toBe(expectedApple);
    expect(mod).toBe(shortcutModifierFor(expectedApple));
    expect(shifted(key)).toBe(shiftedShortcutFor(key, expectedApple));
  });
});
