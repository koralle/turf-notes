import { useEffect } from "react";
import type { RefObject } from "react";

/** モバイルの書式ドックを、下端の保存バーに重ならない高さへずらす。 */
export const useMobileDockOffset = (
  colRef: RefObject<HTMLElement | null>,
  barRef: RefObject<HTMLElement | null>
) => {
  useEffect(() => {
    const col = colRef.current;
    const bar = barRef.current;
    let observer: ResizeObserver | null = null;

    if (col !== null && bar !== null) {
      const update = () => {
        col.style.setProperty(
          "--markdown-editor-dock-bottom",
          `${bar.getBoundingClientRect().height}px`
        );
      };

      update();
      observer = new ResizeObserver(update);
      observer.observe(bar);
    }

    return () => {
      observer?.disconnect();
    };
  }, [barRef, colRef]);
};
