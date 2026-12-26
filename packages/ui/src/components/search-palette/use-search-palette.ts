import { useVirtualizer } from "@tanstack/react-virtual";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { KeyboardEvent } from "react";
import { startTransition, useEffect, useId, useRef, useState } from "react";

import { ROW_GAP, estimateRow } from "./styles";
import type { SearchPaletteStatus } from "./types";

/** 候補の選択・仮想スクロール・キー操作を束ねる。見た目は持たない。 */
export const useSearchPalette = ({
  candidates,
  isOpen,
  onSelect,
  query,
  status,
}: {
  candidates: MemoSummary[];
  isOpen: boolean;
  onSelect: (id: MemoSummary["id"]) => void;
  query: string;
  status: SearchPaletteStatus;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevOpen, setPrevOpen] = useState(isOpen);
  const [prevQuery, setPrevQuery] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const stateTextId = useId();

  // 取得中の古い候補を Enter で開かないよう、候補は ready のときだけ有効にする。
  const activeCandidates = status === "ready" ? candidates : [];

  // oxlint-disable-next-line react/incompatible-library -- TanStack Virtual は React Compiler 非対応の API を返すが、このコンポーネント内だけで使う
  const virtualizer = useVirtualizer({
    count: activeCandidates.length,
    estimateSize: estimateRow,
    gap: ROW_GAP,
    getScrollElement: () => scrollRef.current,
    overscan: 3,
    // React 19 の flushSync 警告を避け、通常のバッチ更新に任せる。
    useFlushSync: false,
  });

  // 開くたびに挿入モードの先頭から始める。
  if (prevOpen !== isOpen) {
    setPrevOpen(isOpen);

    if (isOpen) {
      setActiveIndex(0);
    }
  }

  // 検索語が変わったら選択を先頭へ戻す。
  if (prevQuery !== query) {
    setPrevQuery(query);
    setActiveIndex(0);
  }

  const safeActive =
    activeCandidates.length === 0
      ? -1
      : Math.min(activeIndex, activeCandidates.length - 1);

  const activeMemo = activeCandidates[safeActive];

  const activeOptionId =
    safeActive === -1 ? undefined : `${listboxId}-option-${safeActive}`;

  // 選んでいる候補が一覧の外に出たら見える位置へ寄せる（仮想スクロールなので
  // DOM の scrollIntoView ではなく Virtualizer にスクロールさせる）。
  useEffect(() => {
    if (safeActive === -1) {
      return;
    }

    virtualizer.scrollToIndex(safeActive, { align: "auto" });
  }, [query, safeActive, virtualizer]);

  const moveActive = (delta: number) => {
    const last = Math.max(activeCandidates.length - 1, 0);

    startTransition(() => {
      setActiveIndex((prev) => Math.min(Math.max(prev + delta, 0), last));
    });
  };

  // 選択は遷移（メモを開くなど）を起こすので Transition にする。呼び出し側の
  // 描画を待たず、入力欄の操作感を保ったまま次の画面を用意できる。
  const select = (id: MemoSummary["id"]) => {
    startTransition(() => {
      onSelect(id);
    });
  };

  const activate = () => {
    if (activeMemo !== undefined) {
      select(activeMemo.id);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // IME の変換候補の確定・取り消し・移動はブラウザに任せる。
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);

      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      activate();
    }
  };

  return {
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
  };
};
