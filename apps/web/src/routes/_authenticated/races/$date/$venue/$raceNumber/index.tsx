import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  useCanGoBack,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { RaceKey } from "@turf-notes/domain";
import { raceKeyOf } from "@turf-notes/domain";
import { EmptyState, MobileHeader, fullDate } from "@turf-notes/ui";
import { Flag } from "lucide-react";
import { css } from "styled-system/css";

import { ReadError } from "../../../../../../components/query-fallbacks";
import { MemoList } from "../../../../../../features/memo/memo-row";
import { MobileSearchButton } from "../../../../../../features/search";
import { raceMemosQuery } from "../../../../../../rpc/queries";

export const Route = createFileRoute(
  "/_authenticated/races/$date/$venue/$raceNumber/"
)({
  loader: async ({ context, params }) => {
    const race = raceKeyOf({
      date: params.date,
      number: params.raceNumber,
      venue: params.venue,
    });

    if (race !== null) {
      await context.queryClient.query(raceMemosQuery(race));
    }
  },
  errorComponent: ReadError,
  // レース名は一覧から拾わず URL の3つ組だけで作る（取得前でも同じタイトルになる）。
  head: ({ params }) => ({
    meta: [
      {
        title: `${fullDate(params.date)} ${params.venue} ${params.raceNumber}R · Turf Notes`,
      },
    ],
  }),
  component: RacePage,
});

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

function RacePage() {
  const { date, venue, raceNumber } = Route.useParams();
  const race = raceKeyOf({ date, number: raceNumber, venue });

  // 3つ組が URL として不正なら、問い合わせずに空の一覧として出す。
  if (race === null) {
    return (
      <RaceView date={date} items={[]} raceNumber={raceNumber} venue={venue} />
    );
  }

  return (
    <RaceMemos date={date} race={race} raceNumber={raceNumber} venue={venue} />
  );
}

const RaceMemos = ({
  date,
  venue,
  raceNumber,
  race,
}: {
  date: string;
  venue: string;
  raceNumber: string;
  race: RaceKey;
}) => {
  const memoList = useSuspenseQuery(raceMemosQuery(race));

  return (
    <RaceView
      date={date}
      items={memoList.data.items}
      raceNumber={raceNumber}
      venue={venue}
    />
  );
};

const RaceView = ({
  date,
  venue,
  raceNumber,
  items,
}: {
  date: string;
  venue: string;
  raceNumber: string;
  items: MemoSummary[];
}) => {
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
