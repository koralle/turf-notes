import { use } from "react";
import { css } from "styled-system/css";

import { QueryBoundary } from ".";
import preview from "../../../.storybook/preview";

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

const meta = preview.meta({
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
});

/** mount 後の読み取りの待ち。loader が温めていれば出ない（ADR-0006）。 */
export const Loading = meta.story({ args: { children: <Pending /> } });

/** 失敗したときの表示。再試行は失敗した取得を未取得に戻して取り直す。 */
export const Failed = meta.story({ args: { children: <Failing /> } });
