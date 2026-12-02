import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { use } from "react";
import { css } from "styled-system/css";

import { QueryBoundary } from ".";

const container = css({ maxWidth: "720px", px: "24px", py: "16px" });

/** 終わらない取得。待ちの表示を出すためだけに置く。 */
const { promise: neverResolves } = Promise.withResolvers<never>();

/** 取得が終わらない子。待ちの表示だけが出る。 */
const Pending = () => {
  use(neverResolves);

  return null;
};

/** 取得に失敗する子。エラー境界の表示が出る。 */
const Failing = () => {
  throw new Error("story");
};

const meta = {
  args: { children: null },
  component: QueryBoundary,
  decorators: [
    (Story) => (
      <div className={container}>
        <Story />
      </div>
    ),
  ],
  title: "Components/QueryBoundary",
} satisfies Meta<typeof QueryBoundary>;

export default meta;

type Story = StoryObj<typeof meta>;

/** mount 後の読み取りの待ち。loader が温めていれば出ない（ADR-0006）。 */
export const Loading: Story = { args: { children: <Pending /> } };

/** 失敗したときの表示。再試行は失敗した取得を未取得に戻して取り直す。 */
export const Failed: Story = { args: { children: <Failing /> } };
