import { Link } from "@tanstack/react-router";
import { SearchPaletteCore, buttonClass } from "@turf-notes/ui";
import { NotebookText, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { startTransition } from "react";
import { css } from "styled-system/css";

import { MemoRowCard } from "../memo/memo-row";
import { useSearchPalette } from "./use-palette";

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

/**
 * 検索モーダルの器。debounce して候補を取り、選ばれたら詳細へ遷移して閉じる。
 * 見た目と状態ごとの文言は `SearchPaletteCore` が持つ。
 */
export const SearchPalette = ({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) => {
  const {
    handleOpenChange,
    handleRetry,
    handleSelect,
    items,
    query,
    setQuery,
    status,
    trimmedQuery,
  } = useSearchPalette({ onOpenChange });

  let stateAction: ReactNode;

  if (status === "idle") {
    stateAction = (
      <Link
        className={buttonClass({ size: "sm", variant: "outline" })}
        onClick={() => {
          startTransition(() => {
            handleOpenChange(false);
          });
        }}
        to="/memos/new"
      >
        <Plus aria-hidden="true" size={14} />
        新規メモ
      </Link>
    );
  } else if (status === "empty") {
    stateAction = (
      <Link
        className={buttonClass({ size: "sm", variant: "outline" })}
        onClick={() => {
          startTransition(() => {
            handleOpenChange(false);
          });
        }}
        to="/"
      >
        <NotebookText aria-hidden="true" size={14} />
        すべてのメモを見る
      </Link>
    );
  }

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
      onRetry={handleRetry}
      onSelect={handleSelect}
      query={query}
      renderCandidate={(memo) => <MemoRowCard memo={memo} />}
      stateAction={stateAction}
      status={status}
    />
  );
};
