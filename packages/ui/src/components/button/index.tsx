import type { ComponentProps } from "react";
import {
  Button as AriaButton,
  Label,
  ProgressBar,
} from "react-aria-components";
import { cva, cx } from "styled-system/css";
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
    transitionDuration: "fastest",
    transitionProperty: "transform, opacity",
    transitionTimingFunction: "standard",
    "&[data-pressed]": { transform: "scale(0.97)" },
    // 無効時は opacity で薄めず、variant ごとの灰色へ寄せてコントラストを保つ。
    "&[data-disabled]": { cursor: "default" },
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
        fontSize: { base: "15px", md: "13px" },
        gap: "6px",
        minH: "48px",
        px: "18px",
        py: "10px",
        // 指で触る端末では触れる高さを保ち、マウスの端末では字面の高さに合わせる。
        // 768px は panda の md。タブレット（768px 以上）も指で触るので消さない。
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      md: {
        fontSize: "12.5px",
        gap: "3px",
        minH: "44px",
        px: "14px",
        py: "8px",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
      sm: {
        fontSize: "12px",
        gap: "3px",
        minH: "40px",
        px: "11px",
        py: "6px",
        "@media (pointer: fine) and (min-width: 768px)": { minH: "auto" },
      },
    },
    variant: {
      danger: {
        color: "danger",
        "&[data-disabled]": { color: "fgFaint" },
      },
      ghost: {
        color: "fgMuted",
        "&[data-disabled]": { color: "fgFaint" },
      },
      outline: {
        bg: "surface",
        borderColor: "border",
        borderRadius: "8px",
        borderStyle: "solid",
        borderWidth: "1px",
        "&[data-disabled]": { color: "fgFaint" },
      },
      primary: {
        bg: "accent",
        border: "none",
        borderRadius: "9px",
        color: "#fff",
        "&[data-disabled]": { bg: "gray.10", color: "fgMuted" },
      },
      subtle: {
        bg: "accentSubtle",
        border: "none",
        borderRadius: "7px",
        color: "accent",
        "&[data-disabled]": { bg: "surfaceSubtle", color: "fgMuted" },
      },
    },
  },
});

// ref と isPending を通すため、レンダリングする要素の props から作る。
export type ButtonProps = Omit<
  ComponentProps<typeof AriaButton>,
  "className"
> & {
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
  // 関数形式の children はそのまま通す（ProgressBar は差し込まない）。
  // oxlint-disable-next-line anti-slop/no-runtime-typeof -- RACの関数形式children判定
  const isFunctionChildren = typeof children === "function";

  const contents =
    isPending === true && !isFunctionChildren ? (
      <>
        <ProgressBar className={visuallyHidden()} isIndeterminate>
          <Label>読み込み中</Label>
        </ProgressBar>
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
