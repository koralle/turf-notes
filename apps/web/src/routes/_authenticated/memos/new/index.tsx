import { createFileRoute } from "@tanstack/react-router";

import { MemoEditor } from "../../../../features/memo/memo-editor";

export const Route = createFileRoute("/_authenticated/memos/new/")({
  component: NewMemoPage,
  head: () => ({ meta: [{ title: "新規メモ · Turf Notes" }] }),
});

function NewMemoPage() {
  return <MemoEditor />;
}
