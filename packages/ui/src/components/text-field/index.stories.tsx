import type { ComponentProps } from "react";
import { useState } from "react";
import { css } from "styled-system/css";

import { TextField } from ".";
import preview from "../../../.storybook/preview";

/** 入力は親が持つので、story では useState で受けて操作できるようにする。 */
const Stateful = (props: ComponentProps<typeof TextField>) => {
  const [value, setValue] = useState(props.defaultValue ?? "");

  return <TextField {...props} onChange={setValue} value={value} />;
};

const meta = preview.meta({
  component: TextField,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "320px", px: "3xl", py: "xl" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/TextField",
});

export default meta;

/** ラベル付きの既定形。サインインのメール欄など。 */
export const Default = meta.story({
  args: { id: "email", label: "メールアドレス", name: "email", type: "email" },
});

/** パスワード欄。 */
export const Password = meta.story({
  args: {
    autoComplete: "current-password",
    id: "password",
    label: "パスワード",
    name: "password",
    type: "password",
  },
});

/** エラー文言を渡すと欄が invalid になる。 */
export const WithError = meta.story({
  args: {
    error: "メールアドレスの形式が違います",
    id: "email-error",
    label: "メールアドレス",
    name: "email",
    type: "email",
  },
});

/** ヒント文言は入力欄の説明として読まれる。 */
export const WithHint = meta.story({
  args: {
    hint: "半角で入力してください",
    id: "name-hint",
    label: "名前",
    name: "name",
  },
});
