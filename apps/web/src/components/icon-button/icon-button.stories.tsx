import { Trash2, X } from "lucide-react";
import { css } from "styled-system/css";

import { IconButton } from ".";
import preview from "../../../.storybook/preview";

/** Button の story と同じく、押したときの pending が目で追えるように 3 秒待つ。 */
const slow = async () => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  setTimeout(() => {
    resolve(undefined);
  }, 3000);

  await promise;
};

const meta = preview.meta({
  component: IconButton,
  decorators: [
    (Story) => (
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          gap: "12px",
          p: "24px",
        })}
      >
        <Story />
      </div>
    ),
  ],
  title: "Components/IconButton",
});

/** 検索欄のクリア。押すと 3 秒 pending になる。 */
export const ClearSearch = meta.story({
  args: {
    action: slow,
    children: <X aria-hidden="true" size={15} />,
    label: "検索をクリア",
  },
});

/** 削除。文字が無いぶん、読み上げ名は label がすべて。 */
export const Delete = meta.story({
  args: {
    action: slow,
    children: <Trash2 aria-hidden="true" size={15} />,
    label: "メモを削除",
  },
});
