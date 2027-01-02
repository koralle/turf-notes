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
    fontWeight: "bold",
    justifyContent: "safe center",
    // リンクに同じ見た目を付けたときに下線が出ないようにする（トップの「新規メモ」）。
    textDecoration: "none",
    whiteSpace: "nowrap",
    // ラベルの左右に入る lucide アイコンが、幅が足りないときに潰れないようにする。
    "& svg": { flexShrink: 0 },
    transitionDuration: "faster",
    transitionProperty:
      "transform, opacity, background-color, border-color, box-shadow, filter",
    transitionTimingFunction: "standard",
    "&[data-pressed]": { transform: "scale(0.97)" },
    // 無効時は opacity で薄めず、variant ごとの灰色へ寄せてコントラストを保つ。
    "&[data-disabled]": { cursor: "default" },
    "&[data-pending]": { cursor: "wait" },
    // 角丸は variant でも size でも変えない（全ボタンが同じ段）。variant ごとに書くと、
    // 地を持たない variant の hover 面だけ四角く出る（ghost / danger で実際に起きた）。
    borderRadius: "sm",
    _focusVisible: {
      outline: "focusRing",
      outlineColor: "focusRing",
      outlineOffset: "hair",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "primary",
  },
  variants: {
    size: {
      icon: {
        flexShrink: 0,
        h: "touchTarget",
        p: 0,
        w: "touchTarget",
      },
      lg: {
        fontSize: "prose",
        gap: "sm",
        minH: "controlXl",
        px: "xl",
        py: "lg",
        // 指で触る端末では触れる高さを保ち、マウスの端末では字面の高さに合わせる。
        // 768px は panda の md。タブレット（768px 以上）も指で触るので消さない。
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      md: {
        fontSize: "ui",
        gap: "xs",
        minH: "touchTarget",
        px: "xl",
        py: "md",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      sm: {
        fontSize: "ui",
        gap: "xs",
        minH: "touchTarget",
        px: "lg",
        py: "sm",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
    },
    variant: {
      danger: {
        color: "dangerText",
        _hover: { bg: "dangerSubtle" },
        "&[data-disabled]": { color: "textTertiary" },
        "&[data-disabled]:hover": { bg: "transparent" },
      },
      // 確認ダイアログの「削除」など、押すと取り返しがつかない確定。
      // 赤い文字だけだとキャンセルより弱く見えるので、塗りで押せる場所だと分かる形にする。
      dangerSolid: {
        bg: "dangerSolid",
        border: "none",
        color: "dangerOnSolid",
        _hover: { bg: "dangerSolidHover" },
        "&[data-disabled]": { bg: "bgDisabled", color: "textSecondary" },
        "&[data-disabled]:hover": { bg: "bgDisabled" },
      },
      ghost: {
        color: "textSecondary",
        _hover: { bg: "bgHover", color: "textPrimary" },
        "&[data-disabled]": { color: "textTertiary" },
        "&[data-disabled]:hover": { bg: "transparent", color: "textTertiary" },
      },
      outline: {
        bg: "bgSurface",
        borderColor: "borderDefault",
        borderStyle: "solid",
        borderWidth: "1px",
        _hover: { bg: "bgHover", borderColor: "borderStrong" },
        "&[data-disabled]": { color: "textTertiary" },
        "&[data-disabled]:hover": {
          bg: "bgSurface",
          borderColor: "borderDefault",
        },
        // 押下だけ窪ませる（試作）。hover 面より後に置き、pointer の当たったままの
        // 押下でも bgHover に戻らないようにする。
        "&[data-pressed]": { bg: "bgSunken", boxShadow: "inset" },
        "&[data-pressed]:hover": { bg: "bgSunken" },
      },
      primary: {
        bg: "accentSolid",
        border: "none",
        color: "accentOnSolid",
        _hover: { bg: "accentSolidHover" },
        "&[data-disabled]": { bg: "bgDisabled", color: "textSecondary" },
        "&[data-disabled]:hover": { bg: "bgDisabled" },
      },
      subtle: {
        bg: "accentSubtle",
        border: "none",
        color: "accentText",
        _hover: { bg: "accentSubtleHover" },
        "&[data-disabled]": { bg: "bgSunken", color: "textSecondary" },
        "&[data-disabled]:hover": { bg: "bgSunken" },
      },
    },
  },
});

const spinner = css({
  animationDuration: "spin",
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
