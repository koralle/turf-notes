import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  useCanGoBack,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { memoIdOf } from "@turf-notes/domain";
import {
  buttonClass,
  ConfirmDialog,
  Markdown,
  Menu,
  MenuItem,
  MobileHeader,
  TagChip,
} from "@turf-notes/ui";
import { ArrowLeft, ArrowRight, Link2, Pencil, Trash2 } from "lucide-react";
import { ViewTransition, useState } from "react";
import { css, cx } from "styled-system/css";

import { MissingMemo, ReadError } from "../../../components/query-fallbacks";
import { RaceBadgeLink } from "../../../features/race/race-badge";
import { client, isMissing, orpc } from "../../../rpc/client";
import { memoQuery } from "../../../rpc/queries";

export const Route = createFileRoute("/_app/memos/$memoId")({
  loader: async ({ context, params }) => {
    const id = memoIdOf(params.memoId);

    // uuid でない id は問い合わせない（API は入力不正として弾くので「無い」として扱う）。
    if (id === null) {
      return { missing: true };
    }

    try {
      await context.queryClient.query(memoQuery(id));
    } catch (error) {
      // 「無い」は取得の失敗ではないので、画面に出す data として返す（SSR でも同じ見た目になる）。
      if (isMissing(error)) {
        return { missing: true };
      }

      throw error;
    }

    return { missing: false };
  },
  errorComponent: ReadError,
  component: MemoDetailPage,
});

const wrap = css({
  // コンテナはカードの外側に置く（要素は自分自身をクエリできない）。
  // カードの 4xl 余白はこの列の幅で決まる。
  container: "pane / inline-size",
  // 読む面は measure で止め、余った幅は左右の余白に分ける（右に寄せない）。
  maxW: "measurePadded",
  mx: "auto",
  w: "100%",
  pb: {
    base: "calc(var(--spacing-3xl) + env(safe-area-inset-bottom))",
    md: "4xl",
  },
  pt: "pageTop",
  px: "page",
});

const card = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "16px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  // 余白は画面ではなく、このカードが置かれた列の幅で決める
  // （サイドバーの有無で同じ幅でも余白が変わらないように）。
  // md では戻りリンクが上に来て間隔を持つので、カード側の余白は落とす。
  mt: { base: "xl", md: "0" },
  py: { base: "2xl", "@pane/row": "4xl" },
  px: { base: "xl", "@pane/row": "4xl" },
});

/**
 * 一覧への戻り。見た目（触れる高さ・フォーカスリング含む）は buttonClass に寄せ、
 * ここでは表示ブレークポイントと余白だけ足す。
 * モバイルは MobileHeader の戻るが同じ行き先を持つので出さない。
 */
const backLink = css({
  _hover: { bg: "surfaceSubtle" },
  display: { base: "none", md: "inline-flex" },
  mb: "xl",
});

const titleRow = css({
  alignItems: "flex-start",
  display: "flex",
  gap: "lg",
});

const h1 = css({
  flex: 1,
  fontSize: "pageTitleLarge",
  m: 0,
  minWidth: 0,
  textStyle: "heading",
});

/** デスクトップではカードのタイトル行右、モバイルではヘッダーに同じ並びを出す。 */
const cardActions = css({
  display: { base: "none", md: "flex" },
  // 横向きスマホではヘッダーの操作群に切り替える（同じ並びが二重に出ないように）。
  _shortTouch: { "&&": { display: "none" } },
  flexShrink: 0,
});

const meta = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "md",
  mt: { base: "lg", md: "lg" },
});

const bodyText = css({
  mt: { base: "xl", md: "3xl" },
});

const section = css({ mt: { base: "3xl", md: "4xl" } });

const sectionLabel = css({
  alignItems: "center",
  color: "fgMuted",
  display: "flex",
  fontSize: "0.78125rem",
  fontWeight: 600,
  gap: "sm",
  letterSpacing: "0.02em",
  mb: "md",
});

const refIcon = css({ flexShrink: 0 });

const refLink = css({
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: { base: "1px", md: "0" },
  color: "accent",
  display: "flex",
  fontSize: "0.8125rem",
  gap: "sm",
  py: { base: "lg", md: "xs" },
});

