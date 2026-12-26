import { Search, X } from "lucide-react";
import type { KeyboardEvent, RefObject } from "react";
import { startTransition } from "react";

import { Button } from "../button";
import {
  clearButton,
  closeButton,
  field,
  icon,
  searchInput,
  searchRow,
} from "./styles";
import type { SearchPaletteStatus } from "./types";

/** 入力欄と閉じるボタンの行。フォーカスは開いている間ずっと入力欄に残す。 */
export const SearchRow = ({
  activeOptionId,
  inputRef,
  listboxId,
  onKeyDown,
  onOpenChange,
  onQueryChange,
  query,
  stateTextId,
  status,
}: {
  activeOptionId: string | undefined;
  inputRef: RefObject<HTMLInputElement | null>;
  listboxId: string;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onOpenChange: (isOpen: boolean) => void;
  onQueryChange: (value: string) => void;
  query: string;
  stateTextId: string;
  status: SearchPaletteStatus;
}) => (
  <div className={searchRow}>
    <div className={field}>
      <span aria-hidden="true" className={icon}>
        <Search size={20} />
      </span>
      <input
        aria-activedescendant={activeOptionId}
        aria-autocomplete="list"
        aria-controls={status === "ready" ? listboxId : undefined}
        aria-describedby={status === "idle" ? stateTextId : undefined}
        aria-expanded={status === "ready"}
        aria-label="メモを検索"
        autoComplete="off"
        autoFocus
        className={searchInput}
        onChange={(event) => {
          onQueryChange(event.target.value);
        }}
        onKeyDown={onKeyDown}
        placeholder="検索"
        ref={inputRef}
        role="combobox"
        type="search"
        value={query}
      />
      {query === "" ? null : (
        <Button
          aria-label="検索をクリア"
          className={clearButton}
          onPress={() => {
            startTransition(() => {
              onQueryChange("");
              inputRef.current?.focus();
            });
          }}
          variant="ghost"
        >
          <X aria-hidden="true" size={17} />
        </Button>
      )}
    </div>
    <Button
      aria-label="閉じる"
      className={closeButton}
      onPress={() => {
        startTransition(() => {
          onOpenChange(false);
        });
      }}
      variant="ghost"
    >
      <X aria-hidden="true" size={20} />
    </Button>
  </div>
);
