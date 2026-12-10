import { ChevronLeft } from "@lucide/solid";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { css } from "styled-system/css";

const headerStyle = css({
  alignItems: "center",
  bg: "panel",
  borderBottomColor: "line",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: { base: "flex", md: "none" },
  flex: "0 0 auto",
  gap: "4px",
  minH: "54px",
  px: "6px",
  py: "5px",
  position: "sticky",
  top: 0,
  zIndex: 10,
});

const backStyle = css({
  alignItems: "center",
  color: "muted",
  display: "flex",
  h: "44px",
  justifyContent: "center",
  w: "44px",
});

const titleStyle = css({ fontSize: "14.5px", textStyle: "heading" });

const actionSlot = css({
  alignItems: "center",
  display: "flex",
  ml: "auto",
  pr: "6px",
});

const noteStyle = css({
  color: "faint",
  fontSize: "11.5px",
  ml: "auto",
  pr: "12px",
});

/**
 * スマートフォン用のサブ画面ヘッダー。タブバーを隠す画面で使う。
 * PC では表示しない（`md` で `display: none`）。
 */
export const MobileHeader = (props: {
  title: string;
  onBack: () => void;
  action?: JSX.Element | undefined;
  note?: string | undefined;
}) => (
  <div class={headerStyle}>
    <button
      aria-label="戻る"
      class={backStyle}
      onClick={props.onBack}
      type="button"
    >
      <ChevronLeft size={21} />
    </button>
    <span class={titleStyle}>{props.title}</span>
    <Show
      when={props.action !== undefined}
      fallback={
        <Show when={props.note !== undefined}>
          <span class={noteStyle}>{props.note}</span>
        </Show>
      }
    >
      <div class={actionSlot}>{props.action}</div>
    </Show>
  </div>
);
