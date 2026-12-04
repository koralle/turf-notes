import type { ReactNode, TransitionFunction } from "react";
import type { ButtonProps } from "react-aria-components";
import { Button as RacButton } from "react-aria-components";
import { cx } from "styled-system/css";

import { button, sizes } from "../button/styles";
import { useAction } from "../button/use-action";

const styles = button({ tone: "muted", variant: "text" });

type Props = Omit<
  ButtonProps,
  "aria-label" | "children" | "className" | "onPress"
> & {
  action: TransitionFunction;
  children: ReactNode;
  className?: string;
  isPending?: boolean;
  /** 文字が無いぶん、読み上げ名はここだけで決まる。 */
  label: string;
};

/**
 * アイコンだけのボタン。文字が無いので `label` を必須にし、`aria-label` に流す
 * （付け忘れを型で落とす）。挙動は Button と同じ。
 *
 * アイコンが `:first-child` かつ `:last-child` になるので、角丸の補正は両側に付く。
 * `sizes.icon` は上下左右の余白を同じにしているので、その補正は 0 になる。
 */
export const IconButton = ({
  action,
  children,
  className,
  isPending = false,
  label,
  ...props
}: Props) => {
  const { isPending: isActing, run } = useAction(action);

  return (
    <RacButton
      {...props}
      aria-label={label}
      className={cx(styles.root, sizes.icon, className)}
      isPending={isPending || isActing}
      onPress={run}
    >
      <span aria-hidden="true" className={styles.icon}>
        {children}
      </span>
    </RacButton>
  );
};
