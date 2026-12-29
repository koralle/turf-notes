import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { EmptyState, MobileHeader, fullDate } from "@turf-notes/ui";
import { Flag } from "lucide-react";
import { useMemo } from "react";
import { css } from "styled-system/css";

import { MemoList } from "../../../../../../../../features/memo/memo-row";
import {
  MobileBackButton,
  useGoBackOr,
} from "../../../../../../../../features/mobile-nav/back-button";
import { MobileSearchButton } from "../../../../../../../../features/search";

const head = css({
  maxW: "5xl",
  mx: { base: "auto", _sidebar: "0" },
  px: "page",
  pt: { base: "lg", md: "2xl" },
  w: "100%",
});

const countStyle = css({
  color: "textTertiary",
  fontSize: "meta",
  // ヘッダーの左右余白（sm）の内側にあるので、本文の page 余白に合わせて右端をそろえる。
  me: "calc(var(--spacing-page) - var(--spacing-sm))",
});

const timeline = css({
  maxW: "5xl",
  mx: { base: "auto", _sidebar: "0" },
  pb: { base: "3xl", md: "lg" },
  pt: { base: "xs", md: "lg" },
  px: "page",
  w: "100%",
});

interface RaceViewProps {
  date: string;
  venue: string;
  raceNumber: string;
  items: MemoSummary[];
}

export const RaceView = ({ date, venue, raceNumber, items }: RaceViewProps) => {
  const goBack = useGoBackOr("/");

  const raceName = items.find((item) => item.race?.name !== undefined)?.race
    ?.name;

  return (
    <>
      <MobileHeader
        leading={<MobileBackButton onBack={goBack} />}
        trailing={
          <>
            <MobileSearchButton />
            {items.length === 0 ? null : (
              <span className={countStyle}>{items.length}件</span>
            )}
          </>
        }
      />
      <div className={head}>
        <div
          className={css({
            alignItems: "center",
            color: "textTertiary",
            display: "none",
            fontSize: "meta",
            gap: "xs",
            letterSpacing: "0.08em",
            _sidebar: { display: "flex" },
          })}
        >
          <Flag aria-hidden="true" size={12} />
          レース
        </div>
        <h1
          className={css({
            fontSize: "display",
            m: 0,
            mt: "xs",
            textStyle: "heading",
            wordBreak: "keep-all",
          })}
        >
          {fullDate(date)} {venue} {raceNumber}R
        </h1>
        <RaceName name={raceName} />
      </div>
      <div className={timeline}>
        <RaceMemoList
          date={date}
          items={items}
          raceNumber={raceNumber}
          venue={venue}
        />
      </div>
    </>
  );
};

const RaceName = ({ name }: { name: string | null | undefined }) => {
  if (name === null || name === undefined) {
    return null;
  }

  return (
    <div
      className={css({ color: "textSecondary", fontSize: "meta", mt: "xs" })}
    >
      {name}
    </div>
  );
};

const RaceMemoList = ({
  date,
  items,
  raceNumber,
  venue,
}: {
  date: string;
  items: MemoSummary[];
  raceNumber: string;
  venue: string;
}) => {
  const origin = useMemo(
    () => ({ date, kind: "race" as const, raceNumber, venue }),
    [date, raceNumber, venue]
  );

  if (items.length === 0) {
    return (
      <EmptyState icon={<Flag size={28} />}>
        このレースのメモはまだありません。
      </EmptyState>
    );
  }

  return <MemoList memos={items} origin={origin} />;
};
