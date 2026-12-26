import type { ReactNode } from "react";

import { footer, footerActionSlot, key, keyGroup, keyHints } from "./styles";
import type { SearchPaletteStatus } from "./types";

/** キー操作の案内と、器が渡す操作ボタンを並べるフッター。 */
export const SearchFooter = ({
  footerAction,
  status,
}: {
  footerAction?: ReactNode;
  status: SearchPaletteStatus;
}) => (
  <div className={footer}>
    <div className={keyHints}>
      {status === "ready" ? (
        <>
          <span className={keyGroup}>
            <kbd className={key}>↑</kbd>
            <kbd className={key}>↓</kbd>
            移動
          </span>
          <span className={keyGroup}>
            <kbd className={key}>Enter</kbd>
            開く
          </span>
        </>
      ) : null}
      <span className={keyGroup}>
        <kbd className={key}>Esc</kbd>
        閉じる
      </span>
    </div>
    {footerAction === undefined ? null : (
      <div className={footerActionSlot}>{footerAction}</div>
    )}
  </div>
);
