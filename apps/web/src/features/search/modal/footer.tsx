import { Link } from "@tanstack/react-router";
import { Kbd } from "@turf-notes/ui";
import type { TransitionFunction } from "react";
import { startTransition } from "react";
import { css, cx } from "styled-system/css";

const footer = css({
  alignItems: "center",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "lg",
  px: "xl",
  py: "md",
});

const keyHints = css({
  alignItems: "center",
  color: "textTertiary",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "meta",
  gap: "md",
  _pointerCoarse: { display: "none" },
});

const idleFooter = css({
  _pointerCoarse: { display: "none" },
});

const keyGroup = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "xs",
});

const footerActionSlot = css({ ms: "auto" });

const seeAllLink = css({
  alignItems: "center",
  borderRadius: "sm",
  color: "accentText",
  display: "inline-flex",
  fontSize: "meta",
  fontWeight: "bold",
  // 指で触る端末では触れる高さを保ち、マウスの端末では字面の高さに合わせる。
  minH: "touchTarget",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
  "@media (pointer: fine) and (min-width: 768px)": { minH: "controlXs" },
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "hair",
  },
});

const EscHint = () => (
  <span className={keyGroup}>
    <Kbd>Esc</Kbd>
    閉じる
  </span>
);

const ReadyHints = () => (
  <>
    <span className={keyGroup}>
      <Kbd>↑</Kbd>
      <Kbd>↓</Kbd>
      移動
    </span>
    <span className={keyGroup}>
      <Kbd>Enter</Kbd>
      開く
    </span>
  </>
);

export const SearchFooter = ({
  onClose,
  ready,
  searchQuery,
}: {
  onClose: TransitionFunction;
  ready: boolean;
  searchQuery: string;
}) => {
  if (!ready) {
    return (
      <div className={cx(footer, idleFooter)}>
        <div className={keyHints}>
          <EscHint />
        </div>
      </div>
    );
  }

  return (
    <div className={footer}>
      <div className={keyHints}>
        <ReadyHints />
        <EscHint />
      </div>
      <div className={footerActionSlot}>
        <Link
          className={seeAllLink}
          onClick={() => {
            startTransition(onClose);
          }}
          search={{ q: searchQuery }}
          to="/search"
        >
          すべての結果を見る
        </Link>
      </div>
    </div>
  );
};
