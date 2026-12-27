import { Button } from "@turf-notes/ui";
import { X } from "lucide-react";
import type { RefObject, TransitionFunction } from "react";
import { startTransition } from "react";
import { css } from "styled-system/css";

import { SearchInput } from "../search-input";

const searchRow = css({
  alignItems: "center",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "md",
  px: "xl",
  py: "lg",
});

const closeButton = css({
  borderRadius: "10px",
  color: "textTertiary",
  flexShrink: 0,
  h: "52px",
  p: 0,
  w: "52px",
});

export const SearchRow = ({
  describedBy,
  inputRef,
  isPending,
  isReady,
  listboxId,
  onClose,
  query,
}: {
  describedBy: string | undefined;
  inputRef: RefObject<HTMLInputElement | null>;
  isPending: boolean;
  isReady: boolean;
  listboxId: string;
  onClose: TransitionFunction;
  query: string;
}) => (
  <div className={searchRow}>
    <SearchInput
      describedBy={describedBy}
      inputRef={inputRef}
      isPending={isPending}
      isReady={isReady}
      listboxId={listboxId}
      onClose={onClose}
      query={query}
      variant="modal"
    />
    <Button
      aria-label="閉じる"
      className={closeButton}
      onPress={() => {
        startTransition(onClose);
      }}
      variant="ghost"
    >
      <X aria-hidden="true" size={20} />
    </Button>
  </div>
);
