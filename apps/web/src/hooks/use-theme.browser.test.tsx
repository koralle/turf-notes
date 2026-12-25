import { afterEach, beforeEach, describe, expect, test } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import {
  themeColorDark,
  themeColorLight,
  themeStorageKey,
  useTheme,
} from "./use-theme";

const Harness = () => {
  const { preference, setPreference } = useTheme();

  return (
    <div>
      <span>{preference}</span>
      <button
        onClick={() => {
          setPreference("dark");
        }}
        type="button"
      >
        ダーク
      </button>
      <button
        onClick={() => {
          setPreference("light");
        }}
        type="button"
      >
        ライト
      </button>
      <button
        onClick={() => {
          setPreference("system");
        }}
        type="button"
      >
        システム
      </button>
    </div>
  );
};

const metaContent = () =>
  document.head
    .querySelector('meta[name="theme-color"]')
    ?.getAttribute("content");

describe("useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");

    // アプリの `__root.tsx` が置いているメタタグを、テストの土台にも1つ置く。
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = themeColorLight;
    document.head.append(meta);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.head.querySelector('meta[name="theme-color"]')?.remove();
  });

  test("選ぶと保存され、クラスと theme-color が変わる", async () => {
    const screen = await render(<Harness />);

    await userEvent.click(screen.getByRole("button", { name: "ダーク" }));

    expect(localStorage.getItem(themeStorageKey)).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(metaContent()).toBe(themeColorDark);
  });

  test("ライトを選ぶとその場で明るくなり、メタタグも戻る", async () => {
    // 初回描画のスクリプトが付けた状態から始める。
    document.documentElement.classList.add("dark");

    const screen = await render(<Harness />);

    await userEvent.click(screen.getByRole("button", { name: "ライト" }));

    expect(localStorage.getItem(themeStorageKey)).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(metaContent()).toBe(themeColorLight);
  });

  test("システムを選ぶと端末の設定を当て直す", async () => {
    document.documentElement.classList.add("dark");

    const screen = await render(<Harness />);

    await userEvent.click(screen.getByRole("button", { name: "システム" }));

    expect(localStorage.getItem(themeStorageKey)).toBe("system");
    expect(document.documentElement.classList.contains("dark")).toBe(
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  test("別タブの変更は storage イベントで反映される", async () => {
    const screen = await render(<Harness />);

    localStorage.setItem(themeStorageKey, "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: themeStorageKey }));

    await expect.element(screen.getByText("dark")).toBeVisible();
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    localStorage.setItem(themeStorageKey, "light");
    window.dispatchEvent(new StorageEvent("storage", { key: null }));

    await expect.element(screen.getByText("light")).toBeVisible();
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // 別のキーのイベントでは変わらない。
    localStorage.setItem(themeStorageKey, "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));

    await expect.element(screen.getByText("light")).toBeVisible();
  });
});
