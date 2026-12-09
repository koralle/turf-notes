import { Link } from "@tanstack/react-router";
import type { Race } from "@turf-notes/api-contract/schemas";
import { raceBadgeClass, raceLabel } from "@turf-notes/ui-react";
import { css } from "styled-system/css";

const linkBadge = css({ textDecoration: "none" });

/** メモ詳細ではレースページへのリンクにする。 */
export const RaceBadgeLink = ({ race }: { race: Race }) => (
  <Link
    className={`${raceBadgeClass} ${linkBadge}`}
    params={{
      date: race.date,
      raceNumber: String(race.number),
      venue: race.venue,
    }}
    to="/races/$date/$venue/$raceNumber"
  >
    {raceLabel(race)}
  </Link>
);
