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

export const Route = createFileRoute("/_authenticated/tags/")({
  component: TagsPage,
  head: () => ({ meta: [{ title: "タグ · Turf Notes" }] }),
});

const wrap = css({
  maxW: "720px",
  pb: "4xl",
  pt: { base: "xl", md: "2xl" },
  px: "page",
  w: "100%",
});

const title = css({
  fontSize: "display",
  m: 0,
  textStyle: "heading",
});

const group = css({ mt: "xl" });

const groupLabel = css({
  color: "textSecondary",
  fontSize: "meta",
  fontWeight: "bold",
  mb: "md",
  pl: "hair",
});

const groupCard = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  overflow: "hidden",
});

/** 行全体。遷移リンクと「…」メニューを並べる（ボタンはリンクの中に入れられない）。 */
const rowWrap = css({
  alignItems: "center",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  pr: "sm",
  _hover: { bg: "bgPage" },
  "&:last-child": { borderBottomWidth: "0" },
});

const row = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  flex: 1,
  fontSize: "prose",
  gap: "md",
  minH: "50px",
  minWidth: 0,
  pl: "xl",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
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
  bg: "bgSunken",
  borderRadius: "999px",
  color: "textSecondary",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  fontWeight: "bold",
  px: "md",
  py: "hair",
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
  // `/_authenticated` の loader が温めている。ここは読むだけ。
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
                      <span className={count}>{`${tag.memoCount}件`}</span>
                    </Link>
                    <Menu
                      label={`${tag.name}のその他の操作`}
                      onAction={(id) => {
                        if (id === "edit") {
                          setTarget({ action: "edit", tag });
                        }

                        if (id === "delete") {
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
            /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのはメニューが持つ */
            if (!open) {
              closeTarget();
            }
          }}
          onEditOpenChange={(open) => {
            /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのはメニューが持つ */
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
