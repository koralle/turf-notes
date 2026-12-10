import { Trash2 } from "@lucide/solid";
import { onSettled } from "solid-js";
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
export const DiscardBar = (props: {
  onContinue: () => void;
  onDiscard: () => void;
}) => {
  let continueRef: HTMLButtonElement | undefined;

  // 破壊的な側ではなく、安全側の選択肢にフォーカスを置く（描画が落ち着いてから 1 度）。
  onSettled(() => {
    continueRef?.focus();
  });

  return (
    <div class={bar}>
      <span class={css({ flex: 1, fontSize: "12.5px" })}>
        保存していない変更があります。
      </span>
      <button class={primaryBtn} onClick={props.onDiscard} type="button">
        <Trash2 aria-hidden="true" size={12} />
        破棄して移動
      </button>
      <button
        class={css({
          color: "muted",
          cursor: "pointer",
          fontSize: "12.5px",
          p: "8px",
        })}
        onClick={props.onContinue}
        ref={(element) => {
          continueRef = element;
        }}
        type="button"
      >
        編集を続ける
      </button>
    </div>
  );
};
