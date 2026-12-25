import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { memoIdOf } from "@turf-notes/domain";

import {
  MissingMemo,
  ReadError,
} from "../../../../../components/query-fallbacks";
import { MemoEditor } from "../../../../../features/memo/memo-editor";
import { isMissing } from "../../../../../rpc/client";
import { memoQuery } from "../../../../../rpc/queries";

// 詳細ページとは別のルート（詳細ページは Outlet を持たないので子にしない）。
export const Route = createFileRoute("/_authenticated/memos/$memoId/edit/")({
  // 詳細画面から来る場合は既に温まっている。直接開いたときだけ取りに行く。
  loader: async ({ context, params }) => {
    const id = memoIdOf(params.memoId);

    if (id === null) {
      return { missing: true };
    }

    try {
      await context.queryClient.query(memoQuery(id));
    } catch (error) {
      if (isMissing(error)) {
        return { missing: true };
      }

      throw error;
    }

    return { missing: false };
  },
  head: () => ({ meta: [{ title: "メモを編集 · Turf Notes" }] }),
  errorComponent: ReadError,
  component: EditMemoPage,
});

function EditMemoPage() {
  const { missing } = Route.useLoaderData();
  const { memoId } = Route.useParams();

  if (missing) {
    return <MissingMemo />;
  }

  return <EditForm memoId={memoId} />;
}

const EditForm = ({ memoId }: { memoId: string }) => {
  const memo = useSuspenseQuery(memoQuery(memoId));

  return <MemoEditor memo={memo.data} />;
};
