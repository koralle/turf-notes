import "../index.css";
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

/**
 * 配色は `.dark` クラス1つで切り替える（`prefers-color-scheme` とは併用しない）。
 * サーバーは OS の設定を知らないので、ハイドレートを待たずに初回描画の前に
 * クラスを決める必要がある。useEffect に置くと、ライトで描かれてから暗転する。
 * 保存が無ければ OS の設定に従い、以降は保存値を優先する。
 */
const applyColorScheme = `(() => {
  const saved = localStorage.getItem("theme");
  const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#181713" : "#f3f2ef");
})();`;

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta
          content="width=device-width, initial-scale=1, viewport-fit=cover"
          name="viewport"
        />
        {/* CSS 変数を受けないので、スクリプトが .dark に合わせて書き換える。 */}
        <meta content="#f3f2ef" name="theme-color" />
        {/* 初回描画の前に配色を決める。ハイドレート後では遅い。 */}
        <script>{applyColorScheme}</script>
        <title>Turf Notes</title>
        <meta
          content="競馬についてのメモを書き溜める個人用アプリ。"
          name="description"
        />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
