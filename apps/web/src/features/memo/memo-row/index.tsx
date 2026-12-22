import { Link } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { RaceBadge, TagChip, dateStamp } from "@turf-notes/ui";
import { CalendarDays, Link2 } from "lucide-react";
import { ViewTransition, memo, useEffect, useState } from "react";
import { css } from "styled-system/css";

import { excerptAfterHeading } from "./excerpt";

const list = css({ display: "flex", flexDirection: "column", gap: "lg" });

/** 日付見出しごと行長の上限に収める（見出しとカードの幅を揃える）。 */
const listContainer = css({
  display: "flex",
  flexDirection: "column",
  maxW: "measure",
  w: "100%",
});

const group = css({
  mt: "3xl",
  "&:first-child": { mt: "md" },
});

const groupLabel = css({
  alignItems: "baseline",
  color: "fg",
  display: "flex",
  fontSize: "0.9375rem",
  fontWeight: 600,
  justifyContent: "space-between",
  letterSpacing: "0.02em",
  mb: "lg",
});

const groupLabelText = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "sm",
});

const groupIcon = css({ color: "fgMuted", flexShrink: 0 });

const groupCount = css({
  color: "fgFaint",
  fontSize: "0.75rem",
  fontVariantNumeric: "tabular-nums",
});

const row = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  // 画面外の行を描画しない指定は index.css の .memo-row（content-visibility）にある。
  display: "block",
  py: "xl",
  px: { base: "xl", md: "2xl" },
  textDecoration: "none",
  transitionDuration: "faster",
  transitionProperty: "box-shadow, border-color",
  transitionTimingFunction: "standard",
  _hover: {
    borderColor: "accent",
    boxShadow: "0 4px 14px rgb(28 27 23 / 0.10)",
  },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "2px",
  },
});

const headRow = css({
  alignItems: "baseline",
  display: "flex",
  gap: "lg",
});

const titleStyle = css({
  color: "fg",
  flex: 1,
  fontSize: "0.9375rem",
  lineClamp: 2,
  minWidth: 0,
  textStyle: "heading",
});

const timeStyle = css({
  color: "fgFaint",
  flexShrink: 0,
  fontSize: "0.71875rem",
  fontVariantNumeric: "tabular-nums",
});

const excerptStyle = css({
  color: "fgMuted",
  fontSize: "0.8125rem",
  lineClamp: 2,
  lineHeight: "normal",
  mt: "sm",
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
  color: "fgFaint",
  display: "inline-flex",
  fontSize: "0.71875rem",
  gap: "xs",
});

const timeFormatter = new Intl.DateTimeFormat("ja-JP", {
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  month: "2-digit",
  timeZone: "Asia/Tokyo",
  weekday: "short",
});

const partsOf = (ms: number) =>
  Object.fromEntries(
    timeFormatter
      .formatToParts(new Date(ms))
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

/** 午前9:04 / 午後6:24 ではなく 9:04 形式で短く。 */
const timeLabel = (ms: number) => {
  const p = partsOf(ms);
  const hour = Number(p["hour"] ?? 0);

  return `${hour}:${p["minute"] ?? ""}`;
};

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
 * 日付は JST で「今日／昨日／日付」で区切り、時刻は行頭に残す。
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
    <div className={listContainer}>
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

export const MemoRow = memo(({ memo: item }: { memo: MemoSummary }) => {
  const stamp = dateStamp(item.createdAt);

  const hasMeta =
    item.race !== null || item.tags.length > 0 || item.linkCount > 0;

  const excerpt = excerptAfterHeading(item.heading, item.excerpt);

  return (
    <Link
      className={`${row} memo-row`}
      params={{ memoId: item.id }}
      to="/memos/$memoId"
    >
      <div className={headRow}>
        <ViewTransition
          default="none"
          name={`memo-title-${item.id}`}
          share="auto"
        >
          <div className={titleStyle}>{item.heading}</div>
        </ViewTransition>
        <span className={timeStyle}>
          {stamp.month}/{stamp.day} {timeLabel(item.createdAt)}
        </span>
      </div>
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
    </Link>
  );
});

MemoRow.displayName = "MemoRow";
