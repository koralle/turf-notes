import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { ReferenceSection } from ".";
import { createAppQueryClient } from "../../../../../rpc/query-client";

/** 候補に出る見出し（mocks/rpc の既定のメモ一覧）。 */
const candidateHeading = "ソダシは道中で力みが出た";

/**
 * ここだけが器（useDebouncedValue + memoRefSearchQuery）の担当。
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
});
