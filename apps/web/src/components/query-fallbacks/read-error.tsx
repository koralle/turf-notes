import { useRouter } from "@tanstack/react-router";
import { LoadFailed } from "@turf-notes/ui-react";

/**
 * loader が失敗したときの画面（route の `errorComponent`）。
 * 再試行は loader をやり直す。この時点では画面が組まれていないので、取得だけをやり直せる。
 */
export const ReadError = () => {
  const router = useRouter();

  return (
    <LoadFailed
      onRetry={() => {
        void router.invalidate();
      }}
    />
  );
};
