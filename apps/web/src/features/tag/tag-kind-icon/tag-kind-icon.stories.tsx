import { css } from "styled-system/css";

import { TagKindIcon } from ".";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
  component: TagKindIcon,
  decorators: [
    (Story) => (
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          gap: "4px",
          p: "24px",
        })}
      >
        <Story />
      </div>
    ),
  ],
  title: "Components/TagKindIcon",
});

/** 馬。 */
export const Horse = meta.story({ args: { kind: "horse" } });

/** 人（騎手・調教師）。 */
export const Person = meta.story({ args: { kind: "person" } });

/** 主題。 */
export const Theme = meta.story({ args: { kind: "theme" } });
