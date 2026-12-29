import { Link } from "@tanstack/react-router";
import { buttonClass } from "@turf-notes/ui";
import { Plus } from "lucide-react";
import { css, cx } from "styled-system/css";

import { useMemoPathOriginState } from "../memo/memo-back";

// 中身は `buttonClass` の `justify-content: safe center` で中央に置かれる（行のように左端へは
// そろえない）。ラベルはホーム上部のボタンと同じ「新規メモ」で、列の幅に収まる。
// 押下の縮みは RAC の `Button` にしか付かないので、リンクである CTA は `:active` で持つ。
const newMemo = css({
  mt: "xl",
  _active: { transform: "scale(0.97)" },
  w: "100%",
});

/** どの画面からでも押せる新規作成の導線。 */
export const NewMemoLink = () => {
  const state = useMemoPathOriginState();

  return (
    <Link className={cx(buttonClass(), newMemo)} state={state} to="/memos/new">
      <Plus aria-hidden="true" nonScalingStroke size={15} />
      新規メモ
    </Link>
  );
};
