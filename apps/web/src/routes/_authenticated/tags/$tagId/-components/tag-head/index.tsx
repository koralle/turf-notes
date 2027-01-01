import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { kindLabels, tagDotOf } from "@turf-notes/ui";
import { Tag } from "lucide-react";
import { css } from "styled-system/css";

import { TagActions } from "../tag-actions";

const head = css({
  maxW: { base: "5xl", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  px: "page",
  pt: { base: "lg", md: "2xl" },
  w: "full",
});

const titleRow = css({
  alignItems: "flex-start",
  display: "flex",
  gap: "lg",
});

const title = css({
  flex: 1,
  fontSize: "display",
  m: 0,
  minWidth: 0,
  textStyle: "heading",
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
  display: "flex",
  fontSize: "meta",
  gap: "sm",
  mt: "sm",
  _sidebar: { display: "none" },
});

const kindDot = css({ borderRadius: "pill", h: "dotSm", w: "dotSm" });

const eyebrow = css({
  alignItems: "center",
  color: "textTertiary",
  display: "none",
  fontSize: "meta",
  gap: "xs",
  letterSpacing: "eyebrow",
  mb: "xs",
  _sidebar: { display: "flex" },
});

export const TagHead = ({
  onDeleteRequest,
  onEditRequest,
  tag,
}: {
  onDeleteRequest: () => void;
  onEditRequest: () => void;
  tag: TagWithCount;
}) => (
  <div className={head}>
    <div className={eyebrow}>
      <Tag aria-hidden="true" size={12} />
      タグ
    </div>
    {/* 編集と「…」は見出しと同じ行に置く（上に浮かせると見出しと揃わない）。 */}
    <div className={titleRow}>
      <h1 className={title}>{tag.name}</h1>
      <div className={headActions}>
        <TagActions
          onDeleteRequest={onDeleteRequest}
          onEditRequest={onEditRequest}
        />
      </div>
    </div>
    <div className={kindLine}>
      <span className={`${kindDot} ${tagDotOf[tag.kind]}`} />
      {kindLabels[tag.kind]}・{tag.memoCount}件のメモ
    </div>
  </div>
);
