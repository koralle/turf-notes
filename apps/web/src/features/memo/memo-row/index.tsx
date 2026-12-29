import { Link } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { RaceBadge, TagChip, dateStamp } from "@turf-notes/ui";
import { CalendarDays, History, Link2, Send } from "lucide-react";
import { ViewTransition, memo, useEffect, useState } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { excerptAfterHeading } from "./excerpt";

const list = css({ display: "flex", flexDirection: "column", gap: "lg" });

const group = css({
  mt: "3xl",
  "&:first-child": { mt: "md" },
});

const groupLabel = css({
  alignItems: "baseline",
  color: "textPrimary",
  display: "flex",
  fontSize: "prose",
  fontWeight: "bold",
  justifyContent: "space-between",
  letterSpacing: "0.02em",
  mb: "lg",
});

const groupLabelText = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "sm",
});

const groupIcon = css({ color: "textSecondary", flexShrink: 0 });

const groupCount = css({
  color: "textTertiary",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
});

const rowLink = css({
  borderRadius: "14px",
  display: "block",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
});

const row = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  // 画面外の行を描画しない指定は index.css の .memo-row（content-visibility）にある。
  display: "block",
  py: "xl",
  px: { base: "xl", md: "2xl" },
  transitionDuration: "faster",
  transitionProperty: "box-shadow, border-color",
  transitionTimingFunction: "standard",
  _hover: {
    borderColor: "accentBorder",
    boxShadow: "lift",
  },
});

const titleStyle = css({
  color: "textPrimary",
  fontSize: "prose",
  lineClamp: 2,
  textStyle: "heading",
  // 2 行で切るとき、和文は最後の 1 字だけが次の行に残ることがある。
  textWrap: "pretty",
});

const excerptStyle = css({
  color: "textSecondary",
  fontSize: "ui",
  lineClamp: 2,
  lineHeight: "normal",
  mt: "sm",
  textWrap: "pretty",
});

const metaStyle = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: { base: "sm", md: "sm" },
  mt: "lg",
});

const refStyle = css({
  alignItems: "center",
  color: "textTertiary",
  display: "inline-flex",
  fontSize: "meta",
  gap: "xs",
});

const footStyle = css({
  alignItems: "center",
  color: "textTertiary",
  columnGap: "xs",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "meta",
  justifyContent: "flex-end",
  mt: "lg",
  rowGap: "hair",
});

const stampStyle = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "xs",
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
});

const timeFormatter = new Intl.DateTimeFormat("ja-JP", {
  hour: "numeric",
  hourCycle: "h23",
  minute: "2-digit",
  timeZone: "Asia/Tokyo",
});

/** 午前9:04 / 午後6:24 ではなく 9:04 形式で短く。 */
const timeLabel = (ms: number) => timeFormatter.format(new Date(ms));

/** 月日はゼロ埋めしない（詳細の 2026/11/2 と揃える）。 */
const shortDate = (stamp: ReturnType<typeof dateStamp>) =>
  `${Number(stamp.month)}/${Number(stamp.day)} `;

/** 更新日。年をまたぐときは年も付ける。 */
const updatedDateLabel = (
  stamp: ReturnType<typeof dateStamp>,
  postStamp: ReturnType<typeof dateStamp>
) =>
  stamp.year === postStamp.year
    ? shortDate(stamp)
    : `${stamp.year}/${Number(stamp.month)}/${Number(stamp.day)} `;

const dayKey = (ms: number) => {
  const s = dateStamp(ms);

  return `${s.year}-${s.month}-${s.day}`;
};

const groupLabelOf = (ms: number, todayKey: string, yesterdayKey: string) => {
  const key = dayKey(ms);
  const stamp = dateStamp(ms);

  if (key === todayKey) {
    return "今日";
  }

  if (key === yesterdayKey) {
    return "昨日";
  }

  return `${stamp.year}年${Number(stamp.month)}月${Number(stamp.day)}日（${stamp.weekday}）`;
};

/**
 * メモを日付ごとにまとめて並べる（Apple メモの一覧と同型）。
 * 日付は JST で「今日／昨日／日付」で区切り、投稿時刻と更新時刻は行末に置く。
 */
