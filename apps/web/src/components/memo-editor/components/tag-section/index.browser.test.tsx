import { QueryClientProvider } from "@tanstack/react-query";
import type { TagId } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { TagSection } from ".";
import { createAppQueryClient } from "../../../../rpc/query-client";
import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import { tagLimitMessage } from "../../lib/validation";
import type { MemoDraftErrors } from "../../lib/validation";

const newTagField = () => page.getByLabelText("新しいタグ名");

/** 選択と下書きタグは親が持つので、テストでは useState で受ける。 */
const Harness = ({ errors }: { errors: MemoDraftErrors }) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>([]);
  const [pendingTags, setPendingTags] = useState<PendingTag[]>([]);

  return (
    <TagSection
      errors={errors}
      inputId="new-tag"
      onAdd={(id) => {
        setSelectedIds((prev) => addTagId(prev, id));
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => addPendingTagIfNew(prev, tag));
      }}
      onRemove={(id) => {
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

const renderSection = async (errors: MemoDraftErrors = {}) =>
  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <Harness errors={errors} />
    </QueryClientProvider>
  );

/** タグのチップは `display: contents` のセルの中に居るので、DOM で数える。 */
const chipCount = () => document.querySelectorAll('[role="row"]').length;

/** チップの × も `display: contents` のセルの中に居るので、DOM で引く。 */
const removeButtonOf = (name: string) => {
  const button = document.querySelector<HTMLElement>(
    `[aria-label="${name} を外す"]`
  );

  if (button === null) {
    throw new Error(`${name} を外すボタンがありません`);
  }

  return button;
};

describe("TagSection", () => {
  test("候補のタグを押すとチップとして積まれ、外すボタンが付く", async () => {
    await renderSection();

    await userEvent.click(page.getByRole("button", { name: "ソダシ" }));

    expect(
      document.querySelector('[aria-label="ソダシ を外す"]')
    ).not.toBeNull();
    expect(chipCount()).toBe(1);
  });

  test("打ち込んだタグは Enter で下書きに積まれ、入力欄は空に戻る", async () => {
    await renderSection();

    await userEvent.type(newTagField(), "イクイノックス{Enter}");

    await expect.element(newTagField()).toHaveValue("");
    expect(chipCount()).toBe(1);
  });

  test("IME の変換確定の Enter では積まない", async () => {
    await renderSection();

    await userEvent.type(newTagField(), "いくいのっくす");

    const input = newTagField().element();

    if (!(input instanceof HTMLInputElement)) {
      throw new TypeError("新しいタグ名の入力欄ではありません");
    }

    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        isComposing: true,
        key: "Enter",
      })
    );

    await expect.element(newTagField()).toHaveValue("いくいのっくす");
    expect(chipCount()).toBe(0);
  });

  test("32文字を超えるタグ名は追加せず、理由をその場に出す", async () => {
    await renderSection();

    await userEvent.type(newTagField(), `${"あ".repeat(33)}{Enter}`);

    await expect
      .element(page.getByText("タグ名は32文字までです"))
      .toBeVisible();
    expect(chipCount()).toBe(0);
  });

  test("上限に達したときは理由を出す", async () => {
    await renderSection({ tags: tagLimitMessage });

    await expect.element(page.getByText(tagLimitMessage)).toBeVisible();
  });

  test("保存済みタグの × を押すと外れ、候補に戻る", async () => {
    await renderSection();

    await userEvent.click(page.getByRole("button", { name: "ソダシ" }));
    expect(chipCount()).toBe(1);

    await userEvent.click(removeButtonOf("ソダシ"));

    expect(chipCount()).toBe(0);
    await expect
      .element(page.getByRole("button", { name: "ソダシ" }))
      .toBeVisible();
  });

  test("打ち込んだタグの × を押すと、下書きから外れる", async () => {
    await renderSection();

    await userEvent.type(newTagField(), "イクイノックス{Enter}");
    expect(chipCount()).toBe(1);

    await userEvent.click(removeButtonOf("イクイノックス"));

    expect(chipCount()).toBe(0);
  });
});
