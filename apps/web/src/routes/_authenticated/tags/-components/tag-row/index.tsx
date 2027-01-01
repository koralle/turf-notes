import { Link } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { Menu, tagDotOf } from "@turf-notes/ui";
import { Pencil, Trash2 } from "lucide-react";
import { css } from "styled-system/css";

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
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  minH: "50px",
  minWidth: 0,
  pl: "xl",
  textDecoration: "none",
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "-hair",
  },
});

const dot = css({
  borderRadius: "pill",
  flex: "0 0 6px",
  h: "dotSm",
  w: "dotSm",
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
  borderRadius: "pill",
  color: "textSecondary",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  fontWeight: "bold",
  px: "md",
  py: "hair",
});

export const TagRow = ({
  onAction,
  tag,
}: {
  onAction: (action: "delete" | "edit", tag: TagWithCount) => void;
  tag: TagWithCount;
}) => (
  <div className={rowWrap}>
    <Link className={row} params={{ tagId: String(tag.id) }} to="/tags/$tagId">
      <span className={`${dot} ${tagDotOf[tag.kind]}`} />
      <span className={name}>{tag.name}</span>
      <span className={count}>{`${tag.memoCount}件`}</span>
    </Link>
    <Menu
      items={[
        {
          icon: <Pencil aria-hidden="true" size={15} />,
          id: "edit",
          label: "編集",
        },
        {
          danger: true,
          icon: <Trash2 aria-hidden="true" size={15} />,
          id: "delete",
          label: "削除",
        },
      ]}
      label={`${tag.name}のその他の操作`}
      onAction={(id) => {
        if (id === "edit") {
          onAction("edit", tag);
        }

        if (id === "delete") {
          onAction("delete", tag);
        }
      }}
    />
  </div>
);
