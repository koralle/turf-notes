import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import {
  Button as AriaButton,
  Label,
  ProgressBar,
} from "react-aria-components";
import { css, cva, cx } from "styled-system/css";
import type { RecipeVariantProps } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

/**
 * ボタンの見た目。variant は色・枠・角丸、size は文字・余白・触れる高さを担う。
 * 数値は既存のボタン（設定の小ボタン、破棄バーの主要ボタン、一覧の続きを読む、
 * サインインの主要ボタン）からの集約。`Button` だけでなく、リンクのように
 * 振る舞う要素（トップの「新規メモ」）にも同じ見た目を付けるために公開する。
 */
export const buttonClass = cva({
  base: {
    // safe center は、内容がコンテナからはみ出すときに中央寄せで端が切れないようにする。
    alignItems: "safe center",
    cursor: "pointer",
    display: "inline-flex",
    fontWeight: 600,
    justifyContent: "safe center",
    // リンクに同じ見た目を付けたときに下線が出ないようにする（トップの「新規メモ」）。
    textDecoration: "none",
    whiteSpace: "nowrap",
    // ラベルの左右に入る lucide アイコンが、幅が足りないときに潰れないようにする。
    "& svg": { flexShrink: 0 },
    transitionDuration: "faster",
    transitionProperty:
      "transform, opacity, background-color, border-color, filter",
    transitionTimingFunction: "standard",
    "&[data-pressed]": { transform: "scale(0.97)" },
    // 無効時は opacity で薄めず、variant ごとの灰色へ寄せてコントラストを保つ。
    "&[data-disabled]": { cursor: "default" },
    "&[data-pending]": { cursor: "wait" },
    _focusVisible: {
      outline: "2px solid",
      outlineColor: "accent",
      outlineOffset: "2px",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "primary",
  },
  variants: {
    size: {
      lg: {
        fontSize: { base: "0.9375rem", md: "0.875rem" },
        gap: "sm",
        minH: "48px",
        px: "xl",
        py: "lg",
        // 指で触る端末では触れる高さを保ち、マウスの端末では字面の高さに合わせる。
        // 768px は panda の md。タブレット（768px 以上）も指で触るので消さない。
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      md: {
        fontSize: "0.84375rem",
        gap: "xs",
        minH: "44px",
        px: "xl",
        py: "md",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      sm: {
        fontSize: "0.8125rem",
        gap: "xs",
        minH: "44px",
        px: "lg",
        py: "sm",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
    },
    variant: {
      danger: {
        color: "danger",
        _hover: { bg: "red.50" },
        "&[data-disabled]": { color: "fgFaint" },
        "&[data-disabled]:hover": { bg: "transparent" },
      },
      // 確認ダイアログの「削除」など、押すと取り返しがつかない確定。
      // 赤い文字だけだとキャンセルより弱く見えるので、塗りで押せる場所だと分かる形にする。
      dangerSolid: {
        bg: "danger",
        border: "none",
        borderRadius: "10px",
        color: "#fff",
        _hover: { filter: "brightness(0.92)" },
        "&[data-disabled]": { bg: "gray.10", color: "fgMuted" },
        "&[data-disabled]:hover": { filter: "none" },
      },
      ghost: {
        color: "fgMuted",
        _hover: { bg: "surfaceSubtle", color: "fg" },
        "&[data-disabled]": { color: "fgFaint" },
        "&[data-disabled]:hover": { bg: "transparent", color: "fgFaint" },
      },
      outline: {
        bg: "surface",
        borderColor: "border",
        borderRadius: "10px",
        borderStyle: "solid",
        borderWidth: "1px",
        _hover: { bg: "surfaceSubtle", borderColor: "gray.40" },
        "&[data-disabled]": { color: "fgFaint" },
        "&[data-disabled]:hover": { bg: "surface", borderColor: "border" },
      },
      primary: {
        bg: "accent",
        border: "none",
        borderRadius: "10px",
        boxShadow: "0 1px 2px rgb(28 27 23 / 0.12)",
        color: "#fff",
        _hover: { bg: "green.70" },
        "&[data-disabled]": { bg: "gray.10", color: "fgMuted" },
        "&[data-disabled]:hover": { bg: "gray.10" },
      },
      subtle: {
        bg: "accentSubtle",
        border: "none",
        borderRadius: "8px",
        color: "accent",
        _hover: { filter: "brightness(0.95)" },
        "&[data-disabled]": { bg: "surfaceSubtle", color: "fgMuted" },
        "&[data-disabled]:hover": { filter: "none" },
      },
    },
  },
});

const spinner = css({
  animationDuration: "1s",
  animationIterationCount: "infinite",
  animationName: "spin",
  animationTimingFunction: "linear",
  display: "inline-flex",
  flexShrink: 0,
});

// ref と isPending を通すため、レンダリングする要素の props から作る。
export type ButtonProps = Omit<
  ComponentProps<typeof AriaButton>,
  "children" | "className"
> & {
  children?: ReactNode;
  className?: string;
  size?: RecipeVariantProps<typeof buttonClass>["size"];
  variant?: RecipeVariantProps<typeof buttonClass>["variant"];
};

/** 基本のボタン。データ取得と遷移は持たず、押下と見た目だけを担う。 */
export const Button = ({
  children,
  className,
  isPending,
  size,
  variant,
  ...props
}: ButtonProps) => {
  // pending 時、RAC はこの ProgressBar の id をボタンの aria-labelledby に足す。
  // 描画しないと参照先が消えて a11y 違反になるため、非表示で同居させる。
  const contents =
    isPending === true ? (
      <>
        <ProgressBar className={visuallyHidden()} isIndeterminate>
          <Label>読み込み中</Label>
        </ProgressBar>
        <span aria-hidden="true" className={spinner}>
          <LoaderCircle size={14} />
        </span>
        {children}
      </>
    ) : (
      children
    );

  return (
    <AriaButton
      {...props}
      className={cx(buttonClass({ size, variant }), className)}
      {...(isPending === undefined ? {} : { isPending })}
    >
      {contents}
    </AriaButton>
  );
};
