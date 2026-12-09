import type { TransitionFunction } from "react";
import { useTransition } from "react";

/**
 * action をトランジションで走らせ、終わるまで `isPending` を立てる。
 * Button と同じ挙動を、見た目を自前で組む部品（行内のリンクなど）でも使うため。
 *
 * action が失敗しても pending を終えるだけで投げ直さない。失敗の表示は呼び出し側の
 * 状態（`mutation.error` から出す InlineError など）が持つ（docs/adr/0003）。
 */
export const useAction = (action: TransitionFunction) => {
  const [isPending, startTransition] = useTransition();

  return {
    isPending,
    run: () => {
      startTransition(async () => {
        try {
          await action();
        } catch {
          // ここで受け止めないと例外がルートまで抜け、画面ごとエラー境界に落ちる。
        }
      });
    },
  };
};
