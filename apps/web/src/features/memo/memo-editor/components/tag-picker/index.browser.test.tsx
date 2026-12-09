import { QueryClientProvider } from "@tanstack/react-query";
import { tagId } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "@turf-notes/ui-react";
import type { PendingTag } from "@turf-notes/ui-react";
import { useState } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { TagPicker } from ".";
import { createAppQueryClient } from "../../../../../rpc/query-client";

const search = () => page.getByLabelText("タグを検索");

const row = (name: string) =>
  page.getByRole("checkbox", { name: new RegExp(name, "u") });

/** チェックボックス本体は visually hidden なので、行のラベル（名前）を押す。 */
const toggle = (name: string) => page.getByText(name, { exact: true });

const noPending: PendingTag[] = [];
const noSelected: TagId[] = [];

/** 付いているタグと下書きは親が持つので、テストでは useState で受ける。 */
const Harness = ({
  initialPending = noPending,
  initialSelected = noSelected,
}: {
  initialPending?: PendingTag[];
  initialSelected?: TagId[];
}) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>(initialSelected);
  const [pendingTags, setPendingTags] = useState<PendingTag[]>(initialPending);
  const [kind, setKind] = useState<TagKind>("theme");

  return (
    <TagPicker
      kind={kind}
      onAddExisting={(tag) => {
        setSelectedIds((prev) => addTagId(prev, tag.id));
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => addPendingTagIfNew(prev, tag));
      }}
      onKindChange={setKind}
      onRemoveExisting={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => removePendingTagAt(prev, index));
      }}
      pendingTags={pendingTags}
      selectedIds={selectedIds}
    />
  );
};

const renderPicker = async (props?: Parameters<typeof Harness>[0]) =>
  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <Harness {...props} />
    </QueryClientProvider>
  );

describe("TagPicker", () => {
  test("開くと既存タグを並べ、付いているタグを上に出す", async () => {
    await renderPicker({ initialSelected: [tagId(1)] });

    await expect.element(row("ソダシ")).toBeChecked();
    await expect.element(row("武豊")).not.toBeChecked();

    // 付いているタグが先頭（mocks/rpc の既定は ソダシ・武豊・展開 の順）。
    await expect
      .element(page.getByRole("checkbox").first())
      .toHaveAccessibleName(/ソダシ/u);
  });

  test("打ち込むと一致するタグだけを残す", async () => {
    await renderPicker();

    await userEvent.type(search(), "ソ");

    await expect.element(row("ソダシ")).toBeVisible();
    expect(page.getByRole("checkbox", { name: /武豊/u }).query()).toBeNull();
  });

  test("一致するタグが無いときだけ新規作成の行を出す", async () => {
    await renderPicker();

    expect(page.getByRole("button", { name: /を作成/u }).query()).toBeNull();

    await userEvent.type(search(), "ソダシ");
    expect(page.getByRole("button", { name: /を作成/u }).query()).toBeNull();

    await userEvent.type(search(), "は");
    await expect
      .element(page.getByRole("button", { name: /『ソダシは』を作成/u }))
      .toBeVisible();
  });

  test("新規作成するとチェック済みで並び、入力欄は空に戻る", async () => {
    await renderPicker();

    await userEvent.type(search(), "イクイノックス");
    await userEvent.click(page.getByRole("button", { name: /を作成/u }));

    await expect.element(search()).toHaveValue("");
    await expect.element(row("イクイノックス")).toBeChecked();
  });

  test("Enter でも新規作成できる", async () => {
    await renderPicker();

    await userEvent.type(search(), "イクイノックス{Enter}");

    await expect.element(row("イクイノックス")).toBeChecked();
  });

  test("作ったタグのチェックを外すと下書きから消える", async () => {
    await renderPicker();
    await userEvent.type(search(), "イクイノックス{Enter}");

    await userEvent.click(toggle("イクイノックス"));

    expect(
      page.getByRole("checkbox", { name: /イクイノックス/u }).query()
    ).toBeNull();
  });

  test("32文字を超える名前は作らず、理由をその場に出す", async () => {
    await renderPicker();

    await userEvent.type(search(), "あ".repeat(33));

    await expect
      .element(page.getByText("タグ名は32文字までです"))
      .toBeVisible();
    expect(page.getByRole("button", { name: /を作成/u }).query()).toBeNull();
  });
});
