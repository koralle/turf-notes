import { Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "react-aria-components";
import { css } from "styled-system/css";

const bar = css({
  alignItems: "center",
  bg: "panel",
  borderBottomColor: "line",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  p: "10px 16px",
});

const primaryBtn = css({
  alignItems: "center",
  bg: "accent",
  border: "none",
  borderRadius: "9px",
  color: "#fff",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "12.5px",
  fontWeight: 600,
  gap: "3px",
  px: "14px",
  py: "8px",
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
      <Button className={primaryBtn} onPress={onDiscard}>
        <Trash2 aria-hidden="true" size={12} />
        破棄して移動
      </Button>
      <Button
        className={css({
          color: "muted",
          cursor: "pointer",
          fontSize: "12.5px",
          p: "8px",
        })}
        onPress={onContinue}
        ref={continueRef}
      >
        編集を続ける
      </Button>
    </div>
  );
};
