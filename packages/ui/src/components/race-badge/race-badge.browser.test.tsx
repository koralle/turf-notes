import type { Race } from "@turf-notes/api-contract/schemas";
import { raceOf } from "@turf-notes/domain";
import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { RaceBadge } from ".";

/** 3つ組が欠けると raceOf は null を返す。テストの値は固定なので、欠けたら読み込み時に落とす。 */
const raceFixture = (fields: Parameters<typeof raceOf>[0]): Race => {
  const race = raceOf(fields);

  if (race === null) {
    throw new Error("レースの3つ組が欠けている");
  }

  return race;
};

describe("RaceBadge", () => {
  test("日付・競馬場・番号と、あればレース名を 1 行で出す", async () => {
    const screen = await render(
      <RaceBadge
        race={raceFixture({
          date: "2026-11-15",
          name: "エリザベス女王杯",
          number: 11,
          venue: "京都",
        })}
      />
    );

    await expect
      .element(screen.getByText("2026年11月15日（日）京都11R エリザベス女王杯"))
      .toBeVisible();
  });

  test("レース名が無ければ番号までで止める", async () => {
    const screen = await render(
      <RaceBadge
        race={raceFixture({ date: "2026-11-15", number: 8, venue: "東京" })}
      />
    );

    await expect
      .element(screen.getByText("2026年11月15日（日）東京8R"))
      .toBeVisible();
  });
});
