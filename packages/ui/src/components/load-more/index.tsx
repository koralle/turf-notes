import { ChevronDown } from "lucide-react";
import { css } from "styled-system/css";

import { Button } from "../button";

const layout = css({ mt: "16px", w: "100%" });

/** 一覧の続きを読むボタン。ホームとタグページで同じ見た目にする。 */
export const LoadMore = ({ onClick }: { onClick: () => void }) => (
  <Button className={layout} onPress={onClick} variant="outline">
    もっと見る
    <ChevronDown aria-hidden="true" size={14} />
  </Button>
);
