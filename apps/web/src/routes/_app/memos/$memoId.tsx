import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { memoIdOf } from "@turf-notes/domain";
import { Markdown, MobileHeader, TagChip } from "@turf-notes/ui";
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Link2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { css } from "styled-system/css";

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
  maxWidth: "760px",
  pb: { base: "calc(26px + env(safe-area-inset-bottom))", md: "30px" },
  pt: { base: "18px", md: "30px" },
  px: { base: "18px", md: "40px" },
});

const h1 = css({
  fontSize: { base: "19px", md: "22px" },
  m: 0,
  mt: { base: "6px", md: "18px" },
  textStyle: "heading",
});

const meta = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  mt: { base: "10px", md: "12px" },
});

const bodyText = css({
  mt: { base: "18px", md: "24px" },
});

const section = css({ mt: { base: "22px", md: "28px" } });

const sectionLabel = css({
  alignItems: "center",
  color: "fgFaint",
  display: "flex",
  fontSize: "10px",
  gap: "4px",
  letterSpacing: "0.1em",
  mb: "6px",
  textTransform: "uppercase",
});

const refIcon = css({ flexShrink: 0 });

const desktopActions = css({
  alignItems: "center",
  display: { base: "none", md: "flex" },
  gap: "12px",
});

const editAction = css({
  alignItems: "center",
  color: "accent",
  display: "flex",
  fontSize: "13.5px",
  fontWeight: 600,
  gap: "6px",
  h: "44px",
  px: "12px",
});

const refLink = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: { base: "1px", md: "0" },
  color: "accent",
  display: "flex",
  fontSize: "13px",
  gap: "6px",
  py: { base: "10px", md: "4px" },
});

const mobileDanger = css({
  borderTopColor: "border",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: { base: "flex", md: "none" },
  gap: "8px",
  mt: "26px",
  pt: "8px",
});

const dangerButton = css({
  alignItems: "center",
  color: "danger",
  display: "flex",
  fontSize: "13px",
  gap: "6px",
  h: "44px",
});

const cancelButton = css({
  alignItems: "center",
  color: "fgMuted",
  display: "flex",
  fontSize: "13px",
  gap: "5px",
  h: "44px",
});

function MemoDetailPage() {
  const { missing } = Route.useLoaderData();
  const { memoId } = Route.useParams();
  const navigate = useNavigate();

  if (missing) {
    return <MissingMemo />;
  }

  return (
    <>
      <MobileHeader
        action={
          <Link
            className={editAction}
            params={{ memoId }}
            to="/memos/$memoId/edit"
          >
            <Pencil aria-hidden="true" size={15} />
            編集
          </Link>
        }
        onBack={() => {
          void navigate({ to: "/" });
        }}
        title="メモ"
      />
      <MemoDetail memoId={memoId} />
    </>
  );
}

const MemoDetail = ({ memoId }: { memoId: string }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const memo = useSuspenseQuery(memoQuery(memoId));

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const remove = useMutation({
    mutationFn: async () => await client.memos.delete({ id: memoId }),
    onSuccess: async () => {
      // 削除したメモはもう取れないので、無効化ではなく捨てる（取り直すと 404 になる）。
      queryClient.removeQueries({ queryKey: orpc.memos.key() });
      // タグの件数はタグ一覧・サイドバーが出している。
      await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
      await navigate({ to: "/" });
    },
  });

  const item = memo.data;

  return (
    <div className={wrap}>
      <div className={desktopActions}>
        <button
          className={css({
            alignItems: "center",
            color: "fgMuted",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "12.5px",
            gap: "4px",
          })}
          onClick={() => {
            void navigate({ to: "/" });
          }}
          type="button"
        >
          <Home aria-hidden="true" size={13} />
          ホーム
        </button>
        <Link
          className={css({
            alignItems: "center",
            color: "accent",
            display: "inline-flex",
            fontSize: "12.5px",
            gap: "4px",
            ml: "auto",
          })}
          params={{ memoId }}
          to="/memos/$memoId/edit"
        >
          <Pencil aria-hidden="true" size={13} />
          編集
        </Link>
        <button
          className={css({
            alignItems: "center",
            color: "danger",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "12.5px",
            gap: "4px",
          })}
          onClick={() => {
            if (confirmingDelete) {
              remove.mutate();

              return;
            }

            setConfirmingDelete(true);
          }}
          type="button"
        >
          <Trash2 aria-hidden="true" size={13} />
          {confirmingDelete ? "本当に削除" : "削除"}
        </button>
      </div>

      <h1 className={h1}>{item.heading}</h1>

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

      <div className={mobileDanger}>
        {confirmingDelete ? (
          <>
            <button
              className={dangerButton}
              disabled={remove.isPending}
              onClick={() => {
                remove.mutate();
              }}
              type="button"
            >
              <Trash2 aria-hidden="true" size={14} />
              本当に削除
            </button>
            <button
              className={cancelButton}
              onClick={() => {
                setConfirmingDelete(false);
              }}
              type="button"
            >
              <X aria-hidden="true" size={14} />
              やめる
            </button>
          </>
        ) : (
          <button
            className={dangerButton}
            onClick={() => {
              setConfirmingDelete(true);
            }}
            type="button"
          >
            <Trash2 aria-hidden="true" size={14} />
            このメモを削除
          </button>
        )}
      </div>
    </div>
  );
};
