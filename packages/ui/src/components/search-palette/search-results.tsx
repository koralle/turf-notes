/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events -- リッチな候補行は native の datalist / select / option で表現できないため、APG の combobox + listbox パターンを使う */
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import {
  CircleAlert,
  LoaderCircle,
  RotateCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { startTransition } from "react";

import { Button } from "../button";
import { StateMessage } from "./state-message";
import { list, option, row, stateIconDanger, stateSpinner } from "./styles";
import type { SearchPaletteStatus } from "./types";
import type { useSearchPalette } from "./use-search-palette";

const hintText = {
  errorDescription: "通信状況を確認して、もう一度お試しください。",
  errorTitle: "検索に失敗しました。",
  idle: "タイトル・本文・タグからメモを検索できます。",
  loading: "検索中…",
};

/** 状態ごとの結果領域の中身。ready のときだけ仮想スクロールの候補一覧を出す。 */
export const SearchResults = ({
  candidates,
  focusInput,
  listboxId,
  onQueryChange,
  onRetry,
  onSelect,
  query,
  renderCandidate,
  safeActive,
  stateAction,
  stateTextId,
  status,
  virtualizer,
}: {
  candidates: MemoSummary[];
  focusInput: () => void;
  listboxId: string;
  onQueryChange: (value: string) => void;
  onRetry: () => Promise<void> | void;
  onSelect: (id: MemoSummary["id"]) => void;
  query: string;
  renderCandidate: (memo: MemoSummary) => ReactNode;
  safeActive: number;
  stateAction?: ReactNode;
  stateTextId: string;
  status: SearchPaletteStatus;
  virtualizer: ReturnType<typeof useSearchPalette>["virtualizer"];
}) => {
  switch (status) {
    case "ready": {
      return (
        <div
          aria-label="検索結果"
          className={list}
          id={listboxId}
          role="listbox"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const isActive = virtualItem.index === safeActive;
            const memo = candidates[virtualItem.index];

            /* v8 ignore if -- @preserve count は activeCandidates.length なので、仮想項目の index は必ず候補の範囲に収まる */
            if (memo === undefined) {
              return null;
            }

            return (
              <div
                aria-selected={isActive}
                className={`${row} ${option}`}
                data-active={isActive ? "true" : undefined}
                data-index={virtualItem.index}
                id={`${listboxId}-option-${virtualItem.index}`}
                key={virtualItem.key}
                onClick={() => {
                  onSelect(memo.id);
                }}
                ref={virtualizer.measureElement}
                role="option"
                style={{
                  transform: `translateY(${virtualItem.start}px)`,
                }}
                tabIndex={-1}
              >
                {renderCandidate(memo)}
              </div>
            );
          })}
        </div>
      );
    }

    case "error": {
      return (
        <StateMessage
          action={
            <Button
              onPress={() => {
                startTransition(async () => {
                  // 再試行でボタンが消えるとき、フォーカスを入力欄へ戻す。
                  focusInput();
                  await onRetry();
                });
              }}
              size="sm"
              variant="primary"
            >
              <RotateCw aria-hidden="true" size={14} />
              再試行
            </Button>
          }
          glyph={<CircleAlert size={28} />}
          iconClassName={stateIconDanger}
          role="alert"
          title={hintText.errorTitle}
        >
          {hintText.errorDescription}
        </StateMessage>
      );
    }

    case "empty": {
      return (
        <StateMessage
          action={stateAction}
          glyph={<SearchX size={28} />}
          role="status"
          title={`「${query.trim()}」に一致するメモはありませんでした。`}
        >
          検索語を変えるか、別のキーワードで試してください。
        </StateMessage>
      );
    }

    case "idle": {
      return (
        <StateMessage
          action={stateAction}
          glyph={<Search size={28} />}
          textId={stateTextId}
        >
          {hintText.idle}
        </StateMessage>
      );
    }

    case "loading": {
      return (
        <StateMessage
          action={
            <Button
              onPress={() => {
                startTransition(() => {
                  onQueryChange("");
                  focusInput();
                });
              }}
              size="sm"
              variant="outline"
            >
              <X aria-hidden="true" size={14} />
              検索をやめる
            </Button>
          }
          glyph={<LoaderCircle className={stateSpinner} size={28} />}
          role="status"
        >
          {hintText.loading}
        </StateMessage>
      );
    }

    /* v8 ignore next -- @preserve SearchPaletteStatus の全ケースを列挙している */
    default: {
      return null;
    }
  }
};