export const MemoList = memo(({ memos }: { memos: MemoSummary[] }) => {
  const [now, setNow] = useState(() => Date.now());
  // 日をまたいだら「今日／昨日」の区切りを付け直す（日が変わらない間は再描画しない）
  useEffect(() => {
    const timer = setInterval(() => {
      setNow((prev) => {
        const next = Date.now();

        return dayKey(next) === dayKey(prev) ? prev : next;
      });
    }, 60_000);

    return () => {
      clearInterval(timer);
    };
  }, []);
  const todayKey = dayKey(now);
  const yesterdayKey = dayKey(now - 24 * 60 * 60 * 1000);

  const groups: { key: string; label: string; items: MemoSummary[] }[] = [];

  for (const item of memos) {
    const key = dayKey(item.createdAt);
    const last = groups.at(-1);

    if (last?.key === key) {
      last.items.push(item);
    } else {
      groups.push({
        items: [item],
        key,
        label: groupLabelOf(item.createdAt, todayKey, yesterdayKey),
      });
    }
  }

  return (
    <div className={css({ display: "flex", flexDirection: "column" })}>
      {groups.map((groupItem) => (
        <section className={group} key={groupItem.key}>
          <h2 className={groupLabel}>
            <span className={groupLabelText}>
              <CalendarDays
                aria-hidden="true"
                className={groupIcon}
                size={15}
              />
              {groupItem.label}
            </span>
            <span className={groupCount}>{`${groupItem.items.length}件`}</span>
          </h2>
          <div className={list}>
            {groupItem.items.map((item) => (
              <ViewTransition key={item.id}>
                <MemoRow memo={item} />
              </ViewTransition>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
});

MemoList.displayName = "MemoList";

/** 右下の投稿・更新の印。更新は編集済みで、表示時刻が投稿と異なるときだけ出す。 */
const MemoStamps = ({
  memo: item,
  showDate,
}: {
  memo: MemoSummary;
  showDate: boolean;
}) => {
  const edited = item.updatedAt > item.createdAt;
  const postStamp = showDate || edited ? dateStamp(item.createdAt) : null;
  const postDate = showDate && postStamp !== null ? shortDate(postStamp) : "";
  const postText = `${postDate}${timeLabel(item.createdAt)}`;
  let updatedText: string | null = null;

  if (edited && postStamp !== null) {
    const updatedStamp = dateStamp(item.updatedAt);

    const sameDay =
      updatedStamp.year === postStamp.year &&
      updatedStamp.month === postStamp.month &&
      updatedStamp.day === postStamp.day;

    // 一覧では日付をグループ見出しが持つ。更新日は別の日なら添え、年をまたぐなら年も付ける。
    const updatedDate =
      showDate || !sameDay ? updatedDateLabel(updatedStamp, postStamp) : "";

    const text = `${updatedDate}${timeLabel(item.updatedAt)}`;

    // 同じ分に保存しただけの行に、同じ時刻を二度並べない。
    if (text !== postText) {
      updatedText = text;
    }
  }

  return (
    <div className={footStyle}>
      <span className={stampStyle}>
        <Send aria-hidden="true" size={12} />
        {`投稿 ${postText}`}
      </span>
      {updatedText === null ? null : (
        <>
          <span aria-hidden="true">・</span>
          <span className={visuallyHidden()}>、</span>
          <span className={stampStyle}>
            <History aria-hidden="true" size={12} />
            {`更新 ${updatedText}`}
          </span>
        </>
      )}
    </div>
  );
};

/** 一覧の行の中身。カード自体の見た目は `MemoRowCard` が持つ。 */
const MemoRowBody = ({
  memo: item,
  shareTitle,
  showDate,
}: {
  memo: MemoSummary;
  shareTitle: boolean;
  showDate: boolean;
}) => {
  const hasMeta =
    item.race !== null || item.tags.length > 0 || item.linkCount > 0;

  const excerpt = excerptAfterHeading(item.heading, item.excerpt);

  const title = <div className={titleStyle}>{item.heading}</div>;

  return (
    <>
      {shareTitle ? (
        <ViewTransition
          default="none"
          name={`memo-title-${item.id}`}
          share="auto"
        >
          {title}
        </ViewTransition>
      ) : (
        title
      )}
      {excerpt === "" ? null : <div className={excerptStyle}>{excerpt}</div>}
      {hasMeta ? (
        <div className={metaStyle}>
          {item.race === null ? null : <RaceBadge race={item.race} />}
          {item.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag} />
          ))}
          {item.linkCount > 0 ? (
            <span className={refStyle}>
              <Link2 aria-hidden="true" size={12} />
              参照 {item.linkCount}
            </span>
          ) : null}
        </div>
      ) : null}
      <MemoStamps memo={item} showDate={showDate} />
    </>
  );
};

/**
 * 一覧の行の見た目。一覧ではリンク、検索モーダルでは選択肢の中に置く。
 * 共有要素の ViewTransition 名は一覧の行だけが持つ（同じ画面に2つ置けない）。
 */
export const MemoRowCard = memo(
  ({
    memo: item,
    shareTitle = false,
    showDate = true,
  }: {
    memo: MemoSummary;
    shareTitle?: boolean;
    /** 検索結果など見出しの無い文脈では日付を付ける。一覧は見出しが日付を持つ。 */
    showDate?: boolean;
  }) => (
    <div className={row}>
      <MemoRowBody memo={item} shareTitle={shareTitle} showDate={showDate} />
    </div>
  )
);

MemoRowCard.displayName = "MemoRowCard";

export const MemoRow = memo(({ memo: item }: { memo: MemoSummary }) => (
  <Link
    className={`${rowLink} memo-row`}
    params={{ memoId: item.id }}
    to="/memos/$memoId"
  >
    <MemoRowCard memo={item} shareTitle showDate={false} />
  </Link>
));

MemoRow.displayName = "MemoRow";
