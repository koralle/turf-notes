import { Dialog, Modal, ModalOverlay } from "react-aria-components";

import { SearchFooter } from "./footer";
import { SearchResults } from "./search-results";
import { SearchRow } from "./search-row";
import { body, dialog, overlay, panel, results, scroll } from "./styles";
import type { SearchPaletteCoreProps } from "./types";
import { useSearchPalette } from "./use-search-palette";

export type { SearchPaletteCoreProps, SearchPaletteStatus } from "./types";

/**
 * 検索モーダル。入力欄・状態ごとの文言・候補一覧を持ち、
 * クエリの取得と遷移はアプリ側の器が担う。
 * 入力中は入力欄にフォーカスを残したまま上下キーで候補を選び、
 * Enter で選ぶ。Esc で閉じる（ModalOverlay が受ける）。
 * 候補は input の combobox / aria-activedescendant で関連付ける。
 */
export const SearchPaletteCore = ({
  candidates,
  footerAction,
  isOpen,
  onOpenChange,
  onQueryChange,
  onRetry,
  onSelect,
  query,
  renderCandidate,
  stateAction,
  status,
}: SearchPaletteCoreProps) => {
  const {
    activeCandidates,
    activeOptionId,
    handleKeyDown,
    inputRef,
    listboxId,
    safeActive,
    scrollRef,
    select,
    stateTextId,
    virtualizer,
  } = useSearchPalette({ candidates, isOpen, onSelect, query, status });

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <ModalOverlay
      className={overlay}
      isDismissable
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <Modal className={panel}>
        <Dialog aria-label="検索" className={dialog}>
          <div className={body}>
            <SearchRow
              activeOptionId={activeOptionId}
              inputRef={inputRef}
              listboxId={listboxId}
              onKeyDown={handleKeyDown}
              onOpenChange={onOpenChange}
              onQueryChange={onQueryChange}
              query={query}
              stateTextId={stateTextId}
              status={status}
            />
            <div className={results}>
              <div
                aria-busy={status === "loading" ? true : undefined}
                className={scroll}
                ref={scrollRef}
              >
                <SearchResults
                  candidates={activeCandidates}
                  focusInput={focusInput}
                  listboxId={listboxId}
                  onQueryChange={onQueryChange}
                  onRetry={onRetry}
                  onSelect={select}
                  query={query}
                  renderCandidate={renderCandidate}
                  safeActive={safeActive}
                  stateAction={stateAction}
                  stateTextId={stateTextId}
                  status={status}
                  virtualizer={virtualizer}
                />
              </div>
            </div>
            <SearchFooter footerAction={footerAction} status={status} />
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};
