import "../index.css";
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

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
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
          name="viewport"
        />
        {/* OS の文字サイズ設定を root に反映する（rem / em で組んでいるので
            そのまま追随する。未対応のブラウザは既定の 16px のまま）。 */}
        <meta content="scale" name="text-scale" />
        <meta content="#f4f3ef" name="theme-color" />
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
