import { Button as AriaButton } from "react-aria-components";
import type { ButtonProps as AriaButtonProps } from "react-aria-components";
import { cva, cx } from "styled-system/css";
import type { RecipeVariantProps } from "styled-system/css";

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
    fontWeight: 700,
    justifyContent: "safe center",
    whiteSpace: "nowrap",
    // ラベルの左右に入る lucide アイコンが、幅が足りないときに潰れないようにする。
    "& svg": { flexShrink: 0 },
    // 行ボックスの前後の余白（ghost space）を除き、字面の高さで中央を見る。
    // text-box は継承されないためラベルの要素に直接付ける。素のテキストには付かない。
    "& span": { textBoxEdge: "cap alphabetic", textBoxTrim: "trim-both" },
    "&[data-disabled]": { cursor: "default", opacity: 0.4 },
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
        fontSize: "15px",
        gap: "6px",
        minH: { base: "48px", md: "auto" },
        px: "18px",
        py: "10px",
      },
      md: {
        fontSize: "12.5px",
        gap: "3px",
        minH: { base: "44px", md: "auto" },
        px: "14px",
        py: "8px",
      },
      sm: {
        fontSize: "12px",
        gap: "3px",
        minH: { base: "40px", md: "auto" },
        px: "11px",
        py: "6px",
      },
    },
    variant: {
      danger: {
        color: "danger",
      },
      ghost: {
        color: "muted",
      },
      outline: {
        bg: "panel",
        borderColor: "line",
        borderRadius: "8px",
        borderStyle: "solid",
        borderWidth: "1px",
      },
      primary: {
        bg: "accent",
        border: "none",
        borderRadius: "9px",
        color: "#fff",
      },
      subtle: {
        bg: "accentWeak",
        border: "none",
        borderRadius: "7px",
        color: "accent",
      },
    },
  },
});

export type ButtonProps = Omit<AriaButtonProps, "className"> & {
  className?: string;
  size?: RecipeVariantProps<typeof buttonClass>["size"];
  variant?: RecipeVariantProps<typeof buttonClass>["variant"];
};

/** 基本のボタン。データ取得と遷移は持たず、押下と見た目だけを担う。 */
export const Button = ({ className, size, variant, ...props }: ButtonProps) => (
  <AriaButton
    {...props}
    className={cx(buttonClass({ size, variant }), className)}
  />
);