/** 編集と削除は「…」にまとめる。ヘッダーとカードで同じ組を共有する。 */
const MemoActions = ({
  memoId,
  onDeleteRequest,
}: {
  memoId: string;
  onDeleteRequest: () => void;
}) => {
  const navigate = useNavigate();

  return (
    <Menu
      label="その他の操作"
      onAction={(id) => {
        if (id === "edit") {
          void navigate({ params: { memoId }, to: "/memos/$memoId/edit" });

          return;
        }

        if (id === "delete") {
          onDeleteRequest();
        }
      }}
    >
      <MenuItem id="edit" textValue="編集">
        <Pencil aria-hidden="true" size={15} />
        編集
      </MenuItem>
      <MenuItem danger id="delete" textValue="削除">
        <Trash2 aria-hidden="true" size={15} />
        削除
      </MenuItem>
    </Menu>
  );
};

function MemoDetailPage() {
  const { missing } = Route.useLoaderData();
  const { memoId } = Route.useParams();
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const queryClient = useQueryClient();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const remove = useMutation({
    mutationFn: async () => await client.memos.delete({ id: memoId }),
    onSuccess: async () => {
      setDeleteDialogOpen(false);
      // 先に画面を離れる。表示中にキャッシュを捨てると、この画面が消したメモを
      // 取り直して 404 になる（React の use() もエラーになる）。
      await navigate({ to: "/" });
      // 削除したメモはもう取れないので、無効化ではなく捨てる（取り直すと 404 になる）。
      queryClient.removeQueries({ queryKey: orpc.memos.key() });
      // タグの件数はタグ一覧・サイドバーが出している。
      await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
    },
  });

  if (missing) {
    return <MissingMemo />;
  }

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const deleteAction = async () => {
    try {
      await remove.mutateAsync();
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  const requestDelete = () => {
    // 前回の失敗表示を持ち越さない。
    remove.reset();
    setDeleteDialogOpen(true);
  };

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
        title="メモ"
      />
      <MemoDetail memoId={memoId} onDeleteRequest={requestDelete} />
      <ConfirmDialog
        action={deleteAction}
        confirmLabel="削除"
        description="削除したメモは元に戻せません。"
        error={
          remove.isError ? "削除に失敗しました。もう一度お試しください。" : null
        }
        icon={<Trash2 aria-hidden="true" size={18} />}
        isOpen={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="このメモを削除しますか？"
        variant="danger"
      />
    </>
  );
}

const MemoDetail = ({
  memoId,
  onDeleteRequest,
}: {
  memoId: string;
  onDeleteRequest: () => void;
}) => {
  const memo = useSuspenseQuery(memoQuery(memoId));

  const item = memo.data;

  return (
    <div className={wrap}>
      <Link
        className={cx(
          buttonClass({ size: "md", variant: "outline" }),
          backLink
        )}
        to="/"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        メモ一覧に戻る
      </Link>
      <div className={card}>
        <div className={titleRow}>
          <ViewTransition
            default="none"
            name={`memo-title-${item.id}`}
            share="auto"
          >
            <h1 className={h1}>{item.heading}</h1>
          </ViewTransition>
          <div className={cardActions}>
            <MemoActions memoId={memoId} onDeleteRequest={onDeleteRequest} />
          </div>
        </div>

        <div className={meta}>
          {item.race === null ? null : <RaceBadgeLink race={item.race} />}
          {item.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag} />
          ))}
        </div>

        <div className={bodyText}>
          <Markdown source={item.body} />
        </div>

        {item.links.length === 0 ? null : (
          <div className={section}>
            <div className={sectionLabel}>
              <Link2 aria-hidden="true" size={12} />
              参照しているメモ
            </div>
            {item.links.map((link) => (
              <Link
                className={refLink}
                key={link.id}
                params={{ memoId: link.id }}
                to="/memos/$memoId"
              >
                <ArrowRight aria-hidden="true" className={refIcon} size={13} />
                {link.heading}
              </Link>
            ))}
          </div>
        )}

        {item.backlinks.length === 0 ? null : (
          <div className={section}>
            <div className={sectionLabel}>
              <Link2 aria-hidden="true" size={12} />
              このメモを参照しているメモ
            </div>
            {item.backlinks.map((link) => (
              <Link
                className={refLink}
                key={link.id}
                params={{ memoId: link.id }}
                to="/memos/$memoId"
              >
                <ArrowLeft aria-hidden="true" className={refIcon} size={13} />
                {link.heading}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
