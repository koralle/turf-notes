import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { css } from "styled-system/css";

import { Markdown } from ".";

const body = `## 道中の力み

スタートで**行き脚**がついてしまい、向正面でも収まらなかった。

- 次走は距離短縮で見直し
- 乗り替わりは想定しない
- \`1:58.4\` は持ち時計より 0.8 秒遅い

> 折り合いを欠いた時点で、上がり勝負には持ち込めない。`;

const withLink = `馬場は午前中に一度潅水が入った。turf-notes.example.com の記録も参照。

詳しくは [JRA の開催情報](https://www.jra.go.jp/) を見る。`;

const meta = {
  component: Markdown,
  decorators: [
    (Story) => (
      <div className={css({ maxWidth: "720px", px: "24px", py: "16px" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/Markdown",
} satisfies Meta<typeof Markdown>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 見出し・強調・箇条書き・引用。本文はこの程度の長さのメモを想定する。 */
export const Body: Story = { args: { source: body } };

/** 自動リンク。素のドメインと明示的なリンクの両方がリンクになる。 */
export const Linkified: Story = { args: { source: withLink } };
