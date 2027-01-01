import type { MemoRef } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { linkLimitMessage } from "@turf-notes/ui";
import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { ReferenceSection } from ".";
import preview from "../../../../../../.storybook/preview";

const linked: MemoRef = {
  heading: "三連複の1点あたりの金額が多すぎる",
  id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
};

/** 参照は親が持つので、story では useState で受ける。 */
const Stateful = (props: ComponentProps<typeof ReferenceSection>) => {
  const [links, setLinks] = useState(props.links);

  return (
    <ReferenceSection
      {...props}
      links={links}
      onAdd={(link) => {
        setLinks((prev) => [...prev, link]);
      }}
      onRemove={(id) => {
        setLinks((prev) => prev.filter((link) => link.id !== id));
      }}
    />
  );
};

const meta = preview.meta({
  args: {
    errors: {},
    inputId: "ref-query",
    links: [],
    memoId: undefined,
    onAdd: () => {},
    onRemove: () => {},
  },
  component: ReferenceSection,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "320px", p: "3xl" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MemoEditor/ReferenceSection",
});

export default meta;

/** 参照なし。検索欄に打つと候補が出る。 */
export const Empty = meta.story();

/** 参照済み。× で外す。 */
export const WithLinks = meta.story({ args: { links: [linked] } });

/** 検索語を打つと候補が出る。選ぶと参照に積まれ、検索欄は空に戻る。 */
export const Searching = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(canvas.getByLabelText("参照するメモを検索"), "秋");

    const candidate = await canvas.findByRole(
      "button",
      { name: /ソダシは道中で力みが出た/u },
      { timeout: 3000 }
    );

    await userEvent.click(candidate);

    await expect(
      canvas.getByRole("button", {
        name: /ソダシは道中で力みが出た を外す/u,
      })
    ).toBeVisible();
  },
});

/** 参照の上限。これ以上は積まず、理由を出す。 */
export const AtLimit = meta.story({
  args: { errors: { links: linkLimitMessage } },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText(linkLimitMessage)
    ).toBeVisible();
  },
});
