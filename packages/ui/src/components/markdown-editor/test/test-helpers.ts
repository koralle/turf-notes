import { createElement, Fragment, useState } from "react";
import { expect } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from "../index";

const Harness = ({
  initialValue = "",
  onChange,
}: {
  initialValue?: string;
  onChange?: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  const [host, setHost] = useState<HTMLElement | null>(null);

  return createElement(
    Fragment,
    null,
    createElement(MarkdownEditor, {
      "aria-label": "本文",
      id: "body",
      mobileToolbarContainer: host ?? undefined,
      onChange: (next: string) => {
        setValue(next);
        onChange?.(next);
      },
      placeholder: "レースの感想",
      value,
    }),
    createElement("output", null, value),
    createElement("div", { ref: setHost })
  );
};

const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);

export const renderEditor = async (initialValue: string) => {
  const screen = await render(createElement(Harness, { initialValue }));

  await expect
    .element(screen.getByRole("textbox", { name: "本文" }))
    .toBeVisible();

  return screen;
};

export const modKey = isMac ? "Meta" : "Control";

export const selectAllInEditor = async () => {
  await userEvent.click(page.getByRole("textbox", { name: "本文" }));
  await userEvent.keyboard(`{${modKey}>}a{/${modKey}}`);
};

export const clearEditor = async () => {
  await userEvent.click(page.getByRole("textbox", { name: "本文" }));
  await userEvent.keyboard(`{${modKey}>}a{/${modKey}}{Backspace}`);
};

export const linkMarkdown = "詳しくは [JRA](https://www.jra.go.jp/) を見る。";

export const isEditorFocused = () =>
  document.activeElement?.classList.contains("ProseMirror") === true;

export const firstHeaderCell = (container: ParentNode): HTMLElement => {
  const cell = container.querySelector("th");

  if (!(cell instanceof HTMLElement)) {
    throw new TypeError("ヘッダーセルが見つからない");
  }

  return cell;
};

export const transparentColor = "rgba(0, 0, 0, 0)";

export const cssValue = (
  property: "color" | "backgroundColor" | "boxShadow",
  variable: string
): string => {
  const probe = document.createElement("span");

  probe.style[property] = `var(${variable})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];

  probe.remove();

  return value;
};

export const buttonVisual = (element: Element) => {
  const style = getComputedStyle(element);

  return {
    bg: style.backgroundColor,
    color: style.color,
    opacity: style.opacity,
  };
};

export const tableTextMatrix = (container: ParentNode): string[][] =>
  [...container.querySelectorAll("tr")].map((row) =>
    [...row.children].map((cell) => cell.textContent.trim())
  );

export const openTableMenu = async () => {
  await userEvent.click(page.getByRole("button", { name: "表の操作" }));
  await expect
    .element(page.getByRole("menu", { name: "表の操作" }))
    .toBeVisible();
};

export const confirmTableDelete = async () => {
  const dialog = page.getByRole("alertdialog", { name: "表を削除" });

  await expect.element(dialog).toBeVisible();
  await userEvent.click(dialog.getByRole("button", { name: "表を削除" }));
  await expect.element(dialog).not.toBeInTheDocument();
};

export const dispatchContextMenu = (
  target: Element,
  x?: number,
  y?: number
): boolean => {
  const rect = target.getBoundingClientRect();

  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    button: 2,
    cancelable: true,
    clientX: x ?? rect.left + rect.width / 2,
    clientY: y ?? rect.top + rect.height / 2,
  });

  return target.dispatchEvent(event);
};
