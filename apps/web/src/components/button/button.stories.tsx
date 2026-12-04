import { ChevronDown, ChevronLeft, Plus, Save, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import { css } from "styled-system/css";

import { Button } from ".";
import preview from "../../../.storybook/preview";
import { IconButton } from "../icon-button";
import { LoadingSpinner } from "../loading-spinner";

/** 押したときの pending が目で追えるように、どの story も 3 秒かかる action にする。 */
const slow = async () => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  setTimeout(() => {
    resolve(undefined);
  }, 3000);

  await promise;
};

/**
 * `--r` は size が持つので、比較用にインラインで差し替える。
 * SAFETY: `--r` はカスタムプロパティで csstype の CSSProperties には載らない。
 * 型で表せないだけで、値は CSS 変数の定義そのもの。
 */
const radius = (value: string) => ({ "--r": value }) as CSSProperties;

/**
 * 補正だけを外す。`--edge-*` は root のクラスが持つので、インラインでしか 0 にできない。
 * SAFETY: 上と同じ理由で、カスタムプロパティは CSSProperties の型に無い。
 */
const uncorrected = {
  "--edge-icon": "0",
  "--edge-label": "0",
} as CSSProperties;

const noop = () => {
  // 見た目だけを見る story なので、押しても何もしない。
};

const row = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "0.75rem",
});

const stack = css({ display: "grid", gap: "1.25rem" });

const caption = css({ color: "faint", fontSize: "0.65rem", mt: "0.25rem" });

/**
 * pending のあいだ、幅を高さに合わせて正円にする。高さは `2 * var(--pill)`
 * （`--pill` は `--py + 0.5lh` なので、`2 * --pill` が高さそのもの）。
 * 幅の伸縮は Button が中身の変化に合わせて走らせるので、ここでは行き先だけを決める。
 *
 * ラベルは消しても要素としては残る（中身が空でも flex の `gap` は取られる）ので、
 * `gap` も 0 にしないとアイコンが真ん中からずれる。
 *
 * 枠のある variant は高さに border の 2px が乗るので、正円にはならない（primary 用）。
 */
const circle = css({
  "@media (prefers-reduced-motion: no-preference)": {
    // 幅（Button 側の 350ms で、最初に一気に動く曲線）より先に角丸を終わらせる。角が丸まって
    // から閉じる順になり、丸まりながら縮む「2 つの動きが同時」に見えない。同時に終わらせるなら 350ms。
    transition: "border-radius 150ms cubic-bezier(0.32, 0.72, 0, 1)",
  },
  "&[data-pending]": {
    borderRadius: "var(--pill)",
    gap: "0",
    paddingInline: "0",
    width: "calc(2 * var(--pill))",
  },
});

const meta = preview.meta({
  component: Button,
  decorators: [
    (Story) => (
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          p: "1.5rem",
        })}
      >
        <Story />
      </div>
    ),
  ],
  title: "Components/Button",
});

/** 画面の主要な操作。押すと 3 秒 pending になる。 */
export const Primary = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "保存中" : "メモを保存する"),
    startIcon: <LoadingSpinner idle={<Save />} />,
    variant: "primary",
  },
});

/** 主操作より弱い操作（設定の保存など）。 */
export const Weak = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "追加中" : "パスキーを追加"),
    startIcon: <LoadingSpinner idle={<Plus />} />,
    variant: "weak",
  },
});

/** 既定。一覧の続きを読むなど、押しても画面が変わらない操作。 */
export const Outline = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "読み込み中" : "もっと見る"),
    className: css({ w: "100%" }),
    startIcon: <LoadingSpinner idle={<ChevronDown />} />,
  },
});

/** 枠を持たない文字だけのボタン。 */
export const Text = meta.story({
  args: { action: slow, children: "やめる", variant: "text" },
});

export const Danger = meta.story({
  args: { action: slow, children: "削除", tone: "danger", variant: "text" },
});

/** 押せないので pending にはならない。 */
export const Disabled = meta.story({
  args: {
    action: slow,
    children: "保存",
    isDisabled: true,
    variant: "primary",
  },
});

/** children に関数を渡すと、トランジション中だけ表示を差し替えられる。 */
export const PendingLabel = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "保存しています" : "保存"),
    startIcon: <LoadingSpinner idle={<Save />} />,
    variant: "primary",
  },
});

/** `isPending` を外から渡した場合の見た目（押す前から pending で、アイコンが回っている）。 */
export const PendingFromOutside = meta.story({
  args: {
    action: slow,
    children: "保存しています",
    isPending: true,
    startIcon: <LoadingSpinner idle={<Save />} />,
    variant: "primary",
  },
});

/**
 * 押すと正円に畳んでスピナーだけになり、終わると元の形に戻る。
 * ラベルは pending のあいだだけ消す（ラベルが縮むと Button が幅の行き先を測り直す）。
 */
