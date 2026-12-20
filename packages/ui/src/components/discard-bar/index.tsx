import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { css } from "styled-system/css";

import { Button } from "../button";

const bar = css({
  alignItems: "center",
  bg: "surface",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  p: "10px 16px",
});

/** ナビゲーションの制御なので form の外に置く。 */
export const DiscardBar = ({
  onContinue,
  onDiscard,
}: {
  onContinue: () => void;
  onDiscard: () => void;
}) => {
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // 破壊的な側ではなく、安全側の選択肢にフォーカスを置く。
    continueRef.current?.focus();
  }, []);

  return (
    <div className={bar}>
      <span className={css({ flex: 1, fontSize: "12.5px" })}>
        保存していない変更があります。
      </span>
      <Button onPress={onDiscard}>
        <Trash2 aria-hidden="true" size={12} />
        破棄して移動
      </Button>
      <Button onPress={onContinue} ref={continueRef} variant="ghost">
        <Pencil aria-hidden="true" size={12} />
        編集を続ける
      </Button>
    </div>
  );
};
