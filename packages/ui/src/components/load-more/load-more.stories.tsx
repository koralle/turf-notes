import { css } from "styled-system/css";

import { LoadMore } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: LoadMore,
  decorators: [
    (Story) => (
      <div className={css({ maxWidth: "640px", px: "24px", py: "16px" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/LoadMore",
});

/** 一覧の続きがあるとき。押すと次のページを取る。 */
export const Default = meta.story({
  args: {
    onClick: async () => {},
  },
});
