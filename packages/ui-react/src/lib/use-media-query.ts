import { useCallback, useSyncExternalStore } from "react";

/** SSR とハイドレーションでは false（サーバーに matchMedia が無い）。 */
const getServerSnapshot = () => false;

/**
 * `matchMedia` を購読する。出し分ける先の DOM はどちらも同じボタンなので、
 * クライアントで最初から実際の値になってもハイドレーションの結果は変わらない。
 */
export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);

      list.addEventListener("change", onChange);

      return () => {
        list.removeEventListener("change", onChange);
      };
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    getServerSnapshot
  );
};
