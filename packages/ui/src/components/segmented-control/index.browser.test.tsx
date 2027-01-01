import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SegmentedControl } from ".";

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

/** トークンの計算値を実際に解決して返す。色のリテラルをテストに書かないため（button と同じ流儀）。 */
const colorOf = (token: string) => {
  const probe = document.createElement("div");
  probe.style.backgroundColor = `var(--colors-${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).backgroundColor;
  probe.remove();
  expect(value).not.toBe("");

  return value;
};

/** 同じ色かを 1px の画素で比べる（計算値の書式は文脈しだいで変わるため文字列では比べない）。 */
const pixelOf = (color: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");

  if (context === null) {
    throw new Error("2D canvas is unavailable");
  }

  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);

  return [...context.getImageData(0, 0, 1, 1).data].join(",");
};

const expectSameColor = (actual: string, token: string) => {
  expect(pixelOf(actual)).toBe(pixelOf(colorOf(token)));
};

/** ラジオ本体（読み上げ用に隠れた input）から、見えている区画（label）を取る。 */
const labelOf = (radio: { element: () => Element }) => {
  const label = radio.element().closest("label");

  if (label === null) {
    throw new Error("区画の label が見つからない");
  }

  return label;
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

  test("帯は窪んだトレイで、選択中のつまみは紙の面に浮く", async () => {
    const screen = await render(<Harness initialValue="dark" />);

    // 区画の見た目は、見えている label（`data-selected` を持つ方）に付く。
    const knob = labelOf(screen.getByRole("radio", { name: "ダーク" }));
    const plain = labelOf(screen.getByRole("radio", { name: "ライト" }));
    const group = screen.getByRole("radiogroup").element();

    // 帯は inset 影のトレイ。未選択の区画は塗らない。
    expect(getComputedStyle(group).boxShadow).toContain("inset");
    expect(pixelOf(getComputedStyle(plain).backgroundColor)).toBe(
      pixelOf("transparent")
    );

    // 選択中は紙（bgSurface）の面と xs 影。緑の文字と太さで示す。
    expectSameColor(getComputedStyle(knob).backgroundColor, "bg-surface");
    expect(getComputedStyle(knob).boxShadow).not.toBe("none");
    expectSameColor(getComputedStyle(knob).color, "accent-text");

    // hover しても帯の塗り（bgHover）に戻らず、つまみのまま。
    await userEvent.hover(knob);
    expectSameColor(getComputedStyle(knob).backgroundColor, "bg-surface");
  });
});
