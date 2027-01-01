import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { memoId } from "@turf-notes/domain";
import type { MemoPayload } from "@turf-notes/ui";
import { useRef, useState } from "react";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { useSaveMemo } from ".";
import { mockImpl, rpcMockHandler } from "../../../../../mocks/rpc";
import { createAppQueryClient } from "../../../../../rpc/query-client";

const payload: MemoPayload = {
  body: "本文テスト",
  linkIds: [],
  race: null,
  tagIds: [],
  title: "タイトルテスト",
};

/** 保存成功後の処理（onSaved）が1回だけ失敗する状況をcallbackで作る。 */
const Probe = () => {
  const savedCalls = useRef(0);
  const [displayCalls, setDisplayCalls] = useState(0);

  const save = useSaveMemo({
    memo: undefined,
    onSaved: () => {
      savedCalls.current += 1;
      setDisplayCalls(savedCalls.current);

      if (savedCalls.current === 1) {
        throw new Error("saved hook failed");
      }
    },
    pendingTags: [],
  });

  return (
    <div>
      <button
        onClick={() => {
          void save.submitAction(payload);
        }}
        type="button"
      >
        保存する
      </button>
      <p>{save.saveErrorMessage ?? "エラーなし"}</p>
      <p>savedCalls:{displayCalls}</p>
    </div>
  );
};

describe("useSaveMemo", () => {
  test("保存後の処理に失敗しても失敗表示にならず、再押下で二重作成しない", async () => {
    let createCalls = 0;

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => {
            createCalls += 1;

            return { id: memoId("01a175cd-b61e-7992-8d03-54303f56c699") };
          }),
        },
      })
    );

    const rootRoute = createRootRoute();

    const probeRoute = createRoute({
      component: Probe,
      getParentRoute: () => rootRoute,
      path: "/",
    });

    const savedRoute = createRoute({
      component: () => <div>保存完了ページ</div>,
      getParentRoute: () => rootRoute,
      path: "/memos/$memoId/saved",
      validateSearch: (search: { created?: unknown }) =>
        search.created === true || search.created === "true"
          ? { created: true }
          : {},
    });

    const router = createRouter({
      history: createMemoryHistory({ initialEntries: ["/"] }),
      routeTree: rootRoute.addChildren([probeRoute, savedRoute]),
    });

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "保存する" }));
    await expect.element(page.getByText("savedCalls:1")).toBeVisible();

    await expect.element(page.getByText("エラーなし")).toBeVisible();
    expect(createCalls).toBe(1);

    await userEvent.click(page.getByRole("button", { name: "保存する" }));

    await expect.element(page.getByText("保存完了ページ")).toBeVisible();
    expect(router.state.location.pathname).toBe(
      `/memos/${memoId("01a175cd-b61e-7992-8d03-54303f56c699")}/saved`
    );
    expect({ ...router.state.location.search }).toStrictEqual({
      created: true,
    });
    expect(createCalls).toBe(1);
  });
});