export const CollapseToCircle = meta.story({
  render: () => (
    <Button
      action={slow}
      className={circle}
      startIcon={<LoadingSpinner idle={<Save />} />}
      variant="primary"
      widthMotion="morph"
    >
      {({ isPending }) => (isPending ? null : "保存する")}
    </Button>
  ),
});

/** 各 variant × 各 size。角丸だけ size で変わる（sm は radii.md、md / lg は radii.lg）。 */
export const VariantsAndSizes = meta.story({
  render: () => (
    <div className={stack}>
      {(["primary", "weak", "outline", "text"] as const).map((variant) => (
        <div className={row} key={variant}>
          {(["sm", "md", "lg"] as const).map((size) => (
            <Button
              action={noop}
              startIcon={<Plus aria-hidden="true" />}
              key={size}
              size={size}
              variant={variant}
            >
              保存
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
});

/** アイコンの位置。`--edge` の補正が付く側も入れ替わる（両側に置くとラベルは端ではないので付かない）。 */
export const IconPositions = meta.story({
  render: () => (
    <div className={stack}>
      <div className={row}>
        <Button
          action={noop}
          startIcon={<Plus aria-hidden="true" />}
          variant="primary"
        >
          アイコン左
        </Button>
        <Button
          action={noop}
          endIcon={<Save aria-hidden="true" />}
          variant="primary"
        >
          アイコン右
        </Button>
        <Button
          action={noop}
          endIcon={<Save aria-hidden="true" />}
          startIcon={<Plus aria-hidden="true" />}
          variant="primary"
        >
          両側
        </Button>
        <Button action={noop} variant="primary">
          アイコンなし
        </Button>
      </div>
      <div className={row}>
        <Button
          action={noop}
          startIcon={<ChevronLeft aria-hidden="true" />}
          variant="outline"
        >
          戻る
        </Button>
        <Button
          action={noop}
          endIcon={<Save aria-hidden="true" />}
          variant="weak"
        >
          下書きを保存
        </Button>
      </div>
    </div>
  ),
});

/** アイコンだけ。読み上げ名は `label` がすべて。 */
export const IconOnly = meta.story({
  render: () => (
    <div className={row}>
      <IconButton action={noop} label="検索をクリア">
        <Trash2 aria-hidden="true" />
      </IconButton>
      <IconButton action={noop} isPending label="メモを削除">
        <Trash2 aria-hidden="true" />
      </IconButton>
    </div>
  ),
});

/**
 * `--r` を振ったとき（0.25rem / 0.5rem は 4px / 8px）。全丸は `--pill` を入れる
 * （999px を入れると補正が崩れる）。
 */
export const Radius = meta.story({
  render: () => (
    <div className={row}>
      {(
        [
          ["0.25rem", "0.25rem"],
          ["0.5rem", "0.5rem"],
          ["トークン（--radii-lg）", "var(--radii-lg)"],
          ["全丸（--pill）", "var(--pill)"],
        ] as const
      ).map(([label, value]) => (
        <Button
          action={noop}
          startIcon={<Plus aria-hidden="true" />}
          key={label}
          style={radius(value)}
          variant="primary"
        >
          {label}
        </Button>
      ))}
    </div>
  ),
});

/** 日本語と英語。1lh は書体の行送りなので、行送りの違うラベルでも補正が同じように効く。 */
export const Labels = meta.story({
  render: () => (
    <div className={row}>
      <Button
        action={noop}
        startIcon={<Plus aria-hidden="true" />}
        variant="primary"
      >
        新規メモ
      </Button>
      <Button
        action={noop}
        startIcon={<Plus aria-hidden="true" />}
        variant="primary"
      >
        New memo
      </Button>
      <Button action={noop} variant="outline">
        続きを読む
      </Button>
      <Button action={noop} variant="outline">
        Read more
      </Button>
    </div>
  ),
});

/**
 * 補正の前後。左が補正なし、右が補正あり。全丸ではアイコンもラベルも寄り、
 * トークンの角丸では角がアイコンに届かないのでラベルだけが寄る。
 */
export const CorrectionBeforeAfter = meta.story({
  render: () => (
    <div
      className={css({ display: "grid", gap: "1rem", justifyItems: "start" })}
    >
      {(
        [
          ["全丸", "var(--pill)", true],
          ["全丸・アイコンなし", "var(--pill)", false],
          // トークンの角丸はアイコンの位置まで届かないので、アイコンは寄らない。
          ["角丸 0.5rem", "var(--radii-lg)", true],
        ] as const
      ).map(([name, r, withIcon]) => (
        <div className={css({ display: "flex", gap: "1rem" })} key={name}>
          {(
            [
              ["補正なし", uncorrected],
              ["補正あり", {}],
            ] as const
          ).map(([label, style]) => (
            <div key={label}>
              <Button
                action={noop}
                {...(withIcon
                  ? { startIcon: <Plus aria-hidden="true" /> }
                  : {})}
                style={{ ...style, ...radius(r) }}
                variant="primary"
              >
                {name}
              </Button>
              <div className={caption}>{label}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
});
