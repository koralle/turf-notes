import { useHotkey } from "@tanstack/react-hotkeys";
import { Button, Kbd } from "@turf-notes/ui";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import {
  Suspense,
  lazy,
  startTransition,
  useCallback,
  useRef,
  useState,
} from "react";
import { css } from "styled-system/css";

import { OpenSearchContext, useOpenSearch } from "./use-open-search";
import { useShortcutLabel } from "./use-shortcut-label";

const loadSearchDialog = async () => await import("./dialog");

/** 検索モーダル。開くまで実装（と react-aria の Modal）を読み込まない。 */
const SearchDialog = lazy(async () => {
  const dialog = await loadSearchDialog();

  return { default: dialog.SearchDialog };
});

/** 開く前に取りに行く。押してから読み込むと、開くまで間が空く。 */
const preloadSearchDialog = () => {
  void loadSearchDialog();
};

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

/** 検索モーダルの開閉を1か所で持ち、認証済みレイアウトに1つだけ置く。 */
export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const openedLocation = useRef<string | null>(null);

  const open = useCallback(() => {
    openedLocation.current = window.location.href;
    setHasOpened(true);
    preloadSearchDialog();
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
      {hasOpened ? (
        <Suspense fallback={null}>
          <SearchDialog
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            openedLocation={openedLocation}
          />
        </Suspense>
      ) : null}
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
      onFocus={preloadSearchDialog}
      onHoverStart={preloadSearchDialog}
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
      onFocus={preloadSearchDialog}
      onHoverStart={preloadSearchDialog}
      onPress={() => {
        startTransition(open);
      }}
      variant="ghost"
    >
      <Search aria-hidden="true" nonScalingStroke size={19} />
    </Button>
  );
};
