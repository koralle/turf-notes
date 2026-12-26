/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events -- リッチな候補行は native の datalist / select / option で表現できないため、APG の combobox + listbox パターンを使う */
import { useVirtualizer } from "@tanstack/react-virtual";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import {
  CircleAlert,
  LoaderCircle,
  RotateCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { startTransition, useEffect, useId, useRef, useState } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { css, cx } from "styled-system/css";

import { Button } from "../button";

/** 候補の表示状態。取得と debounce はアプリ側の器が決める。 */
export type SearchPaletteStatus =
  | "empty"
  | "error"
  | "idle"
  | "loading"
  | "ready";

const hintText = {
  errorDescription: "通信状況を確認して、もう一度お試しください。",
  errorTitle: "検索に失敗しました。",
  idle: "タイトル・本文・タグからメモを検索できます。",
  loading: "検索中…",
};

// コマンドパレットの配置。画面の上寄りに置く。
// 幕もモーダルもスクロールさせない。背景と候補の両方が動くと入力欄を見失う。
const overlay = css({
  alignItems: "flex-start",
  bg: "bgOverlay",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  overflow: "clip",
  px: { base: "md", md: "xl" },
  py: { base: "md", md: "xl" },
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
  // 初期状態や0件でも、幕の余白を引いた高さまで Viewport いっぱいを使う。
  h: {
    base: "calc(100dvh - var(--spacing-xl))",
    md: "calc(100dvh - var(--spacing-4xl))",
  },
  // スマホは幕の内側いっぱい（左右 md）。広い画面では Viewport の 60% を上限にする。
  maxW: { base: "100%", md: "60vi" },
  minHeight: 0,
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
});

const body = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
});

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

// フォーカスリングは虫眼鏡・入力欄・クリアをまとめて囲む（入力欄だけに付けない）。
const field = css({
  alignItems: "center",
  bg: "bgPage",
  boxSizing: "border-box",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  flex: 1,
  gap: "md",
  h: "52px",
  px: "lg",
  py: "0",
  transitionDuration: "fast",
  transitionProperty: "border-color, outline-color",
  transitionTimingFunction: "standard",
  _focusWithin: {
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

const closeButton = css({
  borderRadius: "10px",
  color: "textTertiary",
  flexShrink: 0,
  h: "52px",
  p: 0,
  w: "52px",
});

const icon = css({ color: "textTertiary", display: "flex", flexShrink: 0 });

const searchInput = css({
  bg: "transparent",
  border: "none",
  color: "textPrimary",
  flex: 1,
  fontFamily: "inherit",
  // 虫眼鏡・クリアより主役。段は subhead（16〜18px）で、モバイルでも iOS の自動ズーム下限を超える。
  fontSize: "subhead",
  minWidth: 0,
  outline: "none",
  p: 0,
  // クリアは自前のボタンに1つだけ置く。ブラウザ標準の検索クリア（×）は消す。
  "&::-webkit-search-cancel-button": {
    appearance: "none",
    display: "none",
  },
  _placeholder: { color: "textSecondary" },
});

const clearButton = css({
  borderRadius: "6px",
  color: "textTertiary",
  flexShrink: 0,
  h: { base: "44px", md: "36px" },
  p: 0,
  w: { base: "44px", md: "36px" },
  _pointerCoarse: { h: "44px", w: "44px" },
});

// 行間は spacing トークン（lg）と同じ値。Virtualizer には数値で渡す。
const ROW_GAP = 12;
const ROW_ESTIMATE_HEIGHT = 132;

const estimateRow = () => ROW_ESTIMATE_HEIGHT;

// 余白はスクロール容器の外側に置く。中に置くとスクロールで上端・下端に
// カードが接してしまうため、常に検索欄とモーダル端から離す。
const results = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  // 上下の余白はスクロール容器の外に置く。左右の余白は行が持つので、
  // スクロールバーはモーダルの右端に出る（コンテンツの上に重ならない）。
  py: "xl",
});

const scroll = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflowAnchor: "none",
  overflowY: "auto",
  overscrollBehavior: "contain",
});

// 非 ready の表示は結果領域の中央へ置く。auto マージンは余白が足りるときだけ
// 中央に寄せ、はみ出すときは上端から始めるので、長い文言や拡大時も切れない。
const stateBox = css({
  alignItems: "center",
  alignSelf: "center",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
  gap: "xl",
  m: "auto",
  maxW: "100%",
  px: "xl",
  py: "2xl",
  textAlign: "center",
});

const stateIcon = css({
  alignItems: "center",
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "999px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
  h: "56px",
  justifyContent: "center",
  w: "56px",
});

const stateIconDanger = css({ color: "dangerText" });

const stateSpinner = css({
  animationDuration: "1s",
  animationIterationCount: "infinite",
  animationName: "spin",
  animationTimingFunction: "linear",
});

const stateText = css({
  display: "flex",
  flexDirection: "column",
  gap: "md",
  maxW: "36em",
  textAlign: "center",
});

const stateTitle = css({
  color: "textPrimary",
  fontSize: "prose",
  fontWeight: "bold",
  lineHeight: "snug",
  m: 0,
  overflowWrap: "anywhere",
});

const stateDescription = css({
  color: "textSecondary",
  fontSize: "ui",
  lineHeight: "loose",
  m: 0,
  overflowWrap: "anywhere",
  textStyle: "body",
});

