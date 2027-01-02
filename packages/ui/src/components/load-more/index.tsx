import { ChevronDown } from "lucide-react";
import type { TransitionFunction } from "react";
import { useTransition } from "react";
import { css } from "styled-system/css";

import { Button } from "../button";

const layout = css({ mt: "xl", w: "full" });

/**
 * 一覧の続きを読むボタン。ホームとタグページで同じ見た目にする。
 * 取得中は保留状態にして、連打と「何も起きていない」感を防ぐ。
 * 保留状態はこの部品の transition が持ち、`action` の完了まで続く。
 */
export const LoadMore = ({ action }: { action: TransitionFunction }) => {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      className={layout}
      isPending={isPending}
      onPress={() => {
        startTransition(async () => {
          try {
            await action();
          } catch {
            // Transition 内の reject は ErrorBoundary に届くためここで止める。
          }
        });
      }}
      variant="outline"
    >
      {isPending ? "読み込み中…" : "もっと見る"}
      <ChevronDown aria-hidden="true" size={14} />
    </Button>
  );
};
