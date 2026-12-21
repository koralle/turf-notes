import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { css } from "styled-system/css";

import { Button } from "../button";

const layout = css({ mt: "16px", w: "100%" });

/**
 * 一覧の続きを読むボタン。ホームとタグページで同じ見た目にする。
 * 取得中は保留状態にして、連打と「何も起きていない」感を防ぐ。
 */
export const LoadMore = ({ onClick }: { onClick: () => Promise<void> }) => {
  const [isPending, setIsPending] = useState(false);

  const onPress = async () => {
    setIsPending(true);

    try {
      await onClick();
    } catch {
      // 失敗は一覧側の境界が表示する。ここでは保留を解くだけ。
    }

    setIsPending(false);
  };

  return (
    <Button
      className={layout}
      isPending={isPending}
      onPress={() => {
        void onPress();
      }}
      variant="outline"
    >
      {isPending ? "読み込み中…" : "もっと見る"}
      <ChevronDown aria-hidden="true" size={14} />
    </Button>
  );
};
