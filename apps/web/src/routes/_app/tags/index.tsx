import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { tagKinds } from "@turf-notes/domain";
import {
  EmptyState,
  Menu,
  MenuItem,
  kindLabels,
  tagDotOf,
} from "@turf-notes/ui";
import { Pencil, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../components/query-boundary";
import { TagDialogs } from "../../../features/tag/tag-dialogs";
import { tagsQuery } from "../../../rpc/queries";

export const Route = createFileRoute("/_app/tags/")({
  component: TagsPage,
});

const wrap = css({
  maxW: "720px",
  pb: "4xl",
  pt: { base: "xl", md: "2xl" },
  px: "page",
  w: "100%",
});

const title = css({
  fontSize: { base: "17px", md: "19px" },
  m: 0,
  textStyle: "heading",
});

const group = css({ mt: "xl" });

const groupLabel = css({
  color: "fgMuted",
  fontSize: "12.5px",
  fontWeight: 600,
  mb: "md",
  pl: "2px",
});

const groupCard = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  overflow: "hidden",
});

/** 行全体。遷移リンクと「…」メニューを並べる（ボタンはリンクの中に入れられない）。 */
const rowWrap = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  pr: "sm",
  _hover: { bg: "canvas" },
  "&:last-child": { borderBottomWidth: "0" },
});

const row = css({
  alignItems: "center",
  color: "fg",
  display: "flex",
  flex: 1,
  fontSize: "14.5px",
  gap: "md",
  minH: "50px",
  minWidth: 0,
  pl: "xl",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
});

const dot = css({
  borderRadius: "999px",
  flex: "0 0 6px",
  h: "6px",
  w: "6px",
});

const name = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const count = css({
  bg: "surfaceSubtle",
  borderRadius: "999px",
  color: "fgMuted",
  fontSize: "12px",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 600,
  px: "md",
  py: "2px",
});

function TagsPage() {
  return (
    <div className={wrap}>
      <h1 className={title}>タグ</h1>
      <QueryBoundary>
        <TagGroups />
      </QueryBoundary>
    </div>
  );
}

const TagGroups = () => {
  // `/_app` の loader が温めている。ここは読むだけ。
  const tags = useSuspenseQuery(tagsQuery);

  const all = tags.data;

  const [target, setTarget] = useState<{
    action: "delete" | "edit";
    tag: TagWithCount;
  } | null>(null);

  const closeTarget = () => {
    setTarget(null);
  };

  return (
    <>
      {all.length === 0 ? (
        <EmptyState icon={<Tag size={28} />}>
          タグはまだありません。メモを作るときにタグを付けられます。
        </EmptyState>
      ) : (
        tagKinds.map((kind) => {
          const groupTags = all.filter((tag) => tag.kind === kind);

          if (groupTags.length === 0) {
            return null;
          }

          return (
            <section className={group} key={kind}>
              <h2 className={groupLabel}>{kindLabels[kind]}</h2>
              <div className={groupCard}>
                {groupTags.map((tag) => (
                  <div className={rowWrap} key={tag.id}>
                    <Link
                      className={row}
                      params={{ tagId: String(tag.id) }}
                      to="/tags/$tagId"
                    >
                      <span className={`${dot} ${tagDotOf[kind]}`} />
                      <span className={name}>{tag.name}</span>
                      <span className={count}>
                        <span aria-hidden="true">{tag.memoCount}</span>
                        <span className="visually-hidden">
                          {`${tag.memoCount}件`}
                        </span>
                      </span>
                    </Link>
                    <Menu
                      label={`${tag.name}のその他の操作`}
                      onAction={(id) => {
                        if (id === "edit") {
                          setTarget({ action: "edit", tag });
                        } else if (id === "delete") {
                          setTarget({ action: "delete", tag });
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
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}
      {target === null ? null : (
        <TagDialogs
          deleteOpen={target.action === "delete"}
          editOpen={target.action === "edit"}
          onDeleteOpenChange={(open) => {
            if (!open) {
              closeTarget();
            }
          }}
          onEditOpenChange={(open) => {
            if (!open) {
              closeTarget();
            }
          }}
          tag={target.tag}
        />
      )}
    </>
  );
};
