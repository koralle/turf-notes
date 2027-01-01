import { ChevronRight, Save } from "lucide-react";
import { css } from "styled-system/css";
import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Button, buttonClass } from ".";

/** 計算値の `13.058px` から数値を取る（流体の段はビューポートで端数が付く）。 */
const fontSizePx = (element: Element) =>
  Number(getComputedStyle(element).fontSize.replace("px", ""));

/** トークンの計算値を実際に解決して返す。色のリテラルをテストに書かないため。 */
const colorOf = (token: string) => {
  const probe = document.createElement("div");
  probe.style.backgroundColor = `var(--colors-${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).backgroundColor;
  probe.remove();
  expect(value).not.toBe("");

  return value;
};

/**
 * 同じ色かどうかを、文字列ではなく 1px に塗った画素で比べる。
 * ブラウザは計算値の書式を文脈しだいで `oklch(...)` にも `oklab(...)` にも変えるので、
 * 文字列の一致で比べると環境によって落ちる（CI の UI package で実際に起きた）。
 */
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

describe("Button", () => {
  test("既定は主要ボタンで、押すと onPress が発火する", async () => {
    const onPress = vi.fn<() => void>();

    const screen = await render(<Button onPress={onPress}>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" }).element();

    // accentSolid。
    expectSameColor(getComputedStyle(button).backgroundColor, "accent-solid");
    expect(getComputedStyle(button).fontWeight).toBe("700");
    // form の中に置いても、押したときに送信しない既定。
    expect(button.getAttribute("type")).toBe("button");

    await userEvent.click(screen.getByRole("button", { name: "保存" }));

    expect(onPress).toHaveBeenCalledOnce();
  });

  test("キーボードの Enter でも発火する", async () => {
    const onPress = vi.fn<() => void>();

    const screen = await render(<Button onPress={onPress}>保存</Button>);

    screen.getByRole("button", { name: "保存" }).element().focus();
    await userEvent.keyboard("{Enter}");

    expect(onPress).toHaveBeenCalledOnce();
  });

  test("Tab でフォーカスでき、輪郭が出て、Space でも発火する", async () => {
    const onPress = vi.fn<() => void>();

    const screen = await render(<Button onPress={onPress}>保存</Button>);

    await userEvent.tab();

    const button = screen.getByRole("button", { name: "保存" }).element();

    expect(button).toBe(document.activeElement);

    const style = getComputedStyle(button);

    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineOffset).toBe("2px");

    await userEvent.keyboard("{ }");

    expect(onPress).toHaveBeenCalledOnce();
  });

  test("outline は押下のときだけ面を沈めて内側に影を敷く", async () => {
    const screen = await render(<Button variant="outline">もっと見る</Button>);
    const button = screen.getByRole("button", { name: "もっと見る" }).element();

    // 通常は影なし（分離は borderDefault の 1px が担う）。
    expect(getComputedStyle(button).boxShadow).toBe("none");
    expectSameColor(getComputedStyle(button).backgroundColor, "bg-surface");

    // 押下は bgSunken + inset。キーを押したまま（押下中）の状態で読む。
    // 面は `faster`（110ms）で遷移するので、遷移後を待ってから比べる。
    button.focus();
    await userEvent.keyboard("{Space>}");
    await expect
      .element(screen.getByRole("button"))
      .toHaveAttribute("data-pressed", "true");
    await expect
      .poll(() => pixelOf(getComputedStyle(button).backgroundColor))
      .toBe(pixelOf(colorOf("bg-sunken")));
    expect(getComputedStyle(button).boxShadow).toContain("inset");

    await userEvent.keyboard("{/Space}");
  });

  test("無効時は data-disabled が付き、灰色になっても文字は薄くならない", async () => {
    const screen = await render(<Button isDisabled>保存</Button>);

    const button = screen.getByRole("button", { name: "保存" });

    await expect.element(button).toHaveAttribute("data-disabled", "true");
    expect(button.element().hasAttribute("disabled")).toBe(true);
    // opacity では薄めず、textSecondary の文字でコントラストを保つ。
    expect(getComputedStyle(button.element()).opacity).toBe("1");
    expectSameColor(getComputedStyle(button.element()).color, "text-secondary");
  });

  test("subtleとghostとdangerの無効色もコントラストを保つ", async () => {
    const screen = await render(
      <>
        <Button isDisabled variant="subtle">
          追加
        </Button>
        <Button isDisabled variant="ghost">
          やめる
        </Button>
        <Button isDisabled variant="danger">
          削除
        </Button>
      </>
    );

    // subtle は bgSunken の面に textSecondary、ghost は textTertiary。
    const subtle = screen.getByRole("button", { name: "追加" }).element();
    expectSameColor(getComputedStyle(subtle).backgroundColor, "bg-sunken");
    expectSameColor(getComputedStyle(subtle).color, "text-secondary");
    const ghost = screen.getByRole("button", { name: "やめる" }).element();
    expectSameColor(getComputedStyle(ghost).color, "text-tertiary");
    const danger = screen.getByRole("button", { name: "削除" }).element();
    expectSameColor(getComputedStyle(danger).color, "text-tertiary");
  });

  test("pending 時は読み込み中のプログレスバーが同居する", async () => {
    const screen = await render(<Button isPending>保存しています</Button>);

    const progressbar = screen.getByRole("progressbar", {
      name: "読み込み中",
    });

    expect(progressbar.element().textContent).toContain("読み込み中");

    const spinner = progressbar
      .element()
      .closest("button")
      ?.querySelector('[aria-hidden="true"]');

    expect(spinner).not.toBeNull();
  });

  test("角丸は variant と size によらず同じ段", async () => {
    // 角丸を variant ごとに書いていた頭は、地を持たない danger / ghost の hover 面だけ
    // 四角く出た。base 1 箇所に寄せたので、variant を増やして書き忘れてもここで落ちる。
    const screen = await render(
      <>
        <Button>a</Button>
        <Button variant="outline">b</Button>
        <Button variant="subtle">c</Button>
        <Button variant="ghost">d</Button>
        <Button variant="danger">e</Button>
        <Button variant="dangerSolid">f</Button>
        <Button aria-label="g" size="icon" />
        <Button size="lg" variant="ghost">
          h
        </Button>
      </>
    );

    const buttons = [...screen.container.querySelectorAll("button")];

    expect(buttons).toHaveLength(8);
    const primary = screen.getByRole("button", { name: "a" }).element();
    const want = getComputedStyle(primary).borderRadius;

    // 当てなければ 0px になるので、トークンが解決していることを先に見る。
    expect(want).not.toBe("0px");
    expect(want).not.toBe("");

    for (const button of buttons) {
      expect(getComputedStyle(button).borderRadius).toBe(want);
    }
  });

  test("className は既定の見た目に足される", async () => {
    const screen = await render(
      <Button className="custom-marker">保存</Button>
    );

    const button = screen.getByRole("button", { name: "保存" }).element();

    expect(button.classList.contains("custom-marker")).toBe(true);
    expectSameColor(getComputedStyle(button).backgroundColor, "accent-solid");
  });

  test("buttonClass は button 以外の要素（リンク）にも付けられる", async () => {
    const screen = await render(
      <a className={buttonClass({ variant: "primary" })} href="/">
        新規メモ
      </a>
    );

    const link = screen.getByRole("link", { name: "新規メモ" }).element();

    expectSameColor(getComputedStyle(link).backgroundColor, "accent-solid");
  });

  test("ラベルの左右のアイコンは潰れず、間隔が付いて、ラベルは折り返さない", async () => {
    const screen = await render(
      <Button>
        <Save aria-hidden="true" size={14} />
        保存
        <ChevronRight aria-hidden="true" size={14} />
      </Button>
    );

    const button = screen.getByRole("button", { name: "保存" }).element();

    expect(getComputedStyle(button).columnGap).toBe("4px");
    expect(getComputedStyle(button).whiteSpace).toBe("nowrap");

    for (const icon of button.querySelectorAll("svg")) {
      expect(getComputedStyle(icon).flexShrink).toBe("0");
    }
  });

  test("size で文字サイズが流体の段の間で変わる", async () => {
    const screen = await render(
      <>
        <Button size="sm">小</Button>
        <Button size="lg">大</Button>
      </>
    );

    // sm は ui（13〜14px）、lg は prose（15〜16px）。clamp なのでビューポートで
    // 値が変わる。固定値を書かず、段の範囲と大小関係で見る。
    const small = fontSizePx(
      screen.getByRole("button", { name: "小" }).element()
    );

    const large = fontSizePx(
      screen.getByRole("button", { name: "大" }).element()
    );

    expect(small).toBeGreaterThanOrEqual(13);
    expect(small).toBeLessThanOrEqual(14);
    expect(large).toBeGreaterThanOrEqual(15);
    expect(large).toBeLessThanOrEqual(16);
    expect(large).toBeGreaterThan(small);
  });

  test("size で余白とアイコンとの間隔が変わる", async () => {
    const screen = await render(
      <>
        <Button size="sm">小</Button>
        <Button size="lg">大</Button>
      </>
    );

    expect(
      getComputedStyle(screen.getByRole("button", { name: "小" }).element())
        .paddingTop
    ).toBe("6px");

    const large = getComputedStyle(
      screen.getByRole("button", { name: "大" }).element()
    );

    expect(large.paddingTop).toBe("12px");
    expect(large.columnGap).toBe("6px");
  });

  test("全幅でもラベルが横・縦とも中央に来る", async () => {
    const screen = await render(
      <div style={{ width: "320px" }}>
        <Button className={css({ w: "100%" })}>
          <span>保存</span>
        </Button>
      </div>
    );

    const button = screen.getByRole("button", { name: "保存" }).element();
    const range = document.createRange();
    range.selectNodeContents(button);

    const labelRect = range.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();

    const labelCenterX = (labelRect?.left ?? 0) + (labelRect?.width ?? 0) / 2;
    const labelCenterY = (labelRect?.top ?? 0) + (labelRect?.height ?? 0) / 2;
    const buttonCenterX = buttonRect.left + buttonRect.width / 2;
    const buttonCenterY = buttonRect.top + buttonRect.height / 2;

    expect(
      Math.abs(labelCenterX - buttonCenterX),
      `横ずれ ${labelCenterX - buttonCenterX}px`
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(labelCenterY - buttonCenterY),
      `縦ずれ ${labelCenterY - buttonCenterY}px`
    ).toBeLessThanOrEqual(1);
  });
});
