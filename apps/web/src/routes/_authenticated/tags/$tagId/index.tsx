import {
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagId } from "@turf-notes/domain";
import { tagIdOf } from "@turf-notes/domain";
import {
  EmptyState,
  LoadMore,
  Menu,
  MenuItem,
  MobileHeader,
  kindLabels,
  tagDotOf,
} from "@turf-notes/ui";
import { Pencil, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../../components/query-boundary";
import { ReadError } from "../../../../components/query-fallbacks";
import { MemoList } from "../../../../features/memo/memo-row";
import { MobileSearchButton } from "../../../../features/search";
import { TagDialogs } from "../../../../features/tag";
import { tagMemosQuery, tagsQuery } from "../../../../rpc/queries";

export const Route = createFileRoute("/_authenticated/tags/$tagId/")({
  loader: async ({ context, params }) => {
    const id = tagIdOf(params.tagId);

    if (id === null) {
      return { tagName: null };
    }

    await context.queryClient.infiniteQuery(tagMemosQuery(id));

    // タグ名は親（`/_authenticated`）の loader が温めている一覧から引く。
    const tags = context.queryClient.getQueryData<TagWithCount[]>(
      tagsQuery.queryKey
    );

    return { tagName: tags?.find((tag) => tag.id === id)?.name ?? null };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.tagName ?? "タグ"} · Turf Notes` }],
  }),
  errorComponent: ReadError,
  component: TagPage,
});

const head = css({
  px: "page",
  pt: { base: "lg", md: "2xl" },
});

const timeline = css({
  pb: {
    base: "calc(var(--spacing-3xl) + env(safe-area-inset-bottom))",
    md: "lg",
  },
  pt: { base: "xs", md: "lg" },
  px: "page",
});

const titleRow = css({
  alignItems: "flex-start",
  display: "flex",
  gap: "lg",
});

/** デスクトップでは見出しの右、モバイルではヘッダーに同じ並びを出す（メモ詳細と同じ）。 */
const headActions = css({
  display: "none",
  // 2カラムのときだけ。横向きスマホはヘッダーの操作群に切り替える（二重に出さない）。
  _sidebar: { display: "flex" },
  flexShrink: 0,
});

const kindLine = css({
  alignItems: "center",
  color: "textSecondary",
  display: { base: "flex", md: "none" },
  fontSize: "meta",
  gap: "sm",
  mt: "sm",
});

const kindDot = css({ borderRadius: "999px", h: "6px", w: "6px" });

const missing = css({
  fontSize: "ui",
  p: { base: "xl", md: "4xl" },
});

const missingLink = css({
  alignItems: "center",
  color: "accentText",
  display: "inline-flex",
  gap: "xs",
  textDecoration: "underline",
  verticalAlign: "baseline",
});

const eyebrow = css({
  alignItems: "center",
  color: "textTertiary",
  display: { base: "none", md: "flex" },
  fontSize: "meta",
  gap: "xs",
  letterSpacing: "0.08em",
  mb: "xs",
});

/** 編集と削除は「…」にまとめる。ヘッダーと見出し行で同じ組を共有する。 */
const TagActions = ({
  onDeleteRequest,
  onEditRequest,
}: {
  onDeleteRequest: () => void;
  onEditRequest: () => void;
}) => (
  <Menu
    label="その他の操作"
    onAction={(id) => {
      if (id === "edit") {
        onEditRequest();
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

/** 数字でない id や、存在しないタグは空の一覧ではなく「見つからない」を出す。 */
const MissingTag = () => {
  const navigate = useNavigate();

  return (
    <>
      <MobileHeader
        onBack={() => {
          void navigate({ to: "/tags" });
        }}
        search={<MobileSearchButton />}
        title="タグ"
      />
      <div className={missing}>
        タグが見つかりません。{" "}
        <Link className={missingLink} to="/tags">
          <Tag aria-hidden="true" size={13} />
          タグ一覧へ戻る
        </Link>
      </div>
    </>
  );
};

function TagPage() {
  const id = tagIdOf(Route.useParams().tagId);

  if (id === null) {
    return <MissingTag />;
  }

  return (
    <QueryBoundary>
      <TagBody id={id} />
    </QueryBoundary>
  );
}

const TagBody = ({ id }: { id: TagId }) => {
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // `/_authenticated` の loader が温めている。ここは読むだけ。
  const tags = useSuspenseQuery(tagsQuery);
  const memoList = useSuspenseInfiniteQuery(tagMemosQuery(id));

  const items = memoList.data.pages.flatMap((page) => page.items);
  const tag = tags.data.find((item) => item.id === id);

  if (tag === undefined) {
    return <MissingTag />;
  }

  return (
    <>
      <MobileHeader
        search={<MobileSearchButton />}
        action={
          <TagActions
            onDeleteRequest={() => {
              setDeleteOpen(true);
            }}
            onEditRequest={() => {
              setEditOpen(true);
            }}
          />
        }
        onBack={() => {
          void navigate({ to: "/tags" });
        }}
        title="タグ"
      />
      <div className={head}>
        <div className={eyebrow}>
          <Tag aria-hidden="true" size={12} />
          タグ
        </div>
        {/* 編集と「…」は見出しと同じ行に置く（上に浮かせると見出しと揃わない）。 */}
        <div className={titleRow}>
          <h1
            className={css({
              flex: 1,
              fontSize: "display",
              m: 0,
              minWidth: 0,
              textStyle: "heading",
            })}
          >
            {tag.name}
          </h1>
          <div className={headActions}>
            <TagActions
              onDeleteRequest={() => {
                setDeleteOpen(true);
              }}
              onEditRequest={() => {
                setEditOpen(true);
              }}
            />
          </div>
        </div>
        <div className={kindLine}>
          <span className={`${kindDot} ${tagDotOf[tag.kind]}`} />
          {kindLabels[tag.kind]}・{tag.memoCount}件のメモ
        </div>
      </div>
      <div className={timeline}>
        {items.length === 0 ? (
          <EmptyState icon={<Tag size={28} />}>
            このタグのメモはまだありません。
          </EmptyState>
        ) : (
          <MemoList memos={items} />
        )}
        {memoList.hasNextPage ? (
          <LoadMore
            action={async () => {
              await memoList.fetchNextPage();
            }}
          />
        ) : null}
      </div>
      {editOpen || deleteOpen ? (
        <TagDialogs
          deleteOpen={deleteOpen}
          editOpen={editOpen}
          onDeleteOpenChange={setDeleteOpen}
          onDeleted={() => {
            void navigate({ to: "/tags" });
          }}
          onEditOpenChange={setEditOpen}
          tag={tag}
        />
      ) : null}
    </>
  );
};
