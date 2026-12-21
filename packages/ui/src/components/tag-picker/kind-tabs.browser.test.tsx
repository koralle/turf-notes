import { tagId } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { addTagId, removeTagId } from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import type { TagPickerTag } from "./core";
import { TagPickerKindTabsCore } from "./kind-tabs";

const allTags: TagPickerTag[] = [
  { id: tagId(1), kind: "horse", name: "ソダシ" },
  { id: tagId(3), kind: "theme", name: "展開" },
];

const Harness = () => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>([]);
  const [pendingTags, setPendingTags] = useState<PendingTag[]>([]);
  const [kind, setKind] = useState<TagKind>("theme");

  return (
    <TagPickerKindTabsCore
      allTags={allTags}
      kind={kind}
      onAddExisting={(tag) => {
        setSelectedIds((prev) => addTagId(prev, tag.id));
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => [...prev, tag]);
      }}
      onKindChange={setKind}
      onRemoveExisting={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => prev.filter((_, i) => i !== index));
      }}
      pendingTags={pendingTags}
      selectedIds={selectedIds}
    />
  );
};

describe("TagPickerKindTabsCore", () => {
  test("既定の主題だけを出し、馬タブで馬だけに切り替わる", async () => {
    await render(<Harness />);

    await expect
      .element(page.getByRole("checkbox", { name: /展開/u }))
      .toBeVisible();
    expect(page.getByRole("checkbox", { name: /ソダシ/u }).query()).toBeNull();

    await userEvent.click(page.getByRole("button", { name: "馬" }));

    await expect
      .element(page.getByRole("checkbox", { name: /ソダシ/u }))
      .toBeVisible();
    expect(page.getByRole("checkbox", { name: /展開/u }).query()).toBeNull();
  });
});
