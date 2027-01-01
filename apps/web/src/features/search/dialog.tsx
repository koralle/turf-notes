import type { RefObject } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { css } from "styled-system/css";

import { SearchModalContent } from "./modal";

// コマンドパレットの配置。画面の上寄りに置く。
// 幕もモーダルもスクロールさせない。背景と候補の両方が動くと入力欄を見失う。
const overlay = css({
  alignItems: "flex-start",
  bg: "bgOverlay",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  // 幕もスクロールコンテナにして、背後のページへスクロールを伝えない。
  overscrollBehavior: "contain",
  overflow: "hidden",
  // ノッチ・ホームインジケータに重ならないよう、幕の余白にセーフエリアを含める。
  pb: {
    base: "max(var(--spacing-md), env(safe-area-inset-bottom, 0px))",
    md: "max(var(--spacing-xl), env(safe-area-inset-bottom, 0px))",
  },
  pl: {
    base: "max(var(--spacing-md), env(safe-area-inset-left, 0px))",
    md: "max(var(--spacing-xl), env(safe-area-inset-left, 0px))",
  },
  pr: {
    base: "max(var(--spacing-md), env(safe-area-inset-right, 0px))",
    md: "max(var(--spacing-xl), env(safe-area-inset-right, 0px))",
  },
  pt: {
    base: "max(var(--spacing-md), env(safe-area-inset-top, 0px))",
    md: "max(var(--spacing-xl), env(safe-area-inset-top, 0px))",
  },
  position: "fixed",
  zIndex: 30,
});

const panel = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  display: "flex",
  flexDirection: "column",
  // 初期状態や0件でも、幕の余白とセーフエリアを引いた高さまで Viewport いっぱいを使う。
  h: "full",
  // スマホは幕の内側いっぱい（左右 md）。広い画面では Viewport の 60% を上限にする。
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  maxW: { base: "full", md: "60vi" },
  minHeight: 0,
  overscrollBehavior: "contain",
  overflow: "hidden",
  w: "full",
  "&[data-entering]": {
    animationDuration: "moderate",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "enter",
  },
  "&[data-exiting]": {
    animationDuration: "faster",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

const dialog = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
  overscrollBehavior: "contain",
});

/** 開いている間だけ実装を読み込む検索モーダル（`../index` の `SearchDialog` から lazy で呼ぶ）。 */
export const SearchDialog = ({
  isOpen,
  onOpenChange,
  openedLocation,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  openedLocation: RefObject<string | null>;
}) => {
  const close = () => {
    onOpenChange(false);
  };

  return (
    <ModalOverlay
      className={overlay}
      isDismissable
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      restoreFocus={({ defaultTarget }) => {
        if (
          openedLocation.current !== null &&
          openedLocation.current !== window.location.href
        ) {
          return document.querySelector("#main-content");
        }

        return defaultTarget;
      }}
    >
      <Modal className={panel}>
        <Dialog aria-label="検索" className={dialog}>
          <SearchModalContent onClose={close} />
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};
