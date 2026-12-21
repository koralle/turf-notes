import {
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { TagId } from "@turf-notes/domain";
import { tagIdOf } from "@turf-notes/domain";
import {
  Button,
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

import { QueryBoundary } from "../../../components/query-boundary";
import { ReadError } from "../../../components/query-fallbacks";
import { MemoList } from "../../../features/memo/memo-row";
import { TagDialogs } from "../../../features/tag/tag-dialogs";
import { tagMemosQuery, tagsQuery } from "../../../rpc/queries";

export const Route = createFileRoute("/_app/tags/$tagId")({
  loader: async ({ context, params }) => {
    const id = tagIdOf(params.tagId);

    if (id !== null) {
      await context.queryClient.infiniteQuery(tagMemosQuery(id));
    }
  },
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

const titleBlock = css({ flex: 1, minWidth: 0 });

/** デスクトップでは見出しの右、モバイルではヘッダーに同じ並びを出す（メモ詳細と同じ）。 */
const headActions = css({
  display: { base: "none", md: "flex" },
  flexShrink: 0,
});

const actionsCluster = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
});

const kindLine = css({
  alignItems: "center",
  color: "fgMuted",
  display: { base: "flex", md: "none" },
  fontSize: "11.5px",
  gap: "sm",
  mt: "sm",
});

const kindDot = css({ borderRadius: "999px", h: "6px", w: "6px" });

const missing = css({
  fontSize: "13px",
  p: { base: "xl", md: "4xl" },
});

const missingLink = css({
  alignItems: "center",
  color: "accent",
  display: "inline-flex",
  gap: "xs",
  textDecoration: "underline",
  verticalAlign: "baseline",
});

const eyebrow = css({
  alignItems: "center",
  color: "fgFaint",
  display: { base: "none", md: "flex" },
  fontSize: "11px",
  gap: "xs",
  letterSpacing: "0.08em",
});

/** 編集と「…」（削除）を横に並べた操作の組。ヘッダーと見出し行で同じ並びを共有する。 */
const TagActions = ({
  onDeleteRequest,
  onEditRequest,
}: {
  onDeleteRequest: () => void;
  onEditRequest: () => void;
}) => (
  <div className={actionsCluster}>
    <Button onPress={onEditRequest} variant="subtle">
      <Pencil aria-hidden="true" size={14} />
      編集
    </Button>
    <Menu
      label="その他の操作"
      onAction={(id) => {
        if (id === "delete") {
          onDeleteRequest();
        }
      }}
    >
      <MenuItem danger id="delete" textValue="削除">
        <Trash2 aria-hidden="true" size={15} />
        削除
      </MenuItem>
    </Menu>
  </div>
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

  // `/_app` の loader が温めている。ここは読むだけ。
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
        <div className={titleRow}>
          <div className={titleBlock}>
            <div className={eyebrow}>
              <Tag aria-hidden="true" size={12} />
              タグ
            </div>
            <h1
              className={css({
                fontSize: "19px",
                m: 0,
                mt: "xs",
                textStyle: "heading",
              })}
            >
              {tag.name}
            </h1>
            <div className={kindLine}>
              <span className={`${kindDot} ${tagDotOf[tag.kind]}`} />
              {kindLabels[tag.kind]}・{tag.memoCount}件のメモ
            </div>
          </div>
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
            onClick={async () => {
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
