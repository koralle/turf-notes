import {
  createFileRoute,
  useCanGoBack,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { memoIdOf } from "@turf-notes/domain";
import { ConfirmDialog, MobileHeader } from "@turf-notes/ui";
import { Trash2 } from "lucide-react";

import { MissingMemo, ReadError } from "../../../../components/query-fallbacks";
import { MobileSearchButton } from "../../../../features/search";
import { isMissing } from "../../../../rpc/client";
import { memoQuery } from "../../../../rpc/queries";
import { MemoActions } from "./-components/memo-actions";
import { MemoDetail } from "./-components/memo-detail";
import { useMemoDelete } from "./-hooks/use-memo-delete";

export const Route = createFileRoute("/_authenticated/memos/$memoId/")({
  loader: async ({ context, params }) => {
    const id = memoIdOf(params.memoId);

    // uuid でない id は問い合わせない（API は入力不正として弾くので「無い」として扱う）。
    if (id === null) {
      return { heading: null, missing: true };
    }

    try {
      const memo = await context.queryClient.query(memoQuery(id));

      return { heading: memo.heading, missing: false };
    } catch (error) {
      // 「無い」は取得の失敗ではないので、画面に出す data として返す（SSR でも同じ見た目になる）。
      if (isMissing(error)) {
        return { heading: null, missing: true };
      }

      throw error;
    }
  },
  // タイトルは取得できた見出し。取れなかったときは画面の種類だけを出す。
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.heading ?? "メモ"} · Turf Notes` }],
  }),
  errorComponent: ReadError,
  component: MemoDetailPage,
});

function MemoDetailPage() {
  const { missing } = Route.useLoaderData();
  const { memoId } = Route.useParams();
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const {
    deleteAction,
    deleteDialogOpen,
    isDeleteError,
    onDeleteDialogOpenChange,
    requestDelete,
  } = useMemoDelete(memoId);

  if (missing) {
    return <MissingMemo />;
  }

  return (
    <>
      <MobileHeader
        action={<MemoActions memoId={memoId} onDeleteRequest={requestDelete} />}
        onBack={() => {
          if (canGoBack) {
            router.history.back();
          } else {
            void navigate({ to: "/" });
          }
        }}
        search={<MobileSearchButton />}
        title="メモ"
      />
      <MemoDetail memoId={memoId} onDeleteRequest={requestDelete} />
      <ConfirmDialog
        action={deleteAction}
        confirmLabel="削除"
        description="削除したメモは元に戻せません。"
        error={
          isDeleteError ? "削除に失敗しました。もう一度お試しください。" : null
        }
        icon={<Trash2 aria-hidden="true" size={18} />}
        isOpen={deleteDialogOpen}
        onOpenChange={onDeleteDialogOpenChange}
        title="このメモを削除しますか？"
        variant="danger"
      />
    </>
  );
}
