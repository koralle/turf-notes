import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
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
          <span>保存しました</span>
          <span>{targetMemoId}</span>
        </div>
      );
    },
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/memos/new"] }),
    routeTree: rootRoute.addChildren([homeRoute, editorRoute, detailRoute]),
  });

  return await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};
