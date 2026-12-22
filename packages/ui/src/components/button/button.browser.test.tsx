import { ChevronRight, Save } from "lucide-react";
import { css } from "styled-system/css";
import { describe, expect, test, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Button, buttonClass } from ".";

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

describe("Button", () => {
  test("既定は主要ボタンで、押すと onPress が発火する", async () => {
    const onPress = vi.fn<() => void>();

    const screen = await render(<Button onPress={onPress}>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" }).element();

    // accentSolid。
    expect(getComputedStyle(button).backgroundColor).toBe(
      colorOf("accent-solid")
    );
    expect(getComputedStyle(button).fontWeight).toBe("600");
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

  test("variant で見た目が変わる", async () => {
    const screen = await render(
      <>
        <Button variant="outline">もっと見る</Button>
        <Button variant="subtle">追加</Button>
        <Button variant="ghost">やめる</Button>
        <Button variant="danger">削除</Button>
      </>
    );

    const outline = screen
      .getByRole("button", { name: "もっと見る" })
      .element();

    // bgSurface の上に borderDefault の枠。
    expect(getComputedStyle(outline).backgroundColor).toBe(
      colorOf("bg-surface")
    );
    expect(getComputedStyle(outline).borderTopColor).toBe(
      colorOf("border-default")
    );

    const subtle = screen.getByRole("button", { name: "追加" }).element();
    // accentSubtle。
    expect(getComputedStyle(subtle).backgroundColor).toBe(
      colorOf("accent-subtle")
    );

    const ghost = screen.getByRole("button", { name: "やめる" }).element();
    // textSecondary。
    expect(getComputedStyle(ghost).color).toBe(colorOf("text-secondary"));

    const danger = screen.getByRole("button", { name: "削除" }).element();
    // dangerText。
    expect(getComputedStyle(danger).color).toBe(colorOf("danger-text"));
  });

  test("無効時は data-disabled が付き、灰色になっても文字は薄くならない", async () => {
    const screen = await render(<Button isDisabled>保存</Button>);

    const button = screen.getByRole("button", { name: "保存" });

    await expect.element(button).toHaveAttribute("data-disabled", "true");
    expect(button.element().hasAttribute("disabled")).toBe(true);
    // opacity では薄めず、textSecondary の文字でコントラストを保つ。
    expect(getComputedStyle(button.element()).opacity).toBe("1");
    expect(getComputedStyle(button.element()).color).toBe(
      colorOf("text-secondary")
    );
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
    expect(getComputedStyle(subtle).backgroundColor).toBe(colorOf("bg-sunken"));
    expect(getComputedStyle(subtle).color).toBe(colorOf("text-secondary"));
    const ghost = screen.getByRole("button", { name: "やめる" }).element();
    expect(getComputedStyle(ghost).color).toBe(colorOf("text-tertiary"));
    const danger = screen.getByRole("button", { name: "削除" }).element();
    expect(getComputedStyle(danger).color).toBe(colorOf("text-tertiary"));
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

  test("className は既定の見た目に足される", async () => {
    const screen = await render(
      <Button className="custom-marker">保存</Button>
    );

    const button = screen.getByRole("button", { name: "保存" }).element();

    expect(button.classList.contains("custom-marker")).toBe(true);
    expect(getComputedStyle(button).backgroundColor).toBe(
      colorOf("accent-solid")
    );
  });

  test("buttonClass は button 以外の要素（リンク）にも付けられる", async () => {
    const screen = await render(
      <a className={buttonClass({ variant: "primary" })} href="/">
        新規メモ
      </a>
    );

    const link = screen.getByRole("link", { name: "新規メモ" }).element();

    expect(getComputedStyle(link).backgroundColor).toBe(
      colorOf("accent-solid")
    );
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

  test("size で文字・余白・アイコンとの間隔が変わる", async () => {
    const screen = await render(
      <>
        <Button size="sm">小</Button>
        <Button size="lg">大</Button>
      </>
    );

    const small = screen.getByRole("button", { name: "小" }).element();

    expect(getComputedStyle(small).fontSize).toBe("13px");
    expect(getComputedStyle(small).paddingTop).toBe("6px");

    const large = screen.getByRole("button", { name: "大" }).element();

    expect(getComputedStyle(large).fontSize).toBe("15px");
    expect(getComputedStyle(large).paddingTop).toBe("12px");
    expect(getComputedStyle(large).columnGap).toBe("6px");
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
