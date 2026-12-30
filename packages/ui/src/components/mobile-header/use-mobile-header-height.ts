import { useEffect, useRef } from "react";

/**
 * モバイルヘッダーの実高さを `--mobile-header-h` に流し込む。
 * 下の sticky バーがヘッダーに隠れないよう、画面内のスクロールコンテナから参照する。
 */
export const useMobileHeaderHeight = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect((): (() => void) | undefined => {
    const header = ref.current;

    if (header === null) {
      return undefined;
    }

    const root = document.documentElement;

    const update = () => {
      const height = Math.round(header.getBoundingClientRect().height);

      root.style.setProperty("--mobile-header-h", `${height}px`);
    };

    update();

    const observer = new ResizeObserver(update);

    observer.observe(header);

    return () => {
      observer.disconnect();
      root.style.removeProperty("--mobile-header-h");
    };
  }, []);

  return ref;
};
