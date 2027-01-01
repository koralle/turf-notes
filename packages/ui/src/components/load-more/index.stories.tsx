import { css } from "styled-system/css";

import { LoadMore } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: LoadMore,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "640px", px: "3xl", py: "xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/LoadMore",
});

/** 一覧の続きがあるとき。押すと次のページを取る。 */
export const Default = meta.story({
  args: {
    action: async () => {},
  },
});
