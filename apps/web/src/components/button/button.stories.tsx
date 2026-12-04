import { ChevronLeft, Plus, Save, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import { css } from "styled-system/css";

import { Button } from ".";
import preview from "../../../.storybook/preview";
import { IconButton } from "../icon-button";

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
    children: ({ isPending }) => (isPending ? "保存中" : "保存する"),
    variant: "primary",
  },
});

/** 主操作より弱い操作（設定の保存など）。 */
export const Weak = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "追加中" : "パスキーを追加"),
    variant: "weak",
  },
});

/** 既定。一覧の続きを読むなど、押しても画面が変わらない操作。 */
export const Outline = meta.story({
  args: {
    action: slow,
    children: ({ isPending }) => (isPending ? "..." : "もっと見る"),
    className: css({ w: "100%" }),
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
    variant: "primary",
  },
});

/** `isPending` を外から渡した場合の見た目（押す前から pending になる）。 */
export const PendingFromOutside = meta.story({
  args: { action: slow, children: "保存", isPending: true, variant: "primary" },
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
                {...(withIcon ? { icon: <Plus aria-hidden="true" /> } : {})}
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
