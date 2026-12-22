import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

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

/** 値は親が持つので、テストでは useState で受けて、渡した値も同時に見られる形にする。 */
const Harness = ({
  errors = noErrors,
  initialDate = "",
  onDateChange,
  onNameChange,
  onNumberChange,
  onSubmitted,
  onVenueChange,
}: {
  errors?: MemoDraftErrors;
  initialDate?: string;
  onDateChange?: (date: string) => void;
  onNameChange?: (name: string) => void;
  onNumberChange?: (number: string) => void;
  onSubmitted?: () => void;
  onVenueChange?: (venue: string) => void;
}) => {
  const [value, setValue] = useState({ ...emptyValue, date: initialDate });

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
          onNameChange?.(name);
        }}
        onNumberChange={(number) => {
          setValue((prev) => ({ ...prev, number }));
          onNumberChange?.(number);
        }}
        onVenueChange={(venue) => {
          setValue((prev) => ({ ...prev, venue }));
          onVenueChange?.(venue);
        }}
        value={value}
      />
      <button type="submit">保存</button>
    </form>
  );
};

const dateSegments = () => page.getByRole("spinbutton").elements();

describe("RaceFields", () => {
  test("4項目はレースのグループにまとまり、id は外から渡したものになる", async () => {
    await render(<Harness errors={{ race: raceIncompleteMessage }} />);

    await expect
      .element(page.getByRole("group", { name: "レース" }))
      .toBeVisible();
    await expect.element(page.getByText(raceIncompleteMessage)).toBeVisible();

    for (const id of Object.values(ids)) {
      expect(document.querySelector(`#${id}`)).not.toBeNull();
    }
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

  test("日付を空にすると空文字が渡る", async () => {
    const onDateChange = vi.fn<(date: string) => void>();

    await render(<Harness onDateChange={onDateChange} />);

    const year = page.getByRole("spinbutton").first();

    await userEvent.click(year);
    await userEvent.type(year, "20261102");

    // 年・月・日の数字を消し切ると、日付そのものが無くなる。
    // 1 つ消すたびにセグメントが描き直されるので、順に待つ。
    for (let pass = 0; pass < 3; pass += 1) {
      for (const index of [0, 1, 2]) {
        const segment = dateSegments()[index];

        if (segment !== undefined) {
          // oxlint-disable-next-line no-await-in-loop -- 消すたびに描き直されるので順に待つ
          await userEvent.type(segment, "{Backspace}{Backspace}");
        }
      }
    }

    expect(onDateChange).toHaveBeenLastCalledWith("");
  });

  test("カレンダーから日を選んでも同じ ISO 文字列が渡る", async () => {
    const onDateChange = vi.fn<(date: string) => void>();

    await render(
      <Harness initialDate="2026-11-02" onDateChange={onDateChange} />
    );

    await userEvent.click(
      page.getByRole("button", { name: /カレンダーを開く/u })
    );
    await expect.element(page.getByRole("grid")).toBeVisible();

    await userEvent.click(
      page.getByRole("button", { name: /2026年11月15日/u })
    );

    expect(onDateChange).toHaveBeenLastCalledWith("2026-11-15");
  });

  test("競馬場を選ぶと onChange に名前が渡る", async () => {
    const onVenueChange = vi.fn<(venue: string) => void>();

    const screen = await render(<Harness onVenueChange={onVenueChange} />);

    await userEvent.click(screen.getByRole("button", { name: /競馬場/u }));
    await userEvent.click(page.getByRole("option", { name: "東京" }));

    expect(onVenueChange).toHaveBeenLastCalledWith("東京");
  });

  test("レース番号は文字列で渡り、表示は R 付きになる", async () => {
    const onNumberChange = vi.fn<(number: string) => void>();

    const screen = await render(<Harness onNumberChange={onNumberChange} />);
    const trigger = screen.getByRole("button", { name: /レース番号/u });

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "11R" }));

    expect(onNumberChange).toHaveBeenLastCalledWith("11");
    await expect.element(trigger).toHaveTextContent("11R");
  });

  test("競馬場は「選択しない」で未選択に戻せる", async () => {
    const onVenueChange = vi.fn<(venue: string) => void>();

    const screen = await render(<Harness onVenueChange={onVenueChange} />);
    const trigger = screen.getByRole("button", { name: /競馬場/u });

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "東京" }));
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "選択しない" }));

    expect(onVenueChange).toHaveBeenLastCalledWith("");
    await expect.element(trigger).toHaveTextContent("競馬場");
  });

  test("レース番号は「選択しない」で未選択に戻せる", async () => {
    const onNumberChange = vi.fn<(number: string) => void>();

    const screen = await render(<Harness onNumberChange={onNumberChange} />);
    const trigger = screen.getByRole("button", { name: /レース番号/u });

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "11R" }));
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "選択しない" }));

    expect(onNumberChange).toHaveBeenLastCalledWith("");
    await expect.element(trigger).toHaveTextContent("R");
  });

  test("レース名の入力がそのまま渡る", async () => {
    const onNameChange = vi.fn<(name: string) => void>();

    await render(<Harness onNameChange={onNameChange} />);

    await userEvent.type(page.getByLabelText("レース名"), "天皇賞(秋)");

    expect(onNameChange).toHaveBeenLastCalledWith("天皇賞(秋)");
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

  test("項目ごとのエラーはそれぞれの欄に出る", async () => {
    await render(
      <Harness
        errors={{
          raceDate: "開催日を入れてください",
          raceName: "レース名が長すぎます",
        }}
      />
    );

    await expect
      .element(page.getByText("開催日を入れてください"))
      .toBeVisible();
    await expect.element(page.getByText("レース名が長すぎます")).toBeVisible();
  });

  test("エラーが無ければ何も出さない", async () => {
    await render(<Harness />);

    expect(page.getByRole("status").query()).toBeNull();
  });
});
