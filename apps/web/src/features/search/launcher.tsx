import type { ReactNode } from "react";

import { SearchPalette } from "./palette";
import { SearchTrigger } from "./trigger";
import { useSearchLauncher } from "./use-launcher";

/**
 * 検索の口とモーダル。サイドバー（PC）とホームの上部（モバイル）にそれぞれ置く。
 * 開閉は口ごとに閉じるが、Mod+K はサイドバー側の1つだけが受ける。
 */
export const SearchLauncher = ({
  hotkey = true,
  renderTrigger,
}: {
  hotkey?: boolean;
  renderTrigger?: (open: () => void) => ReactNode;
}) => {
  const { isOpen, open, setIsOpen } = useSearchLauncher({ hotkey });

  if (renderTrigger === undefined) {
    return (
      <>
        <SearchTrigger onOpen={open} />
        <SearchPalette isOpen={isOpen} onOpenChange={setIsOpen} />
      </>
    );
  }

  return (
    <>
      {renderTrigger(open)}
      <SearchPalette isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};
