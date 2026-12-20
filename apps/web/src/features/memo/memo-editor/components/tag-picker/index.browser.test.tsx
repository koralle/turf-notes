import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { TagPicker } from ".";
import { defaultTags } from "../../../../../mocks/rpc";
import { createAppQueryClient } from "../../../../../rpc/query-client";

/**
 * ここだけが器（tagsQuery）の担当。検索・作成・種類の振る舞いは
 * パッケージ側の TagPickerCore のテストが見る。
 */
describe("TagPicker（器）", () => {
  test("取りに行った一覧が、そのまま殻の行として並ぶ", async () => {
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

    await expect
      .element(
        screen.getByRole("checkbox", {
          name: /ソダシ/u,
        })
      )
      .toBeVisible();
    expect(screen.getByRole("checkbox").elements()).toHaveLength(
      defaultTags.length
    );
  });
});
