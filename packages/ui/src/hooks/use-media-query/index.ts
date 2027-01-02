import { useCallback, useSyncExternalStore } from "react";

/**
 * メディアクエリに一致するかを購読する。サーバーでは fallback を返す。
 */
export const useMediaQuery = (query: string, fallback = false): boolean => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQuery = window.matchMedia(query);

      mediaQuery.addEventListener("change", onStoreChange);

      return () => {
        mediaQuery.removeEventListener("change", onStoreChange);
      };
    },
    [query]
  );

  const getSnapshot = useCallback(
    () =>
      typeof window === "undefined"
        ? fallback
        : window.matchMedia(query).matches,
    [fallback, query]
  );

  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
