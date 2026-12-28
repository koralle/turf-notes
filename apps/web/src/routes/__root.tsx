import "../index.css";
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import {
  themeColorDark,
  themeColorLight,
  themeStorageKey,
  useTheme,
} from "../hooks/use-theme";

/**
 * 配色は `.dark` クラス1つで切り替える（`prefers-color-scheme` とは併用しない）。
 * サーバーは OS の設定も localStorage も知らないので、ハイドレートを待たずに
 * 初回描画の前にクラスを決める必要がある。useEffect に置くと、ライトで描かれてから暗転する。
 *
 * 選んだ外観（ライト／ダーク／システム）は設定画面が localStorage に置く。
 * 同じ処理が `useTheme`（src/hooks/use-theme.ts）にもあるので、片方だけ直さないこと。
 */
const applyColorScheme = `(() => {
  let stored = null;
  try {
    stored = localStorage.getItem(${JSON.stringify(themeStorageKey)});
  } catch {
    // 保存が使えない環境では端末の設定に従う（ここで投げると配色が決まらない）。
  }
  const dark = stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? ${JSON.stringify(themeColorDark)} : ${JSON.stringify(themeColorLight)});
})();`;

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  shellComponent: RootDocument,
});

/**
 * 端末の外観の変化を全ルートで追うためだけの器（何も描かない）。
 * `useTheme` の購読は、フックを呼んだ画面が開いている間しか生きない。
 */
const ThemeSync = () => {
  useTheme();

  return null;
};

export function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // 配色は下のスクリプトがハイドレート前に html と theme-color へ書く。
    // サーバーの値と食い違うのは意図どおりなので、属性の差分だけ黙らせる。
    <html lang="ja" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
          name="viewport"
        />
        {/* OS の文字サイズ設定を rem に反映する（未対応ブラウザは既定サイズのまま）。 */}
        <meta content="scale" name="text-scale" />
        {/* CSS 変数を受けないので、スクリプトが .dark に合わせて書き換える。 */}
        <meta
          content={themeColorLight}
          name="theme-color"
          suppressHydrationWarning
        />
        {/* 初回描画の前に配色を決める。ハイドレート後では遅い。 */}
        <script>{applyColorScheme}</script>
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" />
        <title>Turf Notes</title>
        <meta
          content="競馬についてのメモを書き溜める個人用アプリ。"
          name="description"
        />
        <HeadContent />
      </head>
      <body>
        <ThemeSync />
        {children}
        <Scripts />
      </body>
    </html>
  );
}