const stateActions = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "lg",
  justifyContent: "center",
});

const list = css({
  flexShrink: 0,
  listStyle: "none",
  m: 0,
  p: 0,
  position: "relative",
  w: "100%",
});

const row = css({
  left: "xl",
  position: "absolute",
  right: "xl",
  top: 0,
});

// 一覧の行をそのまま入れる器。選択状態は中身のカードを一覧のホバーと同じ面へ寄せる。
const option = css({
  bg: "transparent",
  border: "none",
  borderRadius: "14px",
  cursor: "pointer",
  display: "block",
  p: 0,
  textAlign: "left",
  "&[data-active] > *": {
    bg: "bgHover",
    borderColor: "accentBorder",
    boxShadow: "lift",
  },
  "@media (forced-colors: active)": {
    "&[data-active]": {
      outlineColor: "[CanvasText]",
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
  },
});

const footer = css({
  alignItems: "center",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "lg",
  px: "xl",
  py: "md",
});

const keyHints = css({
  alignItems: "center",
  color: "textTertiary",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "meta",
  gap: "md",
  _pointerCoarse: { display: "none" },
});

const keyGroup = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "xs",
});

const key = css({
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "4px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textSecondary",
  fontFamily: "inherit",
  fontSize: "meta",
  px: "xs",
  py: "hair",
});

const footerActionSlot = css({ ms: "auto" });

export interface SearchPaletteCoreProps {
  /** 候補のメモ。取得と絞り込みは器が持つ。 */
  candidates: MemoSummary[];
  /** フッターの右側に置く操作（「すべての結果を見る」など）。 */
  footerAction?: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onQueryChange: (value: string) => void;
  /** エラー表示の「再試行」。 */
  onRetry: () => Promise<void> | void;
  onSelect: (id: MemoSummary["id"]) => void;
  query: string;
  /** 1件分の行。一覧の行をそのまま渡せる。 */
  renderCandidate: (memo: MemoSummary) => ReactNode;
  status: SearchPaletteStatus;
  /** idle・empty の文言の下に置く導線。取得と遷移はアプリ側が持つ。 */
  stateAction?: ReactNode;
}

const StateMessage = ({
  action,
  children,
  glyph,
  iconClassName,
  role,
  textId,
  title,
}: {
  action?: ReactNode;
  children: ReactNode;
  glyph: ReactNode;
  iconClassName?: string;
  role?: "alert" | "status";
  textId?: string;
  title?: ReactNode;
}) => (
  <div className={stateBox} role={role}>
    <span aria-hidden="true" className={cx(stateIcon, iconClassName)}>
      {glyph}
    </span>
    <div className={stateText}>
      {title === undefined ? null : <p className={stateTitle}>{title}</p>}
      <p className={stateDescription} id={textId}>
        {children}
      </p>
    </div>
    {action === undefined ? null : <div className={stateActions}>{action}</div>}
  </div>
);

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

  const activate = () => {
    if (activeMemo !== undefined) {
      onSelect(activeMemo.id);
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

  let content: ReactNode;

  switch (status) {
    case "ready": {
      content = (
        <div
          aria-label="検索結果"
          className={list}
          id={listboxId}
          role="listbox"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const isActive = virtualItem.index === safeActive;
            const memo = activeCandidates[virtualItem.index];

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

      break;
    }

    case "error": {
      content = (
        <StateMessage
          action={
            <Button
              onPress={() => {
                startTransition(async () => {
                  // 再試行でボタンが消えるとき、フォーカスを入力欄へ戻す。
                  inputRef.current?.focus();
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

      break;
    }

    case "empty": {
      content = (
        <StateMessage
          action={stateAction}
          glyph={<SearchX size={28} />}
          role="status"
          title={`「${query.trim()}」に一致するメモはありませんでした。`}
        >
          検索語を変えるか、別のキーワードで試してください。
        </StateMessage>
      );

      break;
    }

    case "idle": {
      content = (
        <StateMessage
          action={stateAction}
          glyph={<Search size={28} />}
          textId={stateTextId}
        >
          {hintText.idle}
        </StateMessage>
      );

      break;
    }

    case "loading": {
      content = (
        <StateMessage
          action={
            <Button
              onPress={() => {
                startTransition(() => {
                  onQueryChange("");
                  inputRef.current?.focus();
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

      break;
    }

    /* v8 ignore next -- @preserve SearchPaletteStatus の全ケースを列挙している */
    default: {
      content = null;
    }
  }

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
                  onKeyDown={handleKeyDown}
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
            <div className={results}>
              <div
                aria-busy={status === "loading" ? true : undefined}
                className={scroll}
                ref={scrollRef}
              >
                {content}
              </div>
            </div>
            <div className={footer}>
              <div className={keyHints}>
                {status === "ready" ? (
                  <>
                    <span className={keyGroup}>
                      <kbd className={key}>↑</kbd>
                      <kbd className={key}>↓</kbd>
                      移動
                    </span>
                    <span className={keyGroup}>
                      <kbd className={key}>Enter</kbd>
                      開く
                    </span>
                  </>
                ) : null}
                <span className={keyGroup}>
                  <kbd className={key}>Esc</kbd>
                  閉じる
                </span>
              </div>
              {footerAction === undefined ? null : (
                <div className={footerActionSlot}>{footerAction}</div>
              )}
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};
