import {
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { TagId } from "@turf-notes/domain";
import { EmptyState, LoadMore, MobileHeader } from "@turf-notes/ui";
import { Tag } from "lucide-react";
import { startTransition, useMemo, useState } from "react";
import { css } from "styled-system/css";

import { MemoList } from "../../../../../../features/memo/memo-row";
import { MobileBackButton } from "../../../../../../features/mobile-nav/back-button";
import { MobileSearchButton } from "../../../../../../features/search";
import { TagDialogs } from "../../../../../../features/tag";
import { tagMemosQuery, tagsQuery } from "../../../../../../rpc/queries";
import { MissingTag } from "../missing-tag";
import { TagActions } from "../tag-actions";
import { TagHead } from "../tag-head";

const timeline = css({
  maxW: { base: "5xl", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pb: { base: "3xl", md: "lg" },
  pt: { base: "xs", md: "lg" },
  px: "page",
  w: "100%",
});

export const TagBody = ({ id }: { id: TagId }) => {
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

  const onDeleteRequest = () => {
    setDeleteOpen(true);
  };

  const onEditRequest = () => {
    setEditOpen(true);
  };

  return (
    <>
      <MobileHeader
        leading={
          <MobileBackButton
            onBack={() => {
              startTransition(() => {
                void navigate({ to: "/tags" });
              });
            }}
          />
        }
        trailing={
          <>
            <MobileSearchButton />
            <TagActions
              onDeleteRequest={onDeleteRequest}
              onEditRequest={onEditRequest}
            />
          </>
        }
      />
      <TagHead
        onDeleteRequest={onDeleteRequest}
        onEditRequest={onEditRequest}
        tag={tag}
      />
      <div className={timeline}>
        <TagMemoList items={items} tagId={String(id)} />
        {memoList.hasNextPage ? (
          <LoadMore
            action={async () => {
              await memoList.fetchNextPage();
            }}
          />
        ) : null}
      </div>
      {(editOpen || deleteOpen) && (
        <TagDialogs
          deleteOpen={deleteOpen}
          editOpen={editOpen}
          onDeleteOpenChange={setDeleteOpen}
          onDeleted={() => {
            startTransition(() => {
              void navigate({ to: "/tags" });
            });
          }}
          onEditOpenChange={setEditOpen}
          tag={tag}
        />
      )}
    </>
  );
};

const TagMemoList = ({
  items,
  tagId,
}: {
  items: MemoSummary[];
  tagId: string;
}) => {
  const origin = useMemo(() => ({ kind: "tag" as const, tagId }), [tagId]);

  if (items.length === 0) {
    return (
      <EmptyState icon={<Tag size={28} />}>
        このタグのメモはまだありません。
      </EmptyState>
    );
  }

  return <MemoList memos={items} origin={origin} />;
};
