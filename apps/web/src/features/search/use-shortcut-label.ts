import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { useCallback, useSyncExternalStore } from "react";

const noop = () => null;

// ショートカットの表記はプラットフォームで変わる。サーバーでは空にして、
// ハイドレーション後に実機の表記へ切り替える（食い違いを起こさない）。
const subscribeNoop = () => noop;

/* v8 ignore next -- @preserve サーバーでは空を返し、クライアントの描画で実機の表記になる */
const readServerShortcut = () => "";

/** Mod+K の表示表記。サーバー描画とハイドレーションの食い違いを起こさない。 */
export const useShortcutLabel = (): string => {
  const formatForDisplay = useFormatForDisplay();

  const readShortcut = useCallback(
    () => formatForDisplay("Mod+K"),
    [formatForDisplay]
  );

  return useSyncExternalStore(subscribeNoop, readShortcut, readServerShortcut);
};
