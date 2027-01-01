import type { ComponentProps } from "react";
import { useState } from "react";
import { css } from "styled-system/css";

import { MarkdownEditor } from ".";
import preview from "../../../.storybook/preview";

const initialValue = `## 道中の力み

スタートで**行き脚**がついてしまい、向正面でも収まらなかった。

- 次走は距離短縮で見直し
- 乗り替わりは想定しない
- \`1:58.4\` は持ち時計より 0.8 秒遅い

> 折り合いを欠いた時点で、上がり勝負には持ち込めない。

| 逃げ馬 | 頭数 | 予想テン |
| --- | --- | --- |
| 内枠 | 1 | 3F 34.5 |
| 外枠 | 1 | 3F 33.8 |`;

const Stateful = (props: ComponentProps<typeof MarkdownEditor>) => {
  const [value, setValue] = useState(props.value);

  return <MarkdownEditor {...props} onChange={setValue} value={value} />;
};

const meta = preview.meta({
  component: MarkdownEditor,
  decorators: [
    (Story) => (
      <div
        className={css({
          bg: "bgSurface",
          // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
          maxWidth: "720px",
          p: "3xl",
        })}
      >
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MarkdownEditor",
});

export default meta;

/** 見出し・強調・箇条書き・引用・表。本文はこの程度の長さのメモを想定する。 */
export const Default = meta.story({
  args: {
    "aria-label": "本文",
    id: "body",
    placeholder: "レースの感想、馬の観察、買い方の反省など",
    value: initialValue,
  },
});

const linkValue = `## 参考にした開催情報

詳しくは [開催情報のページ](https://www.jra.go.jp/) を見て、次走の開催日程と枠順を確かめておく。

- 次回開催の日程を確認
- 馬場状態の変化も合わせて記録しておく`;

/** リンクを含む本文。クリックすると小バー、ツールバーと Mod-K で Popover が出る。 */
export const Link = meta.story({
  args: {
    "aria-label": "本文",
    id: "body-link",
    placeholder: "レースの感想、馬の観察、買い方の反省など",
    value: linkValue,
  },
});

/** 本文が空の状態。placeholder を出す。 */
export const Empty = meta.story({
  args: {
    "aria-label": "本文",
    id: "body-empty",
    placeholder: "レースの感想、馬の観察、買い方の反省など",
    value: "",
  },
});

/** 編集不可。 */
export const Disabled = meta.story({
  args: {
    "aria-label": "本文",
    disabled: true,
    id: "body-disabled",
    value: initialValue,
  },
});
