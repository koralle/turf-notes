import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { RaceFields } from ".";
import { raceIncompleteMessage } from "../../lib/validation";
import type { MemoDraftErrors } from "../../lib/validation";

const ids = {
  date: "race-date",
  name: "race-name",
  number: "race-number",
  venue: "race-venue",
};

const emptyValue = { date: "", name: "", number: "", venue: "" };

const noErrors: MemoDraftErrors = {};

/** 値は親が持つので、テストでは useState で受けて送信も見られる形にする。 */
const Harness = ({
  errors = noErrors,
  onDateChange,
  onSubmitted,
}: {
  errors?: MemoDraftErrors;
  onDateChange?: (date: string) => void;
  onSubmitted?: () => void;
}) => {
  const [value, setValue] = useState(emptyValue);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmitted?.();
      }}
    >
      <RaceFields
        errors={errors}
        ids={ids}
        onDateChange={(date) => {
          setValue((prev) => ({ ...prev, date }));
          onDateChange?.(date);
        }}
        onNameChange={(name) => {
          setValue((prev) => ({ ...prev, name }));
        }}
        onNumberChange={(number) => {
          setValue((prev) => ({ ...prev, number }));
        }}
        onVenueChange={(venue) => {
          setValue((prev) => ({ ...prev, venue }));
        }}
        value={value}
      />
      <button type="submit">保存</button>
    </form>
  );
};

describe("RaceFields", () => {
  test("4項目はレースのグループにまとまり、3つ組の欠けは見出しの下に出る", async () => {
    await render(<Harness errors={{ race: raceIncompleteMessage }} />);

    await expect
      .element(page.getByRole("group", { name: "レース" }))
      .toBeVisible();
    await expect.element(page.getByText(raceIncompleteMessage)).toBeVisible();
  });

  test("レース名の Enter では送信しない（改行も変換確定も通す欄ではないため）", async () => {
    const onSubmitted = vi.fn<() => void>();

    await render(<Harness onSubmitted={onSubmitted} />);

    await userEvent.type(page.getByLabelText("レース名"), "天皇賞(秋){Enter}");

    await expect
      .element(page.getByLabelText("レース名"))
      .toHaveValue("天皇賞(秋)");
    expect(onSubmitted).not.toHaveBeenCalled();
  });

  test("開催日はセグメントに打ち込むと 1 つの日付になる", async () => {
    const onDateChange = vi.fn<(date: string) => void>();

    await render(<Harness onDateChange={onDateChange} />);

    // 日本語の並び（年・月・日）。打ち込むと次の欄へ送られる。
    const year = page.getByRole("spinbutton").first();

    await userEvent.click(year);
    await userEvent.type(year, "20261102");

    expect(onDateChange).toHaveBeenLastCalledWith("2026-11-02");
  });

  test("カレンダーを開くと日のグリッドが出る", async () => {
    await render(<Harness />);

    await userEvent.click(
      page.getByRole("button", { name: /カレンダーを開く/u })
    );

    // ポップオーバーはポータルに出るので、page から引く。
    await expect.element(page.getByRole("grid")).toBeVisible();
  });
});
