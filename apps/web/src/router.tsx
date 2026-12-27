import { HotkeysProvider, detectPlatform } from "@tanstack/react-hotkeys";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  Link,
  createRouter as createTanStackRouter,
} from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { LoadFailed } from "@turf-notes/ui";
import { Home } from "lucide-react";
import { css } from "styled-system/css";

import { actionLink } from "./lib/action-link";
import { routeTree } from "./routeTree.gen";
import {
  createRouterQueryClient,
  shouldDehydrateSuccess,
} from "./rpc/query-client";

const notFound = css({
  color: "textSecondary",
  fontSize: "ui",
  p: "4xl",
  textAlign: "center",
});

/** ルートに一致しなかったときの表示。既定の `<p>Not Found</p>` だけだと行き止まりになる。 */
const NotFound = () => (
  <div className={notFound}>
    ページが見つかりません。{" "}
    <Link className={actionLink} to="/">
      <Home aria-hidden="true" size={13} />
      ホームへ戻る
    </Link>
  </div>
);

/**
 * loader が投げたときの表示。既定は英語の "Something went wrong!" で、
 * この画面は API の障害で出るので、日本語で何が起きたかと再試行を出す。
 * 再試行はページを開き直す（`reset` は beforeLoad の失敗をやり直さず、無反応になる）。
 */
/* v8 ignore next -- @preserve 再読み込みはブラウザのページ遷移そのもので、テストの iframe では押せない */
const reloadPage = () => {
  window.location.reload();
};

const RouteLoadFailed = () => <LoadFailed onRetry={reloadPage} />;

export const getRouter = () => {
  const queryClient = createRouterQueryClient(import.meta.env.SSR, () => {
    void leaveForSignIn();
  });

  // 検索のショートカット表記は `useShortcutLabel` が SSR では空にしてハイドレート後に
  // 実機の表記へ切り替えるので、サーバー側で linux になっても食い違わない。
  // provider に platform を渡さないとライブラリがサーバー描画で warning を出す。
  const hotkeysDefaultOptions = { platform: detectPlatform() };

  const router = createTanStackRouter({
    context: { queryClient },
    defaultErrorComponent: RouteLoadFailed,
    defaultNotFoundComponent: NotFound,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // 画面スクロールはウィンドウではなく `#main-content`（シェルのスクロール領域）で起きる。
    // 戻る遷移で位置を戻すには、スクロール復元先をその要素に指定する必要がある。
    scrollRestoration: true,
    scrollToTopSelectors: ["#main-content"],
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <HotkeysProvider defaultOptions={hotkeysDefaultOptions}>
          {children}
        </HotkeysProvider>
      </QueryClientProvider>
    ),
    routeTree,
  });

  // 失敗したクエリはクライアントへ渡さない。エラーは直列化されると `code` が消えるので、
  // 画面は「見つかりません」と「読み込みに失敗」を区別できなくなる。代わりにクライアントで
  // 取り直す（一時的な障害ならここで戻る）。
  setupRouterSsrQueryIntegration({
    dehydrateOptions: {
      shouldDehydrateQuery: shouldDehydrateSuccess,
    },
    queryClient,
    router,
  });

  /**
   * セッションが切れたときの退出。編集中の未保存ガード（`useBlocker`）を通すため、
   * ハード遷移ではなく router に遷移させる。離れたあとにキャッシュを捨てる。
   */
  async function leaveForSignIn() {
    try {
      await router.navigate({ to: "/sign-in" });
      queryClient.clear();
    } catch {
      // 遷移できなくても、編集画面の未保存ガードが「編集を続ける」を選ばせている。
    }
  }

  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
