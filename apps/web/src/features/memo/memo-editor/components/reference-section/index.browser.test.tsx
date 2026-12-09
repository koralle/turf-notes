import { QueryClientProvider } from "@tanstack/react-query";
import type { MemoRef } from "@turf-notes/api-contract/schemas";
import { linkLimitMessage } from "@turf-notes/ui-react";
import type { MemoDraftErrors } from "@turf-notes/ui-react";
import { useState } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { ReferenceSection } from ".";
import { createAppQueryClient } from "../../../../../rpc/query-client";

/** 候補に出る見出し（mocks/rpc の既定のメモ一覧）。 */
const candidateHeading = "ソダシは道中で力みが出た";

/** 参照は親が持つので、テストでは useState で受ける。 */
const Harness = ({ errors }: { errors: MemoDraftErrors }) => {
  const [links, setLinks] = useState<MemoRef[]>([]);

  return (
    <ReferenceSection
      errors={errors}
      inputId="ref-query"
      links={links}
      memoId={undefined}
      onAdd={(link) => {
        setLinks((prev) => [...prev, link]);
      }}
      onRemove={(id) => {
        setLinks((prev) => prev.filter((link) => link.id !== id));
      }}
    />
  );
};

const renderSection = async (errors: MemoDraftErrors = {}) =>
  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <Harness errors={errors} />
    </QueryClientProvider>
  );

const searchField = () => page.getByLabelText("参照するメモを検索");

/** 検索して候補を 1 つ参照に積む。 */
const addCandidate = async () => {
  await userEvent.type(searchField(), "秋");

  const candidate = page.getByRole("button", {
    name: new RegExp(candidateHeading, "u"),
  });

  await expect.element(candidate).toBeVisible();
  await userEvent.click(candidate);
};

describe("ReferenceSection", () => {
  test("検索語を打つと候補が出て、押すと参照に並び、検索欄は空に戻る", async () => {
    await renderSection();

    await addCandidate();

    await expect.element(searchField()).toHaveValue("");
    await expect
      .element(page.getByRole("button", { name: `${candidateHeading} を外す` }))
      .toBeVisible();
  });

  test("参照の × を押すと参照から外れる", async () => {
    await renderSection();

    await addCandidate();

    await userEvent.click(
      page.getByRole("button", { name: `${candidateHeading} を外す` })
    );

    expect(
      document.querySelector(`[aria-label="${candidateHeading} を外す"]`)
    ).toBeNull();
  });

  test("上限に達したときは理由を出す", async () => {
    await renderSection({ links: linkLimitMessage });

    await expect.element(page.getByText(linkLimitMessage)).toBeVisible();
  });
});
