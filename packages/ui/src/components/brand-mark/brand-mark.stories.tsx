import { css } from "styled-system/css";

import { BrandMark } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: BrandMark,
  decorators: [
    (Story) => (
      <div
        className={css({ alignItems: "center", display: "flex", gap: "md" })}
      >
        <Story />
        <span className={css({ fontSize: "ui", fontWeight: "bold" })}>
          Turf Notes
        </span>
      </div>
    ),
  ],
  title: "Components/BrandMark",
});

/** サイドバーの見出し（26px）。 */
export const Default = meta.story({ args: { size: 26 } });

/** サインインの見出し（28px）。 */
export const SignIn = meta.story({ args: { size: 28 } });
