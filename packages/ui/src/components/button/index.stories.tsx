import { ChevronRight, Save } from "lucide-react";
import { css } from "styled-system/css";

import { Button } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: Button,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "640px", px: "3xl", py: "xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/Button",
});

export default meta;

/** 小さいボタン。設定画面の行ごとの操作など、密集した場所に使う。 */
export const Small = meta.story({ args: { children: "保存", size: "sm" } });

/** 既定の主要ボタン。保存・決定など、その画面の主な操作に使う。 */
export const Primary = meta.story({ args: { children: "保存" } });

/** 大きいボタン。サインイン画面の主要ボタンのように、画面の主役の操作に使う。 */
export const Large = meta.story({ args: { children: "保存", size: "lg" } });

/** 淡色ボタン。設定画面の行ごとの操作（追加・改名など）に使う。 */
export const Subtle = meta.story({
  args: { children: "パスキーを追加", variant: "subtle" },
});

/** 枠線ボタン。一覧の「もっと見る」のように、主要操作ではない読み込みに使う。 */
export const Outline = meta.story({
  args: { children: "もっと見る", variant: "outline" },
});

/** テキストボタン。キャンセルなど、前に出さない選択肢に使う。 */
export const Ghost = meta.story({
  args: { children: "編集を続ける", variant: "ghost" },
});

/** 破壊的な操作のテキストボタン。削除など。 */
export const Danger = meta.story({
  args: { children: "削除", variant: "danger" },
});

/** ラベルの左にアイコンを置く（保存など）。アイコン同士やラベルの間隔は gap が担う。 */
export const WithIconLeft = meta.story({
  args: {
    children: (
      <>
        <Save aria-hidden="true" size={14} />
        保存
      </>
    ),
  },
});

/** ラベルの右にアイコンを置く（続きへ進む、外部への移動など）。 */
export const WithIconRight = meta.story({
  args: {
    children: (
      <>
        もっと見る
        <ChevronRight aria-hidden="true" size={14} />
      </>
    ),
    variant: "outline",
  },
});

/** 無効時は押せず、見た目も薄くなる。 */
export const Disabled = meta.story({
  args: { children: "保存", isDisabled: true },
});
