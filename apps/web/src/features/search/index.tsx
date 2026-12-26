import { useFormatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { SearchPaletteCore } from "@turf-notes/ui";
import type { SearchPaletteStatus } from "@turf-notes/ui";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useState, useSyncExternalStore } from "react";
import { css } from "styled-system/css";

import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { memoSearchQuery } from "../../rpc/queries";
import { MemoRowCard } from "../memo/memo-row";

// 口は入力欄と同じ形の面にして、押すと検索が開くと分かるようにする。
const trigger = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textTertiary",
  cursor: "pointer",
  display: "flex",
  fontSize: "ui",
  gap: "md",
  minH: "44px",
  px: "lg",
  textAlign: "left",
  transitionDuration: "fast",
  transitionProperty: "background-color, border-color, color",
  transitionTimingFunction: "standard",
  w: "100%",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { borderColor: "accentBorder", color: "textSecondary" },
  "@media (pointer: fine) and (min-width: 768px)": { minH: "36px" },
});

const triggerLabel = css({ flex: 1 });

const triggerIcon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

const shortcut = css({
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "6px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textTertiary",
  fontFamily: "inherit",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  px: "sm",
  py: "hair",
  _empty: { display: "none" },
  _pointerCoarse: { display: "none" },
});

const seeAllLink = css({
  borderRadius: "6px",
  color: "accentText",
  fontSize: "meta",
  fontWeight: "bold",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
});

const headerSearchButton = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  display: "flex",
  h: "44px",
  justifyContent: "center",
  w: "44px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
});

const noop = () => null;

// ショートカットの表記はプラットフォームで変わる。サーバーでは空にして、
// ハイドレーション後に実機の表記へ切り替える（食い違いを起こさない）。
const subscribeNoop = () => noop;

/* v8 ignore next -- @preserve サーバーでは空を返し、クライアントの描画で実機の表記になる */
const readServerShortcut = () => "";

const SearchTrigger = ({ onClick }: { onClick: () => void }) => {
  const formatForDisplay = useFormatForDisplay();

  const readShortcut = useCallback(
    () => formatForDisplay("Mod+K"),
    [formatForDisplay]
  );

  const label = useSyncExternalStore(
    subscribeNoop,
    readShortcut,
    readServerShortcut
  );

  return (
    <button
      aria-haspopup="dialog"
      className={trigger}
      onClick={onClick}
      type="button"
    >
      <Search
        aria-hidden="true"
        className={triggerIcon}
        nonScalingStroke
        size={15}
      />
      <span className={triggerLabel}>検索</span>
      <kbd aria-hidden="true" className={shortcut}>
        {label}
      </kbd>
    </button>
  );
};

/**
 * 検索モーダルの器。debounce して候補を取り、選ばれたら詳細へ遷移して閉じる。
 * 見た目と状態ごとの文言は `SearchPaletteCore` が持つ。
 */
const SearchPalette = ({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim();
  // 1文字ごとに API を叩かないよう、入力が止まってから検索する。
  const search = useDebouncedValue(query).trim();
  const pending = trimmedQuery !== search;
  const found = useQuery(memoSearchQuery(search));
  const items = found.data?.items ?? [];

  let status: SearchPaletteStatus = "ready";

  if (trimmedQuery === "") {
    status = "idle";
  } else if (pending) {
    status = "loading";
  } else if (found.isError) {
    status = "error";
  } else if (found.isFetching || found.isPlaceholderData || !found.data) {
    status = "loading";
  } else if (items.length === 0) {
    status = "empty";
  }

  // 閉じるときに検索語を捨て、次に開いたときは空から始める。
  const handleOpenChange = (open: boolean) => {
    setQuery("");
    onOpenChange(open);
  };

  return (
    <SearchPaletteCore
      candidates={items}
      footerAction={
        status === "ready" ? (
          <Link
            className={seeAllLink}
            search={{ q: trimmedQuery }}
            to="/search"
          >
            すべての結果を見る
          </Link>
        ) : undefined
      }
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      onQueryChange={setQuery}
      onRetry={() => {
        void found.refetch();
      }}
      onSelect={(id) => {
        handleOpenChange(false);
        void navigate({ params: { memoId: id }, to: "/memos/$memoId" });
      }}
      query={query}
      renderCandidate={(memo) => <MemoRowCard memo={memo} />}
      status={status}
    />
  );
};

/**
 * 検索の口とモーダル。サイドバー（PC）とホームの上部（モバイル）にそれぞれ置く。
 * 開閉は口ごとに閉じるが、Mod+K はサイドバー側の1つだけが受ける。
 */
export const SearchLauncher = ({
  hotkey = true,
  renderTrigger,
}: {
  hotkey?: boolean;
  renderTrigger?: (open: () => void) => ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useHotkey(hotkey ? "Mod+K" : undefined, () => {
    setIsOpen(true);
  });

  const open = () => {
    setIsOpen(true);
  };

  return (
    <>
      {renderTrigger === undefined ? (
        <SearchTrigger onClick={open} />
      ) : (
        renderTrigger(open)
      )}
      <SearchPalette isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

/** モバイルのサブ画面ヘッダーに置く検索の入口。 */
export const MobileSearchButton = () => (
  <SearchLauncher
    hotkey={false}
    renderTrigger={(open) => (
      <button
        aria-label="検索"
        className={headerSearchButton}
        onClick={open}
        type="button"
      >
        <Search aria-hidden="true" nonScalingStroke size={19} />
      </button>
    )}
  />
);
