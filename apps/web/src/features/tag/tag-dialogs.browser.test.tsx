import { QueryClientProvider } from "@tanstack/react-query";
import { tagId } from "@turf-notes/domain";
import { useState } from "react";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { TagDialogs } from "./tag-dialogs";

const Harness = () => {
  const [editOpen, setEditOpen] = useState(true);

  return (
    <TagDialogs
      deleteOpen={false}
      editOpen={editOpen}
      onDeleteOpenChange={() => {}}
      onEditOpenChange={setEditOpen}
      tag={{
        id: tagId(1),
        kind: "horse",
        lastUsedAt: null,
        memoCount: 2,
        name: "ソダシ",
      }}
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
});
