import { Pencil, Trash2 } from "lucide-react";
import { useId } from "react";
import { css } from "styled-system/css";

import { Button } from "../button";

const bar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  boxShadow: "0 8px 24px rgb(28 27 23 / 0.14)",
  display: "flex",
  flexWrap: "wrap",
  gap: "lg",
  insetInline: "0",
  py: "lg",
  px: "xl",
  paddingInlineStart: "calc(var(--spacing-xl) + env(safe-area-inset-left))",
  paddingInlineEnd: "calc(var(--spacing-xl) + env(safe-area-inset-right))",
  paddingTop: "calc(var(--spacing-lg) + env(safe-area-inset-top))",
  // フローに載せて本文を押し下げる。fixed で重ねると、下にある戻る・保存が
  // 見えないままフォーカスを受ける（2.4.11）。
  position: "sticky",
  top: "0",
  zIndex: 40,
});

/** ナビゲーションの制御なので form の外に置く。 */
export const DiscardBar = ({
  onContinue,
  onDiscard,
}: {
  onContinue: () => void;
  onDiscard: () => void;
}) => {
  const messageId = useId();

  return (
    <div className={bar}>
      <p
        className={css({ flex: 1, fontSize: "0.78125rem", m: 0 })}
        id={messageId}
      >
        保存していない変更があります。
      </p>
      <Button
        // 破壊的な側ではなく、安全側の選択肢にフォーカスを置く。
        aria-describedby={messageId}
        autoFocus
        onPress={onContinue}
      >
        <Pencil aria-hidden="true" size={12} />
        編集を続ける
      </Button>
      <Button onPress={onDiscard} variant="danger">
        <Trash2 aria-hidden="true" size={12} />
        破棄して移動
      </Button>
    </div>
  );
};
