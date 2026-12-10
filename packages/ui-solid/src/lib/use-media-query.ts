import { createSignal, onCleanup } from "solid-js";

/**
 * `matchMedia` を購読する。出し分ける先の DOM はどちらも同じボタンなので、
 * クライアントで最初から実際の値になってもハイドレーションの結果は変わらない。
 */
export const useMediaQuery = (query: string) => {
  const list = window.matchMedia(query);
  const [matches, setMatches] = createSignal(list.matches);

  const onChange = (event: MediaQueryListEvent) => {
    setMatches(event.matches);
  };

  list.addEventListener("change", onChange);
  onCleanup(() => {
    list.removeEventListener("change", onChange);
  });

  return matches;
};
