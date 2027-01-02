import { css } from "styled-system/css";

import { Markdown } from ".";
import preview from "../../../.storybook/preview";

const body = `## 道中の力み

スタートで**行き脚**がついてしまい、向正面でも収まらなかった。

- 次走は距離短縮で見直し
- 乗り替わりは想定しない
- \`1:58.4\` は持ち時計より 0.8 秒遅い

> 折り合いを欠いた時点で、上がり勝負には持ち込めない。`;

const withLink = `馬場は午前中に一度潅水が入った。turf-notes.example.com の記録も参照。

詳しくは [JRA の開催情報](https://www.jra.go.jp/) を見る。`;

const meta = preview.meta({
  component: Markdown,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "720px", px: "3xl", py: "xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/Markdown",
});

/** 見出し・強調・箇条書き・引用。本文はこの程度の長さのメモを想定する。 */
export const Body = meta.story({ args: { source: body } });

/** 自動リンク。素のドメインと明示的なリンクの両方がリンクになる。 */
export const Linkified = meta.story({ args: { source: withLink } });

const withTable = `## 逃げ馬とペースの仮説

| 逃げ馬のパターン | 頭数 | 予想ペース |
| --- | --- | --- |
| 内枠先行 | 1頭 | 3F 34.5 |
| 外枠からハナ | 1頭 | 3F 33.8 |

> 折り合いを欠いた時点で、上がり勝負には持ち込めない。`;

/** 表と引用。表は横に長いときだけ表の内側がスクロールする。 */
export const Table = meta.story({ args: { source: withTable } });
