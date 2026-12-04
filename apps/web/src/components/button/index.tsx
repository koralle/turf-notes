import type { ReactNode, TransitionFunction } from "react";
import type { ButtonProps, ButtonRenderProps } from "react-aria-components";
import { Button as RacButton } from "react-aria-components";
import type { RecipeVariantProps } from "styled-system/css";
import { cx } from "styled-system/css";

import type { Size } from "./styles";
import { button, defaultTone, sizes } from "./styles";
import { useAction } from "./use-action";

type Props = Omit<ButtonProps, "className" | "onPress"> &
  RecipeVariantProps<typeof button> & {
    action: TransitionFunction;
    className?: string;
    /** ラベルの後ろに置くアイコン。`startIcon` と同時に指定できる。 */
    endIcon?: ReactNode;
    isPending?: boolean;
    size?: Exclude<Size, "icon">;
    /** ラベルの前に置くアイコン。lucide の `size` は使わない（`1lh` の正方形に揃える）。 */
    startIcon?: ReactNode;
  };

/**
 * 画面のボタン。onClick ではなく action を受け取る（押下はトランジションになり、
 * 終わるまで `data-pending` を出す）。RAC の Button が pending の無効化と読み上げを持つ。
 *
 * 構造は `startIcon` / ラベル / `endIcon` の順に固定する。ラベルを要素で包み、アイコンを
 * aria-hidden にするのは部品側の責務なので、slot を外に開かない（Panda の slot recipe は
 * `styled()` で包まず、この 1 要素の wrapper の中で class を配る）。
 *
 * トランジション中の見た目は 2 通りで変えられる。
 * - スタイルだけ: `[data-pending]` に CSS を当てる
 * - 中身ごと: children に関数を渡し、`isPending` で差し替える
 *
 * 失敗の扱いは `useAction` を見る。
 */
export const Button = ({
  action,
  children,
  className,
  endIcon,
  isPending = false,
  size = "md",
  startIcon,
  tone,
  variant = "outline",
  ...props
}: Props) => {
  const { isPending: isActing, run } = useAction(action);

  const styles = button({ tone: tone ?? defaultTone[variant], variant });

  const icon = (node: ReactNode) => (
    <span aria-hidden="true" className={styles.icon}>
      {node}
    </span>
  );

  // ラベルは必ず要素で包む。テキストノードのままだと `:first-child` / `:last-child` が
  // 効かず、角丸の補正とアイコンの寄せが片側だけになる。アイコンを両側に置いたときは
  // ラベルがどちらの端でもなくなるので、補正は付かない（それが正しい）。
  const label = (state: ButtonRenderProps & { defaultChildren: ReactNode }) => (
    <span className={styles.label}>
      {/* oxlint-disable-next-line anti-slop/no-runtime-typeof -- children は ReactNode と render prop の union で、入力の解析ではなく型の枝分かれ */}
      {typeof children === "function" ? children(state) : children}
    </span>
  );

  // shortcut: pending は action が返した Promise が解決するまで。useMutation の mutate は
  // Promise を返さないので、pending を出したいときは mutateAsync を渡す。
  return (
    <RacButton
      {...props}
      className={cx(styles.root, sizes[size], className)}
      isPending={isPending || isActing}
      onPress={run}
    >
      {(state) => (
        <>
          {startIcon === undefined ? null : icon(startIcon)}
          {children === undefined ? null : label(state)}
          {endIcon === undefined ? null : icon(endIcon)}
        </>
      )}
    </RacButton>
  );
};
