import { useHotkey } from "@tanstack/react-hotkeys";
import { Button, Kbd } from "@turf-notes/ui";
import { Search } from "lucide-react";
import type { ReactNode, TransitionFunction } from "react";
import {
  createContext,
  startTransition,
  use,
  useCallback,
  useRef,
  useState,
} from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { css } from "styled-system/css";

import { SearchModalContent } from "./modal";
import { useShortcutLabel } from "./use-shortcut-label";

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
    base: "max(var(--spacing-md), env(safe-area-inset-bottom))",
    md: "max(var(--spacing-xl), env(safe-area-inset-bottom))",
  },
  pl: {
    base: "max(var(--spacing-md), env(safe-area-inset-left))",
    md: "max(var(--spacing-xl), env(safe-area-inset-left))",
  },
  pr: {
    base: "max(var(--spacing-md), env(safe-area-inset-right))",
    md: "max(var(--spacing-xl), env(safe-area-inset-right))",
  },
  pt: {
    base: "max(var(--spacing-md), env(safe-area-inset-top))",
    md: "max(var(--spacing-xl), env(safe-area-inset-top))",
  },
  position: "fixed",
  zIndex: 30,
});

const panel = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "dialog",
  display: "flex",
  flexDirection: "column",
  // 初期状態や0件でも、幕の余白とセーフエリアを引いた高さまで Viewport いっぱいを使う。
  h: "100%",
  // スマホは幕の内側いっぱい（左右 md）。広い画面では Viewport の 60% を上限にする。
  maxW: { base: "100%", md: "60vi" },
  minHeight: 0,
  overscrollBehavior: "contain",
  overflow: "hidden",
  w: "100%",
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

// 口は入力欄と同じ形の面にして、押すと検索が開くと分かるようにする。
const trigger = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textTertiary",
  fontWeight: "normal",
  gap: "md",
  minH: "44px",
  px: "lg",
  py: 0,
  textAlign: "left",
  w: "100%",
  _hover: {
    bg: "bgSurface",
    borderColor: "accentBorder",
    color: "textSecondary",
  },
  "@media (pointer: fine) and (min-width: 768px)": { minH: "36px" },
});

const triggerLabel = css({ flex: 1 });

const triggerIcon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

const headerSearchButton = css({
  borderRadius: "8px",
  color: "textSecondary",
  flexShrink: 0,
  h: "44px",
  p: 0,
  w: "44px",
});

/* v8 ignore next -- @preserve provider の外では検索を開かない（単体の Story 用） */
const noopOpen = (): void => undefined;
const OpenSearchContext = createContext<TransitionFunction>(noopOpen);

export const useOpenSearch = () => use(OpenSearchContext);

/** 検索モーダルの開閉を1か所で持ち、認証済みレイアウトに1つだけ置く。 */
export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const openedLocation = useRef<string | null>(null);

  const open = useCallback(() => {
    openedLocation.current = window.location.href;
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  useHotkey("Mod+K", () => {
    if (isOpen) {
      startTransition(close);
    } else {
      startTransition(open);
    }
  });

  return (
    <>
      <OpenSearchContext.Provider value={open}>
        {children}
      </OpenSearchContext.Provider>
      <ModalOverlay
        className={overlay}
        isDismissable
        isOpen={isOpen}
        onOpenChange={setIsOpen}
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
    </>
  );
};

/** サイドバーやホーム上部に置く検索の口。 */
export const SearchTrigger = () => {
  const open = useOpenSearch();
  const label = useShortcutLabel();

  return (
    <Button
      aria-haspopup="dialog"
      className={trigger}
      onPress={() => {
        startTransition(open);
      }}
      variant="ghost"
    >
      <Search
        aria-hidden="true"
        className={triggerIcon}
        nonScalingStroke
        size={15}
      />
      <span className={triggerLabel}>検索</span>
      <Kbd aria-hidden="true" variant="shortcut">
        {label}
      </Kbd>
    </Button>
  );
};

/** モバイルのサブ画面ヘッダーに置く検索の入口。 */
export const MobileSearchButton = () => {
  const open = useOpenSearch();

  return (
    <Button
      aria-haspopup="dialog"
      aria-label="検索"
      className={headerSearchButton}
      onPress={() => {
        startTransition(open);
      }}
      variant="ghost"
    >
      <Search aria-hidden="true" nonScalingStroke size={19} />
    </Button>
  );
};
