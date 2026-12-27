import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { EmptyState, MobileHeader, fullDate } from "@turf-notes/ui";
import { Flag } from "lucide-react";
import { css } from "styled-system/css";

import { MemoList } from "../../../../../../../../features/memo/memo-row";
import { MobileSearchButton } from "../../../../../../../../features/search";

const head = css({
  px: "page",
  pt: { base: "lg", md: "2xl" },
});

const timeline = css({
  pb: {
    base: "calc(var(--spacing-3xl) + env(safe-area-inset-bottom))",
    md: "lg",
  },
  pt: { base: "xs", md: "lg" },
  px: "page",
});

interface RaceViewProps {
  date: string;
  venue: string;
  raceNumber: string;
  items: MemoSummary[];
}

export const RaceView = ({ date, venue, raceNumber, items }: RaceViewProps) => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const raceName = items.find((item) => item.race?.name !== undefined)?.race
    ?.name;

  return (
    <>
      <MobileHeader
        note={items.length === 0 ? undefined : `${items.length}件`}
        onBack={() => {
          if (canGoBack) {
            router.history.back();
          } else {
            void navigate({ to: "/" });
          }
        }}
        search={<MobileSearchButton />}
        title="レース"
      />
      <div className={head}>
        <div
          className={css({
            alignItems: "center",
            color: "textTertiary",
            display: { base: "none", md: "flex" },
            fontSize: "meta",
            gap: "xs",
            letterSpacing: "0.08em",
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
          })}
        >
          {fullDate(date)} {venue} {raceNumber}R
        </h1>
        {raceName === undefined || raceName === null ? null : (
          <div
            className={css({
              color: "textSecondary",
              fontSize: "meta",
              mt: "xs",
            })}
          >
            {raceName}
          </div>
        )}
      </div>
      <div className={timeline}>
        {items.length === 0 ? (
          <EmptyState icon={<Flag size={28} />}>
            このレースのメモはまだありません。
          </EmptyState>
        ) : (
          <MemoList memos={items} />
        )}
      </div>
    </>
  );
};
