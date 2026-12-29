import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { buttonClass, Markdown, TagChip } from "@turf-notes/ui";
import { ArrowLeft, History, Send } from "lucide-react";
import { ViewTransition } from "react";
import { css, cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import {
  stampLabel,
  updatedStampLabel,
} from "../../../../../../features/memo/stamp";
import { RaceBadgeLink } from "../../../../../../features/race/race-badge";
import { memoQuery } from "../../../../../../rpc/queries";
import { MemoActions } from "../memo-actions";
import { MemoRefLinks } from "../memo-ref-links";

const wrap = css({
  // 和文の 1 行は 30〜40 字が読みやすい。カードごと読みやすい幅に止め、
  // 行だけを狭めない（カードの中に文字の無い余白を作らない）。本文で 38 字。
  maxWidth: { base: "46rem", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pb: { base: "3xl", md: "4xl" },
  w: "100%",
  pt: { base: "xl", md: "4xl" },
  px: "page",
});

const card = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "16px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  // md では戻りリンクが上に来て間隔を持つので、カード側の余白は落とす。
  mt: { base: "xl", md: "0" },
  py: { base: "2xl", md: "4xl" },
  px: { base: "xl", md: "4xl" },
});

/**
 * 一覧への戻り。見た目（触れる高さ・フォーカスリング含む）は buttonClass に寄せ、
 * ここでは表示ブレークポイントと余白だけ足す。
 * モバイルは MobileHeader の戻るが同じ行き先を持つので出さない。
 */
const backLink = css({
  _hover: { bg: "bgHover" },
  display: "none",
  mb: "xl",
  _sidebar: { display: "inline-flex" },
});

const titleRow = css({
  alignItems: "flex-start",
  display: "flex",
  gap: "lg",
});

const h1 = css({
  flex: 1,
  fontSize: "display",
  m: 0,
  minWidth: 0,
  textStyle: "heading",
});

/** デスクトップではカードのタイトル行右、モバイルではヘッダーに同じ並びを出す。 */
const cardActions = css({
  display: "none",
  // 2カラムのときだけ。横向きスマホはヘッダーの操作群に切り替える（二重に出さない）。
  _sidebar: { display: "flex" },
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

const footer = css({
  alignItems: "center",
  color: "textTertiary",
  columnGap: "xs",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "meta",
  justifyContent: "flex-end",
  mt: { base: "3xl", md: "4xl" },
  rowGap: "hair",
});

const stamp = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "xs",
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
});

export const MemoDetail = ({
  memoId,
  onDeleteRequest,
}: {
  memoId: string;
  onDeleteRequest: () => void;
}) => {
  const memo = useSuspenseQuery(memoQuery(memoId));

  const item = memo.data;
  const updated = updatedStampLabel(item.createdAt, item.updatedAt);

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

        <MemoRefLinks
          direction="out"
          links={item.links}
          title="参照しているメモ"
        />
        <MemoRefLinks
          direction="in"
          links={item.backlinks}
          title="このメモを参照しているメモ"
        />

        <div className={footer}>
          <span className={stamp}>
            <Send aria-hidden="true" size={12} />
            {`投稿 ${stampLabel(item.createdAt)}`}
          </span>
          {updated === null ? null : (
            <>
              <span aria-hidden="true">・</span>
              <span className={visuallyHidden()}>、</span>
              <span className={stamp}>
                <History aria-hidden="true" size={12} />
                {`更新 ${updated}`}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
