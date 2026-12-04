import type { TransitionFunction } from "react";
import { css } from "styled-system/css";

import { Button } from "../button";

/** 一覧の続きを読むボタン。ホームとタグページで同じ見た目にする。 */
export const LoadMore = ({ action }: { action: TransitionFunction }) => (
  <Button action={action} className={css({ mt: "16px", w: "100%" })}>
    もっと見る
  </Button>
);
