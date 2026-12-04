import type { ReactNode, TransitionFunction } from "react";
import { useCallback, useRef } from "react";
import type { ButtonProps, ButtonRenderProps } from "react-aria-components";
import { Button as RacButton } from "react-aria-components";
import type { RecipeVariantProps } from "styled-system/css";
import { cx } from "styled-system/css";

import type { Size } from "./styles";
import { button, defaultTone, sizes } from "./styles";
import { useAction } from "./use-action";

/**
 * 幅の伸縮にかける時間。どちらの繋ぎ方でも同じ長さにして、速さの違いだけで性格を分ける。
 * 押した本人が結果を見ている動きなので、UI の上限（300ms）に近い 350ms で終える。
 */
const widthDuration = 350;

/**
 * 幅の伸縮のイージング（中身が入れ替わるとき）。減衰振動子（減衰比 ζ = 0.7、角振動数
 * ω = 19 rad/s）のステップ応答を 24 点で写したもの。4.6% だけ行き過ぎて 77% の時点で
 * 折り返し、最後に収まる。点は割合で書いてあるので、`widthDuration` を変えても形
 * （行き過ぎの量）は変わらず速さだけが変わる。最後の点は 1 に固定する（`fill` を
 * 付けないので、終端が目標からずれると最後に跳ねる）。
 */
const springEasing =
  "linear(0, 0.025 4.2%, 0.09 8.3%, 0.18 12.5%, 0.283 16.7%, 0.392 20.8%, 0.499 25%, 0.599 29.2%, 0.691 33.3%, 0.771 37.5%, 0.839 41.7%, 0.896 45.8%, 0.942 50%, 0.977 54.2%, 1.004 58.3%, 1.023 62.5%, 1.035 66.7%, 1.042 70.8%, 1.046 75%, 1.046 79.2%, 1.044 83.3%, 1.04 87.5%, 1.036 91.7%, 1.031 95.8%, 1 100%";

/**
 * 幅の伸縮のイージング（形そのものが変わるとき）。正円に畳むような場合は、行き過ぎると
 * 円が一瞬だけ縦長に潰れて「押し潰された」ように見えるので、振動させずに減速だけにする。
 * 押した直後に始まる動きなので、ゆっくり入る曲線（ease-in-out）ではなく、最初に一気に
 * 動いてから収まる強めの ease-out（iOS のドロワーの曲線）にする。
 */
const morphEasing = "cubic-bezier(0.32, 0.72, 0, 1)";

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
    /**
     * 幅が変わるときの繋ぎ方。
     * - `spring`（既定）: 少し行き過ぎて戻る。中身が入れ替わるとき
     * - `morph`: 行き過ぎない。形が変わるとき（正円に畳むなど）
     */
    widthMotion?: "morph" | "spring";
  };

/**
 * 要素が使っている幅（px）。`getBoundingClientRect` と違って、押下の scale で縮んだ値を読まない。
 */
const usedWidth = (element: HTMLElement) =>
  // oxlint-disable-next-line unicorn/prefer-number-coercion -- `Number()` は "112.5px" を読めない
  Number.parseFloat(getComputedStyle(element).width);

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
  widthMotion = "spring",
  ...props
}: Props) => {
  const { isPending: isActing, run } = useAction(action);

  const root = useRef<HTMLButtonElement>(null);
  const width = useRef<number | undefined>(undefined);
  const running = useRef<Animation | undefined>(undefined);

  // 幅は中身で決まる（auto）ので、CSS の transition では繋げられない（指定値が変わらないため）。
  // 実測した幅の差をキーフレームにして繋ぐ。観測するのはラベルだけにする。動かすのは
  // root の幅で、ラベル自身の幅は変わらない（`flexShrink: 0`）ので、ResizeObserver の
  // ループにならない。付け外しは ref callback の後始末に任せる。
  const observeLabel = useCallback(
    (box: HTMLSpanElement | null) => {
      const observer = new ResizeObserver(() => {
        const element = root.current;

        if (element === null) {
          return;
        }

        // 中断されたときは、止める前の幅（今この瞬間に出ている幅）から次を始める。
        // 止めたあとの幅から始めると、伸びきる前に縮めたときだけ幅が跳ぶ。
        const animation = running.current;

        const start =
          animation === undefined || animation.playState !== "running"
            ? width.current
            : usedWidth(element);

        running.current?.cancel();

        // 止めると幅は中身で決まる値（auto）に戻るので、読み直した値が行き先になる。
        // 次の観測で前の幅として使うので、行き先のほうを覚えておく。
        const to = usedWidth(element);

        width.current = to;

        if (start === undefined || start === to || start === 0) {
          return;
        }

        // 設定はアニメーションを始めるときに読む（motion の `reducedMotion` と同じ扱い）。
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          return;
        }

        // fill を付けないので、終わったら auto に戻る（レスポンシブの幅を書き換え残さない）。
        running.current = element.animate(
          {
            // 幅の伸縮そのものが目的。transform の scaleX に置き換えると文字が歪む。
            // oxlint-disable-next-line react-doctor/no-layout-property-animation -- 上と同じ理由
            width: [`${start}px`, `${to}px`],
          },
          {
            duration: widthDuration,
            easing: widthMotion === "morph" ? morphEasing : springEasing,
          }
        );
      });

      if (box !== null) {
        observer.observe(box);
      }

      return () => {
        observer.disconnect();
      };
    },
    [widthMotion]
  );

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
    <span className={styles.label} ref={observeLabel}>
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
      ref={root}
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
