import { EllipsisVertical } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { css, cva, cx } from "styled-system/css";

const trigger = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  h: { base: "44px", md: "36px" },
  justifyContent: "center",
  transitionDuration: "faster",
  transitionProperty: "transform, background-color",
  transitionTimingFunction: "standard",
  w: { base: "44px", md: "36px" },
  "&[data-pressed]": { transform: "scale(0.97)" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  _pointerCoarse: { h: "44px", w: "44px" },
});

const popover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
  minW: "168px",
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
    borderRadius: "8px",
    color: "textPrimary",
    cursor: "pointer",
    display: "flex",
    fontSize: "0.84375rem",
    fontWeight: 500,
    gap: "md",
    minH: { base: "44px", md: "36px" },
    outline: "none",
    px: "lg",
    "& svg": { flexShrink: 0 },
    "&[data-focused]": { bg: "bgHover" },
    // 面の差（bgHover と bgSurface は 1.4〜1.6:1）だけではフォーカスが見えないので、
    // 他の操作部品と同じリングを内側に重ねる。
    _focusVisible: {
      outline: "2px solid",
      outlineColor: "focusRing",
      outlineOffset: "-2px",
    },
    _pointerCoarse: { minH: "44px" },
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

/**
 * 溢れる操作を開く「…」ボタン。開閉とキーボード操作は react-aria が持ち、
 * 右寄せで開く。項目のアイコンとラベルは呼び出し側が差し込む。
 */
export const Menu = ({
  children,
  label,
  onAction,
}: {
  children: ReactNode;
  /** トリガーの読み上げ名（例: その他の操作）。 */
  label: string;
  /** 選ばれた項目の id を知らせる。 */
  onAction: (id: string) => void;
}) => (
  <MenuTrigger>
    <AriaButton aria-label={label} className={trigger}>
      <EllipsisVertical aria-hidden="true" size={20} />
    </AriaButton>
    <Popover className={popover} placement="bottom end">
      <AriaMenu
        className={list}
        onAction={(key) => {
          onAction(String(key));
        }}
      >
        {children}
      </AriaMenu>
    </Popover>
  </MenuTrigger>
);

export type MenuItemProps = Omit<
  ComponentProps<typeof AriaMenuItem>,
  "children" | "className"
> & {
  children?: ReactNode;
  /** 削除など破壊的な項目。赤字にし、フォーカス時の面も赤系にする。 */
  danger?: boolean;
};

export const MenuItem = ({ children, danger, ...props }: MenuItemProps) => (
  <AriaMenuItem {...props} className={cx(itemClass({ danger }))}>
    {children}
  </AriaMenuItem>
);
