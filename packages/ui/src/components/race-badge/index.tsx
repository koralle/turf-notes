import type { Race } from "@turf-notes/api-contract/schemas";
import { css } from "styled-system/css";

import { fullDate } from "../../lib/date";

/** 2026年11月15日（日）京都11R エリザベス女王杯。レース名が無ければ「京都11R」まで。 */
export const raceLabel = (race: Race) =>
  `${fullDate(race.date)}${race.venue}${race.number}R${
    race.name === undefined ? "" : ` ${race.name}`
  }`;

export const raceBadgeClass = css({
  alignSelf: "flex-start",
  bg: "accentSubtle",
  // フォーカス中の検索候補（bg: accentSubtle）でも形が見えるよう hairline を足す。
  borderColor: "accentBorder",
  borderRadius: "pill",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "accentText",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  fontWeight: "bold",
  maxWidth: "100%",
  px: "md",
  py: "xs",
});

/** 一覧の行は行全体がメモへのリンクなので、バッジ自体はリンクにしない。 */
export const RaceBadge = ({ race }: { race: Race }) => (
  <div className={raceBadgeClass}>{raceLabel(race)}</div>
);
