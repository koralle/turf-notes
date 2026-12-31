import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SelectField } from ".";
import { expectSameColor } from "../../lib/test-color";

const options = [
  { id: "東京", label: "東京" },
  { id: "京都", label: "京都" },
  { id: "阪神", label: "阪神" },
];

/** 値は親が持つので、テストでは useState で受けて onChange の引数も見られる形にする。 */
const Harness = ({
  initialValue = "",
  onChange,
}: {
  initialValue?: string;
  onChange?: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);

  return (
    <SelectField
      id="venue"
      label="競馬場"
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      options={options}
      placeholder="競馬場を選ぶ"
      value={value}
    />
  );
};

describe("SelectField", () => {
  test("ラベルは見た目に出さず、トリガーの名前として読ませる", async () => {
    const screen = await render(<Harness />);
    const trigger = screen.getByRole("button");

    await expect.element(trigger).toBeVisible();
    await expect.element(trigger).toHaveAccessibleName(/競馬場/u);
  });

  test("押すと選択肢が全部出る", async () => {
    const screen = await render(<Harness />);

    await userEvent.click(screen.getByRole("button"));

    await expect.element(page.getByRole("listbox")).toBeVisible();
    expect(page.getByRole("option").elements()).toHaveLength(options.length);
    await Promise.all(
      options.map(async (option) => {
        await expect
          .element(page.getByRole("option", { name: option.label }))
          .toBeVisible();
      })
    );
  });

  test("選択肢を選ぶと id（文字列）が渡り、閉じる", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(<Harness onChange={onChange} />);
    const trigger = screen.getByRole("button");

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("option", { name: "京都" }));

    expect(onChange).toHaveBeenLastCalledWith("京都");
    expect(page.getByRole("listbox").query()).toBeNull();
    await expect.element(trigger).toHaveTextContent("京都");
  });

  test("値が無ければ placeholder を出す", async () => {
    const screen = await render(<Harness />);

    await expect
      .element(screen.getByRole("button"))
      .toHaveTextContent("競馬場を選ぶ");
  });

  test("値があればそのラベルを出す", async () => {
    const screen = await render(<Harness initialValue="阪神" />);

    await expect.element(screen.getByRole("button")).toHaveTextContent("阪神");
  });

  test("無効時はトリガーが bgDisabled の面になる", async () => {
    const screen = await render(
      <SelectField
        id="venue"
        isDisabled
        label="競馬場"
        onChange={() => {}}
        options={options}
        placeholder="競馬場を選ぶ"
        value=""
      />
    );

    const trigger = screen.getByRole("button").element();

    const style = getComputedStyle(trigger);
    expectSameColor(style.backgroundColor, "bg-disabled");
    expectSameColor(style.color, "text-secondary");
    expect(style.cursor).toBe("default");
  });

  test("↑↓ で移動し、Enter で確定できる", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(<Harness onChange={onChange} />);

    screen.getByRole("button").element().focus();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");

    expect(onChange).toHaveBeenLastCalledWith("京都");
  });

  test("Esc で閉じる（選択は変わらない）", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(<Harness onChange={onChange} />);

    await userEvent.click(screen.getByRole("button"));
    await expect.element(page.getByRole("listbox")).toBeVisible();

    await userEvent.keyboard("{Escape}");

    expect(page.getByRole("listbox").query()).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  test("開いたときは今の値にフォーカスが合う", async () => {
    const screen = await render(<Harness initialValue="阪神" />);

    await userEvent.click(screen.getByRole("button"));

    await expect
      .element(page.getByRole("option", { name: "阪神" }))
      .toHaveFocus();
  });
});
