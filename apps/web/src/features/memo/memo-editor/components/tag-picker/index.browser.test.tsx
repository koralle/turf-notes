import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { TagPicker } from ".";
import { createAppQueryClient } from "../../../../../rpc/query-client";

/**
 * ここだけが器（tagsQuery）の担当。検索・作成・種類の振る舞いは
 * パッケージ側の TagPickerInlineCore のテストが見る。
 */
describe("TagPicker（器）", () => {
  test("取りに行った一覧を検索すると候補が出る", async () => {
    const screen = await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <TagPicker
          kind="theme"
          onAddExisting={() => {}}
          onCreatePending={() => {}}
          onKindChange={() => {}}
          onRemoveExisting={() => {}}
          onRemovePending={() => {}}
          pendingTags={[]}
          selectedIds={[]}
        />
      </QueryClientProvider>
    );

    const search = screen.getByRole("searchbox", {
      name: "タグを検索・追加",
    });

    await expect.element(search).toBeVisible();
    await userEvent.type(search, "ソダシ");

    await expect
      .element(screen.getByRole("button", { name: /ソダシ/u }))
      .toBeVisible();
  });
});
