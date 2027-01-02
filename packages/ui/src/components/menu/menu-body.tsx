import type { RefObject } from "react";
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  Popover,
} from "react-aria-components";
import { css, cva, cx } from "styled-system/css";

import type { MenuAction } from "./index";

const popover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  minW: "menuMin",
  overscrollBehavior: "contain",
  p: "xs",
  zIndex: 30,
  "&[data-entering]": {
    animationDuration: "fast",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "enter",
  },
  "&[data-exiting]": {
    animationDuration: "fastest",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

const list = css({
  display: "flex",
  flexDirection: "column",
  outline: "none",
});

const itemClass = cva({
  base: {
    alignItems: "center",
    borderRadius: "sm",
    color: "textPrimary",
    cursor: "pointer",
    display: "flex",
    fontSize: "ui",
    fontWeight: "normal",
    gap: "md",
    minH: { base: "touchTarget", md: "controlLg" },
    outline: "none",
    px: "lg",
    "& svg": { flexShrink: 0 },
    "&[data-focused]": { bg: "bgHover" },
    // 面の差（bgHover と bgSurface は 1.4〜1.6:1）だけではフォーカスが見えないので、
    // 他の操作部品と同じリングを内側に重ねる。
    _focusVisible: {
      outline: "focusRing",
      outlineColor: "focusRing",
      outlineOffset: "-hair",
    },
    _pointerCoarse: { minH: "touchTarget" },
  },
  variants: {
    danger: {
      true: {
        color: "dangerText",
        "&[data-focused]": { bg: "dangerSubtle" },
      },
    },
  },
});

/** メニューのポップオーバー本体。開くまで読み込まない（`../index` から lazy で呼ぶ）。 */
export const MenuBody = ({
  autoFocus,
  isOpen,
  items,
  labelId,
  menuId,
  onAction,
  onOpenChange,
  triggerRef,
}: {
  autoFocus: "first" | "last";
  isOpen: boolean;
  items: MenuAction[];
  labelId: string;
  menuId: string;
  onAction: (id: string) => void;
  onOpenChange: (isOpen: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}) => (
  <Popover
    aria-labelledby={labelId}
    className={popover}
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    placement="bottom end"
    restoreFocus={triggerRef}
    triggerRef={triggerRef}
  >
    <AriaMenu
      aria-labelledby={labelId}
      autoFocus={autoFocus}
      className={list}
      id={menuId}
      onAction={(key) => {
        onAction(String(key));
      }}
      onClose={() => {
        onOpenChange(false);
      }}
    >
      {items.map((item) => (
        <AriaMenuItem
          className={cx(itemClass({ danger: item.danger }))}
          id={item.id}
          key={item.id}
          textValue={item.label}
        >
          {item.icon}
          {item.label}
        </AriaMenuItem>
      ))}
    </AriaMenu>
  </Popover>
);
