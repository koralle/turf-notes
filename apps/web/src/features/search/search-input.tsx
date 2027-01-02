import { Button } from "@turf-notes/ui";
import { LoaderCircle, Search, X } from "lucide-react";
import type { RefObject, TransitionFunction } from "react";
import { startTransition } from "react";
import { Input, SearchField } from "react-aria-components";
import { css } from "styled-system/css";

const baseField = css.raw({
  alignItems: "center",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  flex: 1,
  gap: "md",
  minWidth: 0,
  px: "lg",
  py: "0",
  transitionDuration: "fast",
  transitionProperty: "border-color, outline-color",
  transitionTimingFunction: "standard",
  _focusWithin: {
    borderColor: "accentBorder",
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

const modalField = css(baseField, { bg: "bgPage", h: "rowMin" });
const pageField = css(baseField, { bg: "bgSurface", h: "touchTarget" });

const icon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

const pendingSpinner = css({
  animationDuration: "spin",
  animationIterationCount: "infinite",
  animationName: "spin",
  animationTimingFunction: "linear",
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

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
  borderRadius: "sm",
  color: "textTertiary",
  flexShrink: 0,
  h: { base: "touchTarget", md: "controlLg" },
  p: 0,
  w: { base: "touchTarget", md: "controlLg" },
  _pointerCoarse: { h: "touchTarget", w: "touchTarget" },
});

const isSafariImeConfirmingKey = (event: KeyboardEvent): boolean => {
  // oxlint-disable-next-line typescript/no-deprecated -- Safari は IME 確定の Enter を isComposing=false / keyCode=229 で届ける（WebKit bug 165004）
  const keyCode: number = event.keyCode;

  return keyCode === 229 && (event.key === "Enter" || event.key === "Escape");
};

type SearchInputProps = {
  describedBy?: string | undefined;
  inputRef?: RefObject<HTMLInputElement | null> | undefined;
  isPending?: boolean | undefined;
  isReady?: boolean | undefined;
  listboxId?: string | undefined;
  onClose?: TransitionFunction | undefined;
  query: string;
} & (
  | { onValueChange?: undefined; variant: "modal" }
  | { onValueChange: (value: string) => void; variant: "page" }
);

export const SearchInput = (props: SearchInputProps) => {
  const {
    describedBy,
    inputRef,
    isPending = false,
    isReady = false,
    listboxId,
    onClose,
    query,
    variant,
  } = props;

  const isCombobox = variant === "modal" && isReady;

  const controlledProps =
    props.variant === "page"
      ? { onChange: props.onValueChange, value: query }
      : {};

  return (
    <SearchField
      {...controlledProps}
      aria-label="メモを検索"
      autoFocus={variant === "modal"}
      className={variant === "modal" ? modalField : pageField}
    >
      <span aria-hidden="true" className={icon}>
        <Search size={variant === "modal" ? 20 : 18} />
      </span>
      <Input
        aria-autocomplete={isCombobox ? "list" : undefined}
        aria-busy={isPending ? true : undefined}
        aria-controls={isCombobox ? listboxId : undefined}
        aria-describedby={describedBy}
        aria-expanded={isCombobox ? true : undefined}
        autoCapitalize="none"
        autoCorrect="off"
        className={searchInput}
        enterKeyHint="search"
        onKeyDown={(event) => {
          // SearchField の Esc は入力を消して伝播を止めるため、モーダルを閉じる側で受ける。
          if (
            event.key === "Escape" &&
            onClose !== undefined &&
            !event.nativeEvent.isComposing &&
            !isSafariImeConfirmingKey(event.nativeEvent)
          ) {
            startTransition(onClose);
          }
        }}
        onKeyDownCapture={(event) => {
          if (isSafariImeConfirmingKey(event.nativeEvent)) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        placeholder="検索"
        ref={inputRef}
        role={isCombobox ? "combobox" : undefined}
        spellCheck={false}
      />
      {isPending ? (
        <span aria-hidden="true" className={pendingSpinner}>
          <LoaderCircle size={16} />
        </span>
      ) : null}
      {query === "" ? null : (
        <Button
          aria-label="検索をクリア"
          className={clearButton}
          slot="clear"
          variant="ghost"
        >
          <X aria-hidden="true" size={variant === "modal" ? 17 : 16} />
        </Button>
      )}
    </SearchField>
  );
};
