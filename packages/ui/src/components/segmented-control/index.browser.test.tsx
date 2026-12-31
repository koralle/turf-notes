import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SegmentedControl } from ".";
import { colorOf, expectSameColor, pixelOf } from "../../lib/test-color";

const options = [
  { id: "light", label: "ライト" },
  { id: "dark", label: "ダーク" },
  { id: "system", label: "システム" },
];

/** 値は親が持つので、テストでは useState で受けて onChange の引数も見られる形にする。 */
const Harness = ({
  initialValue = "system",
  onChange,
}: {
  initialValue?: string;
  onChange?: (id: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);

  return (
    <SegmentedControl
      label="外観"
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      options={options}
      value={value}
    />
  );
};

describe("SegmentedControl", () => {
  test("選択肢がラジオとして並び、帯の名前でまとまる", async () => {
    const screen = await render(<Harness />);
    const radiogroup = screen.getByRole("radiogroup");

    await expect.element(radiogroup).toHaveAccessibleName("外観");
    expect(screen.getByRole("radio").elements()).toHaveLength(options.length);
  });

  test("今の値だけが選ばれている", async () => {
    const screen = await render(<Harness initialValue="dark" />);

    await expect
      .element(screen.getByRole("radio", { name: "ダーク" }))
      .toBeChecked();
    await expect
      .element(screen.getByRole("radio", { name: "ライト" }))
      .not.toBeChecked();
  });

  test("選択中のつまみは accentBorder の非透明な枠で囲まれる", async () => {
    const screen = await render(<Harness initialValue="dark" />);

    // ラジオ本体は読み上げ用の隠し input なので、見た目を持つラベルを見る。
    const labelOf = (name: string) => {
      const label = screen.getByText(name).element().closest("label");

      if (label === null) {
        throw new Error(`${name} のラベルが見つからない`);
      }

      return label;
    };

    const selected = getComputedStyle(labelOf("ダーク"));
    const unselected = getComputedStyle(labelOf("ライト"));

    expectSameColor(selected.borderTopColor, "accent-border");
    expect(pixelOf(unselected.borderTopColor)).not.toBe(
      pixelOf(colorOf("accent-border"))
    );
  });

  test("押すと id が渡る", async () => {
    const onChange = vi.fn<(id: string) => void>();

    const screen = await render(<Harness onChange={onChange} />);

    // ラジオ本体は読み上げ用に隠れているので、見えているラベルを押す。
    await userEvent.click(screen.getByText("ライト"));

    expect(onChange).toHaveBeenLastCalledWith("light");
    await expect
      .element(screen.getByRole("radio", { name: "ライト" }))
      .toBeChecked();
  });

  test("←→ でフォーカスが移り、その場で選択も動く", async () => {
    const onChange = vi.fn<(id: string) => void>();

    const screen = await render(<Harness onChange={onChange} />);

    screen.getByRole("radio", { name: "システム" }).element().focus();
    await userEvent.keyboard("{ArrowLeft}");

    await expect
      .element(screen.getByRole("radio", { name: "ダーク" }))
      .toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith("dark");
  });
});
