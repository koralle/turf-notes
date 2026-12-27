import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { ReferenceSection } from ".";
import {
  mockImpl,
  page2Memo,
  rpcMockHandler,
  sodashiMemo,
} from "../../../../../mocks/rpc";
import { memoSearchListQuery } from "../../../../../rpc/queries";
import { createAppQueryClient } from "../../../../../rpc/query-client";

/** 候補に出る見出し（mocks/rpc の既定のメモ一覧）。 */
const candidateHeading = "ソダシは道中で力みが出た";

/**
 * ここだけが器（useDebouncedValue + memoSearchListQuery）の担当。
 * 殻の振る舞い（一覧・外す・上限・エラー）はパッケージ側のテストが見る。
 */
describe("ReferenceSection（器）", () => {
  test("検索語を打つと debounce して候補を取りに行き、殻に渡す", async () => {
    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <ReferenceSection
          errors={{}}
          inputId="ref-query"
          links={[]}
          memoId={undefined}
          onAdd={() => {}}
          onRemove={() => {}}
        />
      </QueryClientProvider>
    );

    await userEvent.type(page.getByLabelText("参照するメモを検索"), "秋");

    await expect
      .element(
        page.getByRole("button", { name: new RegExp(candidateHeading, "u") })
      )
      .toBeVisible();
  });

  test("取得に失敗したあと検索語を変えると再試行する", async () => {
    const failed = Promise.withResolvers<undefined>();
    const queryClient = createAppQueryClient();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) => {
            if (input.q === "失敗") {
              failed.resolve(undefined);
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    await render(
      <QueryClientProvider client={queryClient}>
        <ReferenceSection
          errors={{}}
          inputId="ref-query"
          links={[]}
          memoId={undefined}
          onAdd={() => {}}
          onRemove={() => {}}
        />
      </QueryClientProvider>
    );

    const input = page.getByLabelText("参照するメモを検索");

    await userEvent.type(input, "失敗");
    await failed.promise;
    await expect
      .poll(
        () =>
          queryClient.getQueryState(memoSearchListQuery("失敗").queryKey)
            ?.status
      )
      .toBe("error");

    await userEvent.type(input, "ソダシ");

    await expect
      .element(
        page.getByRole("button", { name: new RegExp(candidateHeading, "u") })
      )
      .toBeVisible();
  });

  test("検索語を変えても前の候補を残し、入力欄のフォーカスを保つ", async () => {
    const pending = Promise.withResolvers<undefined>();
    const started = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input }) => {
            if (input.q === "ソ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            started.resolve(undefined);
            await pending.promise;

            return { items: [page2Memo], nextCursor: null };
          }),
        },
      })
    );

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <ReferenceSection
          errors={{}}
          inputId="ref-query"
          links={[]}
          memoId={undefined}
          onAdd={() => {}}
          onRemove={() => {}}
        />
      </QueryClientProvider>
    );

    const input = page.getByLabelText("参照するメモを検索");

    const first = page.getByRole("button", {
      name: new RegExp(sodashiMemo.heading, "u"),
    });

    await userEvent.type(input, "ソ");
    await expect.element(first).toBeVisible();

    await userEvent.type(input, "ダ");
    await started.promise;

    await expect.element(first).toBeVisible();
    await expect.element(input).toHaveFocus();

    pending.resolve(undefined);

    await expect
      .element(
        page.getByRole("button", { name: new RegExp(page2Memo.heading, "u") })
      )
      .toBeVisible();
  });
});
