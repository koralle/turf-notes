import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import { useState } from "react";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { TagDialogs } from "./tag-dialogs";

const tag: TagWithCount = {
  id: tagId(1),
  kind: "horse",
  lastUsedAt: null,
  memoCount: 2,
  name: "ソダシ",
};

const Harness = ({
  deleteOpen = false,
  editOpen = true,
  tag: target = tag,
}: {
  deleteOpen?: boolean;
  editOpen?: boolean;
  tag?: TagWithCount;
}) => {
  const [editing, setEditing] = useState(editOpen);
  const [deleting, setDeleting] = useState(deleteOpen);

  return (
    <TagDialogs
      deleteOpen={deleting}
      editOpen={editing}
      onDeleteOpenChange={setDeleting}
      onEditOpenChange={setEditing}
      tag={target}
    />
  );
};

describe("TagDialogs", () => {
  test("409（tag-name-conflict）のときは名前欄に理由が出て開いたまま直せる", async () => {
    let calls = 0;

    network.use(
      rpcMockHandler({
        tags: {
          update: mockImpl.tags.update.handler(({ errors, input }) => {
            calls += 1;

            if (calls === 1) {
              throw errors["tag-name-conflict"]();
            }

            return { id: input.id, kind: input.kind, name: input.name };
          }),
        },
      })
    );

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page.getByText(
          "同じ名前のタグがすでにあります。別の名前に変えてください。"
        )
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .toBeVisible();

    await page.getByLabelText("名前").fill("別のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .not.toBeInTheDocument();
    expect(calls).toBe(2);
  });

  test("保存が名前の重複以外で失敗したらダイアログに理由を出す", async () => {
    network.use(
      rpcMockHandler({
        tags: {
          update: mockImpl.tags.update.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    await page.getByLabelText("名前").fill("白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByText("保存に失敗しました。もう一度お試しください。"))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .toBeVisible();
  });

  test("削除が失敗したらダイアログに理由を出す", async () => {
    network.use(
      rpcMockHandler({
        tags: {
          delete: mockImpl.tags.delete.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness deleteOpen editOpen={false} />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();
  });

  test("メモが付いていないタグの削除確認は、メモの残り方を伝える", async () => {
    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness
          deleteOpen
          editOpen={false}
          tag={{ ...tag, memoCount: 0, name: "未使用" }}
        />
      </QueryClientProvider>
    );

    await expect
      .element(
        page.getByText(
          "「未使用」を削除してもメモ自体は残ります。この操作は取り消せません。"
        )
      )
      .toBeVisible();
  });
});
