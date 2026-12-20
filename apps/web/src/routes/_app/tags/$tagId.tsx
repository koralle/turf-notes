import {
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { TagId } from "@turf-notes/domain";
import { tagIdOf } from "@turf-notes/domain";
import {
  EmptyState,
  LoadMore,
  MobileHeader,
  kindLabels,
  tagDotOf,
} from "@turf-notes/ui";
import { Tag } from "lucide-react";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../components/query-boundary";
import { ReadError } from "../../../components/query-fallbacks";
import { MemoList, MemoRow } from "../../../features/memo/memo-row";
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
  px: { base: "18px", md: "32px" },
  pt: { base: "12px", md: "20px" },
});

const timeline = css({
  pb: { base: "calc(24px + env(safe-area-inset-bottom))", md: "10px" },
  pt: { base: "4px", md: "10px" },
  px: { base: "18px", md: "32px" },
});

const kindLine = css({
  alignItems: "center",
  color: "fgMuted",
  display: { base: "flex", md: "none" },
  fontSize: "11.5px",
  gap: "6px",
  mt: "6px",
});

const kindDot = css({ borderRadius: "999px", h: "6px", w: "6px" });

const missing = css({
  fontSize: "13px",
  p: { base: "18px", md: "32px" },
});

const missingLink = css({
  alignItems: "center",
  color: "accent",
  display: "inline-flex",
  gap: "4px",
  textDecoration: "underline",
  verticalAlign: "baseline",
});

const eyebrow = css({
  alignItems: "center",
  color: "fgFaint",
  display: { base: "none", md: "flex" },
  fontSize: "11px",
  gap: "4px",
  letterSpacing: "0.08em",
});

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
        note={`${tag.memoCount}件`}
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
        <h1
          className={css({
            fontSize: "19px",
            m: 0,
            mt: "4px",
            textStyle: "heading",
          })}
        >
          {tag.name}
        </h1>
        <div className={kindLine}>
          <span className={`${kindDot} ${tagDotOf[tag.kind]}`} />
          {kindLabels[tag.kind]}
        </div>
      </div>
      <div className={timeline}>
        {items.length === 0 ? (
          <EmptyState icon={<Tag size={28} />}>
            このタグのメモはまだありません。
          </EmptyState>
        ) : (
          <MemoList>
            {items.map((memo) => (
              <MemoRow key={memo.id} memo={memo} />
            ))}
          </MemoList>
        )}
        {memoList.hasNextPage ? (
          <LoadMore
            onClick={() => {
              void memoList.fetchNextPage();
            }}
          />
        ) : null}
      </div>
    </>
  );
};
