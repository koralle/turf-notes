import { useCallback, useSyncExternalStore } from "react";

/** 外観の選択。`system` は端末の設定に従う。 */
export type ThemePreference = "light" | "dark" | "system";

/** localStorage のキー。`__root.tsx` の初回描画スクリプトも同じキーを読む。 */
export const themeStorageKey = "turf-notes:theme";

/** `theme-color` に入れる色。CSS 変数はメタタグで使えないので16進で持つ。
 * 値は `bgPage` のライト（sand.10）とダーク（sand.120）の sRGB 表記で、
 * 段を動かしたらここも変える（`palette.test.ts` はこの2つを見ていない）。 */
export const themeColorLight = "#f2f0eb";
export const themeColorDark = "#181713";

/** 未知の値（古い版の残骸・手で書き換えた値）は端末の設定に寄せる。 */
export const parseThemePreference = (raw: string | null): ThemePreference =>
  raw === "light" || raw === "dark" ? raw : "system";

const darkQuery = "(prefers-color-scheme: dark)";

// 同じタブの `useSyncExternalStore` は localStorage の書き換えを拾えないので、
// 書き込み側から知らせる。別タブへは storage イベントが届く。
const changeEvent = "turf-notes:theme-change";

/**
 * 切り替えの一瞬だけ全要素の transition を止める。止めないと、画面中の
 * 色遷移が一斉に走ってスイッチの瞬間だけ全体がにじむ。
 * 色が確定したフレームを 1 つ跨いでから戻す（戻すだけでは遷移は始まらない）。
 */
const withoutTransitions = (apply: () => void) => {
  const style = document.createElement("style");
  style.textContent = "*{transition:none !important}";
  document.head.append(style);
  apply();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      style.remove();
    });
  });
};

/**
 * `.dark` と theme-color を同時に切り替える。同じ処理が `__root.tsx` の初回描画
 * スクリプトにもある（ハイドレート前なので import できない）。片方だけ直さないこと。
 */
const applyTheme = (preference: ThemePreference) => {
  const dark =
    preference === "system"
      ? window.matchMedia(darkQuery).matches
      : preference === "dark";

  document.documentElement.classList.toggle("dark", dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? themeColorDark : themeColorLight);
};

// 保存が使えない環境（Cookie を全て拒否した設定など）でも描画を落とさない。
const readPreference = (): ThemePreference => {
  try {
    return parseThemePreference(localStorage.getItem(themeStorageKey));
  } catch {
    /* v8 ignore next -- @preserve 保存が使えない環境を再現するには Storage を差し替える必要があり、ブラウザテストでは禁じられている */
    return "system";
  }
};

// 「システム」を選んでいる間は、開いたまま OS の外観が変わっても追う。
// shortcut: この追従だけはテストで駆動できない（matchMedia の差し替えは lint で禁止、
// ビューアに colorScheme を変える API も無い）。OS の外観を切り替えて手で確かめる。
/* v8 ignore start -- @preserve shortcut のとおり、matchMedia の change を起こす手段がテストに無い */
const onSystemChange = () => {
  if (readPreference() === "system") {
    withoutTransitions(() => {
      applyTheme("system");
    });
  }
};
/* v8 ignore stop */

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(darkQuery);

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === themeStorageKey) {
      // 別タブの画面も一緒に切り替える（初回描画ではないので、ここで当ててよい）。
      withoutTransitions(() => {
        applyTheme(readPreference());
      });
      onChange();
    }
  };

  query.addEventListener("change", onSystemChange);
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onStorage);

  return () => {
    query.removeEventListener("change", onSystemChange);
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onStorage);
  };
};

// サーバーは OS の設定も localStorage も知らない。初回の `.dark` は
// `__root.tsx` のスクリプトが付けているので、ここで system を返しても描画は揺れない。
const serverPreference = (): ThemePreference => "system";

/**
 * 外観（ライト／ダーク／システム）の選択。色は選んだ瞬間に当てる。
 * `system` の間は OS の設定が変わったときにも追う。
 *
 * 保存値を `useSyncExternalStore` で読むのは、`useState` の初期値にすると
 * サーバーとハイドレーションで食い違うため（lint もこの形を要求する）。
 */
export const useTheme = () => {
  const preference = useSyncExternalStore(
    subscribe,
    readPreference,
    serverPreference
  );

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      localStorage.setItem(themeStorageKey, next);
    } catch {
      // 覚えられない環境では選び直せない。落ちるよりは無反応のほうがまし。
      /* v8 ignore next -- @preserve 保存が使えない環境を再現するには Storage を差し替える必要があり、ブラウザテストでは禁じられている */
      return;
    }

    withoutTransitions(() => {
      applyTheme(next);
    });
    window.dispatchEvent(new Event(changeEvent));
  }, []);

  return { preference, setPreference };
};
