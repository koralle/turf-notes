import { Save, Trash2 } from "lucide-react";
import { css } from "styled-system/css";

import { LoadingSpinner } from ".";
import preview from "../../../.storybook/preview";
import { Button } from "../button";
import { IconButton } from "../icon-button";

/** ボタンと同じく、押したときの pending が目で追えるように 3 秒待つ。 */
const slow = async () => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  setTimeout(() => {
    resolve(undefined);
  }, 3000);

  await promise;
};

const noop = () => {
  // 見た目だけを見る story なので、押しても何もしない。
};

const row = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "0.75rem",
});

const meta = preview.meta({
  component: LoadingSpinner,
  decorators: [
    (Story) => (
      <div
        className={css({ alignItems: "center", display: "flex", p: "1.5rem" })}
      >
        <Story />
      </div>
    ),
  ],
  title: "Components/LoadingSpinner",
});

/** 押すと 3 秒 pending になり、そのあいだ Save が回転する LoaderCircle に変わる。 */
export const InButton = meta.story({
  render: () => (
    <Button
      action={slow}
      startIcon={<LoadingSpinner idle={<Save />} />}
      variant="primary"
    >
      保存する
    </Button>
  ),
});

/** アイコンだけのボタンでも同じ。角丸の補正は両側に付く。 */
export const InIconButton = meta.story({
  render: () => (
    <IconButton action={slow} label="メモを削除">
      <LoadingSpinner idle={<Trash2 />} />
    </IconButton>
  ),
});

/** 差し替わる前後。左が通常、右が pending（`isPending` を外から渡すと押さずに見られる）。 */
export const BeforeAfter = meta.story({
  render: () => (
    <div className={row}>
      <Button
        action={noop}
        startIcon={<LoadingSpinner idle={<Save />} />}
        variant="primary"
      >
        保存する
      </Button>
      <Button
        action={noop}
        isPending
        startIcon={<LoadingSpinner idle={<Save />} />}
        variant="primary"
      >
        保存しています
      </Button>
    </div>
  ),
});
