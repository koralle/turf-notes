import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { Button } from "@turf-notes/ui";
import { expect } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MemoEditor } from ".";
import { createAppQueryClient } from "../../../rpc/query-client";

export const savedMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c699");

export const modKey = () =>
  /mac/iu.test(navigator.platform || navigator.userAgent) ? "Meta" : "Control";

/**
 * 本文エディタの既存の内容を置き換える。contenteditable への fill は既存の文書を
 * DOM だけ書き換えて ProseMirror の state に載せないことがあるため、全選択してから打つ。
 */
export const replaceBody = async (text: string) => {
  const body = page.getByLabelText("本文");

  await expect.element(body).toBeVisible();
  await userEvent.click(body);
  await userEvent.keyboard(`{${modKey()}>}a{/${modKey()}}`);
  await userEvent.keyboard(text);
  // 画面の応答を1往復待ち、startTransition の state 更新を下書きへ反映させる。
  await expect.element(body).toHaveTextContent(text);
};

const SavedTestPage = () => {
  const location = useLocation();
  const savedId = location.pathname.split("/")[2] ?? "";

  const created = "created" in location.search && location.search.created;

  const navigate = useNavigate();

  return (
    <div>
      <h1>保存しました</h1>
      <span>
        {"保存完了テスト用の表示 "}
        {savedId}
      </span>
      <Button
        onPress={() => {
          void navigate({
            params: { memoId: savedId },
            replace: true,
            to: "/memos/$memoId",
          });
        }}
        type="button"
      >
        メモを見る
      </Button>
      {created ? (
        <Button
          onPress={() => {
            void navigate({ replace: true, to: "/memos/new" });
          }}
          type="button"
        >
          新規メモ
        </Button>
      ) : null}
    </div>
  );
};

export const renderEditor = async (
  memo?: MemoDetail,
  containerWidth?: number
) => {
  const rootRoute = createRootRoute();

  const homeRoute = createRoute({
    component: () => <div>ホーム</div>,
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const editorRoute = createRoute({
    component: () => {
      const editor =
        memo === undefined ? <MemoEditor /> : <MemoEditor memo={memo} />;

      return containerWidth === undefined ? (
        editor
      ) : (
        <div style={{ containerType: "inline-size", width: containerWidth }}>
          {editor}
        </div>
      );
    },
    getParentRoute: () => rootRoute,
    path: "/memos/new",
  });

  // 保存のあとの遷移先。遷移そのものもここで確かめる。
  const detailRoute = createRoute({
    component: () => {
      const { memoId: targetMemoId } = detailRoute.useParams();

      return (
        <div>
          <span>メモ詳細 </span>
          <span>{targetMemoId}</span>
        </div>
      );
    },
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId",
  });

  const savedTestRoute = createRoute({
    component: SavedTestPage,
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId/saved",
    validateSearch: (search: { created?: unknown }) =>
      search.created === true || search.created === "true"
        ? { created: true }
        : {},
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/memos/new"] }),
    routeTree: rootRoute.addChildren([
      homeRoute,
      editorRoute,
      detailRoute,
      savedTestRoute,
    ]),
  });

  const rendered = await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return Object.assign(rendered, { router });
};
