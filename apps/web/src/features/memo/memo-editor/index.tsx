import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import {
  Button,
  DiscardBar,
  ErrorBanner,
  RaceFields,
  TagChip,
  TagSection,
  TitleField,
  label,
  resolveFocusTarget,
  validateMemoDraft,
} from "@turf-notes/ui";
import type {
  FocusTarget,
  MemoDraft,
  MemoDraftErrors,
  TagPickerProps,
} from "@turf-notes/ui";
import {
  MarkdownEditorFallback,
  MobileToolbarFallback,
} from "@turf-notes/ui/markdown-editor-fallback";
import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CircleAlert,
  History,
  Save,
  Send,
} from "lucide-react";
import type { ReactNode, RefObject, SyntheticEvent } from "react";
import {
  Suspense,
  ViewTransition,
  lazy,
  memo as reactMemo,
  startTransition,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { Button as AriaButton } from "react-aria-components";
import { css, cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { MobileBackButton } from "../../mobile-nav/back-button";
import { MobileHeader } from "../../mobile-nav/mobile-header";
import { stampLabel, updatedStampLabel } from "../stamp";
import { ReferenceSection } from "./components/reference-section";
import { TagPicker } from "./components/tag-picker";
import { useMemoDraft } from "./hooks/use-memo-draft";
import { useSaveMemo } from "./hooks/use-save-memo";

type MemoTag = MemoDetail["tags"][number];

const stampBlock = css({
  color: "textTertiary",
  fontVariantNumeric: "tabular-nums",
});

const stampValue = css({ fontSize: "meta" });

/** タグ追加の中身。一覧を取りに行く器はアプリ側に置く。 */
const renderTagPicker = (props: TagPickerProps) => <TagPicker {...props} />;

/** 本文以外の項目を編集しても、本文エディタを再描画しない。 */
const BodyEditor = reactMemo(
  lazy(async () => {
    const { MarkdownEditor } = await import("@turf-notes/ui/markdown-editor");

    return { default: MarkdownEditor };
  })
);

const root = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

const pcTopbar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "none",
  gap: "md",
  minH: "controlXl",
  px: "2xl",
  py: "xs",
  _sidebar: { display: "flex" },
});

const topbarError = css({ flex: 1, minWidth: 0 });

const pcSaveCluster = css({
  alignItems: "center",
  display: "flex",
  gap: "sm",
  ml: "auto",
});

const dirtyIndicator = css({
  color: "textSecondary",
  fontSize: "meta",
  whiteSpace: "nowrap",
});

const mobileHeaderTrailingInner = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
});

const mobileDirtyLabel = css({
  color: "textSecondary",
  fontSize: "meta",
  whiteSpace: "nowrap",
});

const formLayout = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

const bodyRow = css({
  bg: "bgSurface",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  w: "full",
  "@container (min-width: 64rem)": {
    borderColor: "borderSubtle",
    borderRadius: "md",
    borderStyle: "solid",
    borderWidth: "1px",
    boxShadow: "none",
    flexDirection: "row",
    m: "md",
    w: "auto",
  },
});

const bodyRowWide = css({
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "none",
  flexDirection: "row",
  m: "md",
  w: "auto",
});

const editorPane = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  minWidth: 0,
});

const rail = css({
  bg: "bgSurface",
  borderLeftColor: "borderSubtle",
  borderLeftStyle: "solid",
  borderLeftWidth: "1px",
  display: "flex",
  flex: "0 0 clamp(17rem, 20cqi, 18.5rem)",
  flexDirection: "column",
  gap: "xl",
  minWidth: 0,
  overflowY: "auto",
  p: "xl",
  "@container (max-width: 63.999rem)": { display: "none" },
});

const chipStripOuter = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "xs",
  px: "xl",
  py: "xs",
  // SSR 直後は isWide=false のため ChipStrip が描かれる。広いコンテナでは隠して
  // hydration 前にモバイル用レイアウトが見えないようにする。
  "@container (min-width: 64rem)": { display: "none" },
});

const chipTrack = css({
  alignItems: "center",
  display: "flex",
  flex: 1,
  flexWrap: "nowrap",
  gap: "xs",
  // プレースホルダーだけの状態でもチップのある行と高さを揃える。
  minH: "touchTarget",
  minWidth: 0,
  overflowX: "auto",
  overscrollBehaviorX: "contain",
});

const chipPlaceholder = css({
  color: "textTertiary",
  fontSize: "ui",
  whiteSpace: "nowrap",
});

const chipButton = css({
  alignItems: "center",
  bg: "transparent",
  border: "none",
  borderRadius: "pill",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  fontFamily: "inherit",
  minH: "touchTarget",
  p: 0,
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "-hair",
  },
});

const neutralChip = css({
  bg: "bgSunken",
  borderRadius: "pill",
  color: "textSecondary",
  fontSize: "meta",
  fontWeight: "bold",
  px: "md",
  py: "xs",
  whiteSpace: "nowrap",
});

const errorChip = css({
  color: "dangerText",
  "& > span": { color: "dangerText" },
});

const chipErrorIcon = css({
  color: "dangerText",
  flexShrink: 0,
});

const attrsToggleButton = css({ flexShrink: 0 });

const editorScrollArea = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflowY: "auto",
  scrollPaddingBottom: "xl",
  // oxlint-disable-next-line panda-web/prefer-token -- ADR-0009: 数値 spacing 段は使わず固有値で確保
  scrollPaddingTop: "64px",
});

const titleWrap = css({
  flexShrink: 0,
  px: "xl",
  pb: "md",
  pt: "xl",
});

const hairline = css({
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  flexShrink: 0,
});

const attrsPanel = css({
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
  gap: "xl",
  px: "xl",
  py: "xl",
});

const panelFooter = css({
  display: "flex",
  justifyContent: "flex-end",
});

const BODY_PLACEHOLDER = "レースの感想、馬の観察、買い方の反省など";

const mobileErrorSlot = css({
  bg: "bgSurface",
  px: "xl",
  py: "xs",
  _sidebar: { display: "none" },
});

const mobileFormatBarHost = css({
  bg: "bgSurface",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  boxShadow: "none",
  flexShrink: 0,
  py: "xs",
  _sidebar: { display: "none" },
});

const focusableSelector =
  "button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

const firstFocusableInside = (node: HTMLElement) =>
  node.matches(focusableSelector)
    ? node
    : node.querySelector<HTMLElement>(focusableSelector);

const isAttrFocusTarget = (
  target: FocusTarget
): target is Exclude<FocusTarget, "title" | "body"> =>
  target !== "title" && target !== "body";

const raceChipLabel = (date: string, venue: string, number: string) => {
  const parts: string[] = [];

  if (date !== "") {
    const [, month, day] = date.split("-");

    /* v8 ignore else -- @preserve 開催日は契約で YYYY-MM-DD に検証済みで、月日は必ず取れる */
    if (month !== undefined && day !== undefined) {
      parts.push(`${Number(month)}/${Number(day)}`);
    } else {
      parts.push(date);
    }
  }

  if (venue !== "") {
    parts.push(venue);
  }

  if (number !== "") {
    parts.push(`${number}R`);
  }

  return parts.join(" ");
};

const ChipStrip = ({
  attrsPanelId,
  attrsToggleRef,
  draft,
  errors,
  initialTags,
  addedTags,
  isAttrsOpen,
  onOpenAttrs,
  onToggleAttrs,
}: {
  attrsPanelId: string;
  attrsToggleRef: RefObject<HTMLButtonElement | null>;
  draft: MemoDraft;
  errors: MemoDraftErrors;
  initialTags: MemoTag[];
  addedTags: MemoTag[];
  isAttrsOpen: boolean;
  onOpenAttrs: (target: FocusTarget) => void;
  onToggleAttrs: () => void;
}) => {
  const raceText = raceChipLabel(draft.raceDate, draft.venue, draft.raceNumber);
  const hasRace = raceText !== "";
  const selectedSet = new Set(draft.tagIds);
  const knownTags = new Map<MemoTag["id"], MemoTag>();

  for (const tag of [...initialTags, ...addedTags]) {
    knownTags.set(tag.id, tag);
  }

  const selectedTags = [...knownTags.values()].filter((tag) =>
    selectedSet.has(tag.id)
  );

  const tagsError = errors.tags !== undefined;
  const linksError = errors.links !== undefined;

  const raceError =
    errors.race !== undefined ||
    errors.raceDate !== undefined ||
    errors.raceName !== undefined;

  const hasAny =
    hasRace ||
    selectedTags.length > 0 ||
    draft.pendingTags.length > 0 ||
    draft.links.length > 0;

  return (
    <div className={chipStripOuter}>
      <div className={chipTrack}>
        {raceError || tagsError || linksError ? (
          <CircleAlert aria-hidden="true" className={chipErrorIcon} size={14} />
        ) : null}
        {hasAny ? (
          <>
            {hasRace ? (
              <AriaButton
                aria-label={
                  draft.raceName === ""
                    ? raceText
                    : `${raceText} ${draft.raceName}`
                }
                className={attrChipClass(raceError, neutralChip)}
                onPress={() => {
                  onOpenAttrs("raceDate");
                }}
                type="button"
              >
                {raceText}
              </AriaButton>
            ) : null}
            {selectedTags.map((tag) => (
              <AriaButton
                className={attrChipClass(tagsError)}
                key={tag.id}
                onPress={() => {
                  onOpenAttrs("tagName");
                }}
                type="button"
              >
                <TagChip tag={tag} />
              </AriaButton>
            ))}
            {draft.pendingTags.map((tag) => (
              <AriaButton
                className={attrChipClass(tagsError)}
                key={`${tag.kind}:${tag.name}`}
                onPress={() => {
                  onOpenAttrs("tagName");
                }}
                type="button"
              >
                <TagChip tag={tag} />
              </AriaButton>
            ))}
            {draft.links.length > 0 ? (
              <AriaButton
                className={attrChipClass(linksError, neutralChip)}
                onPress={() => {
                  onOpenAttrs("refQuery");
                }}
                type="button"
              >
                {`参照 ${draft.links.length}`}
              </AriaButton>
            ) : null}
          </>
        ) : (
          <span className={chipPlaceholder}>レース・タグ・参照</span>
        )}
      </div>
      <Button
        ref={attrsToggleRef}
        aria-controls={attrsPanelId}
        aria-expanded={isAttrsOpen}
        className={attrsToggleButton}
        onPress={onToggleAttrs}
        variant="ghost"
      >
        属性
        {isAttrsOpen ? (
          <ChevronUp aria-hidden="true" size={14} />
        ) : (
          <ChevronDown aria-hidden="true" size={14} />
        )}
      </Button>
    </div>
  );
};

const attrChipClass = (hasError: boolean, extra?: string) =>
  cx(chipButton, extra, hasError ? errorChip : undefined);

/**
 * 本文の入力で右レールまで再描画しないよう、子へ渡す関数は参照を安定させる。
 * 最新の editor は ref 経由で呼ぶため、関数は初回だけ作られる。
 */
const useStableEditorCallbacks = (editor: ReturnType<typeof useMemoDraft>) => {
  // 本文の入力で右レールまで再描画しないよう、子へ渡す関数は参照を安定させる。
  const editorRef = useRef(editor);

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  const setTitle = useCallback(
    (value: Parameters<typeof editor.setTitle>[0]) => {
      editorRef.current.setTitle(value);
    },
    []
  );

  const setBody = useCallback((value: Parameters<typeof editor.setBody>[0]) => {
    editorRef.current.setBody(value);
  }, []);

  const setRaceDate = useCallback(
    (value: Parameters<typeof editor.setRaceDate>[0]) => {
      editorRef.current.setRaceDate(value);
    },
    []
  );

  const setRaceName = useCallback(
    (value: Parameters<typeof editor.setRaceName>[0]) => {
      editorRef.current.setRaceName(value);
    },
    []
  );

  const setRaceNumber = useCallback(
    (value: Parameters<typeof editor.setRaceNumber>[0]) => {
      editorRef.current.setRaceNumber(value);
    },
    []
  );

  const setVenue = useCallback(
    (value: Parameters<typeof editor.setVenue>[0]) => {
      editorRef.current.setVenue(value);
    },
    []
  );

  const applyTags = useCallback(
    (next: Parameters<typeof editor.applyTags>[0]) => {
      editorRef.current.applyTags(next);
    },
    []
  );

  const removeTag = useCallback(
    (id: Parameters<typeof editor.removeTag>[0]) => {
      editorRef.current.removeTag(id);
    },
    []
  );

  const removePendingTag = useCallback(
    (index: Parameters<typeof editor.removePendingTag>[0]) => {
      editorRef.current.removePendingTag(index);
    },
    []
  );

  const addLink = useCallback((link: Parameters<typeof editor.addLink>[0]) => {
    editorRef.current.addLink(link);
  }, []);

  const removeLink = useCallback(
    (id: Parameters<typeof editor.removeLink>[0]) => {
      editorRef.current.removeLink(id);
    },
    []
  );

  return {
    addLink,
    applyTags,
    removeLink,
    removePendingTag,
    removeTag,
    setBody,
    setRaceDate,
    setRaceName,
    setRaceNumber,
    setTitle,
    setVenue,
  };
};

const MemoStamps = ({ memo }: { memo: MemoDetail }) => {
  const updated = updatedStampLabel(memo.createdAt, memo.updatedAt);

  return (
    <div
      className={css({
        display: "flex",
        flexDirection: "column",
        gap: "lg",
        mt: "auto",
      })}
    >
      <div className={stampBlock}>
        <div className={cx(label, stampBlock)}>
          <Send aria-hidden="true" size={12} />
          投稿
        </div>
        <div className={cx(stampBlock, stampValue)}>
          {stampLabel(memo.createdAt)}
        </div>
      </div>
      {updated === null ? null : (
        <div className={stampBlock}>
          <div className={cx(label, stampBlock)}>
            <History aria-hidden="true" size={12} />
            更新
          </div>
          <div className={cx(stampBlock, stampValue)}>{updated}</div>
        </div>
      )}
    </div>
  );
};

interface PendingNavigationView {
  action: string;
  proceed: () => void;
  reset: () => void;
}

const DiscardPrompt = ({
  onContinue,
  onDiscard,
  pendingNavigation,
}: {
  onContinue: () => void;
  onDiscard: () => void;
  pendingNavigation: PendingNavigationView | null;
}) =>
  pendingNavigation === null ? null : (
    <ViewTransition default="none" enter="auto" exit="auto">
      <DiscardBar onContinue={onContinue} onDiscard={onDiscard} />
    </ViewTransition>
  );

const PcTopbar = ({
  isDirty,
  isSaving,
  onBack,
  onSave,
  saveErrorMessage,
  saveLabel,
}: {
  isDirty: boolean;
  isSaving: boolean;
  onBack: () => void;
  onSave: () => void;
  saveErrorMessage: string | null;
  saveLabel: string;
}) => (
  <div className={pcTopbar}>
    <Button onPress={onBack} variant="ghost">
      <ChevronLeft aria-hidden="true" size={14} />
      戻る
    </Button>
    {saveErrorMessage === null ? null : (
      <div className={topbarError}>
        <ErrorBanner>{saveErrorMessage}</ErrorBanner>
      </div>
    )}
    <div className={pcSaveCluster}>
      {isDirty ? <span className={dirtyIndicator}>未保存の変更</span> : null}
      <Button
        aria-label={saveLabel}
        isPending={isSaving}
        onPress={onSave}
        type="button"
      >
        <Save aria-hidden="true" size={14} />
        保存
      </Button>
    </div>
  </div>
);

const MobileHeaderBar = ({
  isDirty,
  isSaving,
  onBack,
  onSave,
  saveLabel,
}: {
  isDirty: boolean;
  isSaving: boolean;
  onBack: () => void;
  onSave: () => void;
  saveLabel: string;
}) => (
  <MobileHeader
    leading={<MobileBackButton onBack={onBack} />}
    trailing={
      <div className={mobileHeaderTrailingInner}>
        {isDirty ? (
          <span
            aria-label="未保存の変更があります"
            className={mobileDirtyLabel}
          >
            未保存
          </span>
        ) : null}
        <Button
          aria-label={saveLabel}
          isPending={isSaving}
          onPress={onSave}
          size="sm"
          type="button"
        >
          <Save aria-hidden="true" size={14} />
          保存
        </Button>
      </div>
    }
  />
);

const AttributeFields = ({
  editor,
  ids,
  initialTags,
  memo,
  onAddLink,
  onApplyTags,
  onDateChange,
  onKnownTagsChange,
  onNameChange,
  onNumberChange,
  onRemoveLink,
  onRemovePendingTag,
  onRemoveTag,
  onVenueChange,
  raceValue,
}: {
  editor: ReturnType<typeof useMemoDraft>;
  ids: Record<FocusTarget, string>;
  initialTags: MemoTag[];
  memo: MemoDetail | undefined;
  onAddLink: (link: Parameters<typeof editor.addLink>[0]) => void;
  onApplyTags: (next: Parameters<typeof editor.applyTags>[0]) => void;
  onDateChange: (value: string) => void;
  onKnownTagsChange: (tags: MemoTag[]) => void;
  onNameChange: (value: string) => void;
  onNumberChange: (value: string) => void;
  onRemoveLink: (id: Parameters<typeof editor.removeLink>[0]) => void;
  onRemovePendingTag: (index: number) => void;
  onRemoveTag: (id: Parameters<typeof editor.removeTag>[0]) => void;
  onVenueChange: (value: string) => void;
  raceValue: { date: string; name: string; number: string; venue: string };
}) => (
  <>
    <RaceFields
      errors={editor.errors}
      ids={{
        date: ids.raceDate,
        name: ids.raceName,
        number: ids.raceNumber,
        venue: ids.venue,
      }}
      onDateChange={onDateChange}
      onNameChange={onNameChange}
      onNumberChange={onNumberChange}
      onVenueChange={onVenueChange}
      value={raceValue}
    />
    <TagSection
      errors={editor.errors}
      initialTags={initialTags}
      onApplyTags={onApplyTags}
      onKnownTagsChange={onKnownTagsChange}
      onRemove={onRemoveTag}
      onRemovePending={onRemovePendingTag}
      pendingTags={editor.draft.pendingTags}
      renderPicker={renderTagPicker}
      selectedIds={editor.draft.tagIds}
      triggerId={ids.tagName}
    />
    <ReferenceSection
      errors={editor.errors}
      inputId={ids.refQuery}
      links={editor.draft.links}
      memoId={memo?.id}
      onAdd={onAddLink}
      onRemove={onRemoveLink}
    />
    {memo === undefined ? null : <MemoStamps memo={memo} />}
  </>
);

const EditorScroll = ({
  attributeFields,
  attrsPanelId,
  editor,
  ids,
  isAttrsOpen,
  isWide,
  mobileToolbarHost,
  onBodyChange,
  onCloseAttrs,
  onTitleChange,
}: {
  attributeFields: ReactNode;
  attrsPanelId: string;
  editor: ReturnType<typeof useMemoDraft>;
  ids: Record<FocusTarget, string>;
  isAttrsOpen: boolean;
  isWide: boolean | null;
  mobileToolbarHost: HTMLElement | null;
  onBodyChange: (value: string) => void;
  onCloseAttrs: () => void;
  onTitleChange: (value: string) => void;
}) => (
  <div className={editorScrollArea}>
    <div className={titleWrap}>
      <TitleField
        error={editor.errors.title}
        id={ids.title}
        onChange={onTitleChange}
        value={editor.draft.title}
      />
    </div>
    <div aria-hidden="true" className={hairline} />

    {isWide === false && isAttrsOpen ? (
      <section aria-label="メモの属性" className={attrsPanel} id={attrsPanelId}>
        {attributeFields}
        <div className={panelFooter}>
          <Button onPress={onCloseAttrs} variant="ghost">
            <ChevronUp aria-hidden="true" size={14} />
            閉じる
          </Button>
        </div>
      </section>
    ) : null}

    <Suspense
      fallback={
        <MarkdownEditorFallback
          mobileToolbarContainer={mobileToolbarHost}
          placeholder={BODY_PLACEHOLDER}
          value={editor.draft.body}
        />
      }
    >
      <BodyEditor
        aria-label="本文"
        error={editor.errors.body}
        id={ids.body}
        isDirty={editor.isDirty}
        mobileToolbarContainer={mobileToolbarHost}
        onChange={onBodyChange}
        placeholder={BODY_PLACEHOLDER}
        value={editor.draft.body}
      />
    </Suspense>
  </div>
);

const WIDE_MIN_WIDTH = 1024;

/* v8 ignore next -- @preserve サーバーでは幅が決まらないため null を返す（クライアントのブラウザテストでは呼ばれない） */
const serverIsWide = () => null;

const useIsWide = (rootRef: RefObject<HTMLElement | null>) => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const observer = new ResizeObserver(onStoreChange);
      const node = rootRef.current;

      /* v8 ignore if -- @preserve root 要素がまだ無い間は observe しない（型を満たすためだけの分岐） */
      if (node !== null) {
        observer.observe(node);
      }

      return () => {
        observer.disconnect();
      };
    },
    [rootRef]
  );

  const getSnapshot = useCallback(() => {
    const node = rootRef.current;

    return node === null ? null : node.clientWidth >= WIDE_MIN_WIDTH;
  }, [rootRef]);

  return useSyncExternalStore(subscribe, getSnapshot, serverIsWide);
};

const useAttrPanel = ({
  focusField,
  isWide,
}: {
  focusField: (target: FocusTarget) => void;
  isWide: boolean | null;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const attrsPanelId = useId();
  const attrsToggleRef = useRef<HTMLButtonElement>(null);
  const pendingFocusTargetRef = useRef<FocusTarget | null>(null);

  useEffect(() => {
    const target = pendingFocusTargetRef.current;

    if (target === null || !isOpen || isWide === true) {
      return;
    }

    pendingFocusTargetRef.current = null;
    focusField(target);
  }, [focusField, isOpen, isWide]);

  const openAndFocus = (target: FocusTarget) => {
    pendingFocusTargetRef.current = target;

    if (isOpen) {
      pendingFocusTargetRef.current = null;
      focusField(target);

      return;
    }

    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    attrsToggleRef.current?.focus();
  };

  const toggle = () => {
    setIsOpen((prev) => !prev);
  };

  const focusAfterValidation = useCallback(
    (target: FocusTarget | null) => {
      /* v8 ignore if -- @preserve 検証に失敗したときは必ずエラー欄のフォーカス先が決まる */
      if (target === null) {
        return;
      }

      if (isWide !== true && isAttrFocusTarget(target)) {
        if (isOpen) {
          focusField(target);
        } else {
          pendingFocusTargetRef.current = target;
          setIsOpen(true);
        }

        return;
      }

      focusField(target);
    },
    [focusField, isOpen, isWide]
  );

  return {
    attrsPanelId,
    attrsToggleRef,
    close,
    focusAfterValidation,
    isOpen,
    openAndFocus,
    toggle,
  };
};

const useDraftSubmission = ({
  editor,
  focusAfterValidation,
  save,
}: {
  editor: ReturnType<typeof useMemoDraft>;
  focusAfterValidation: (target: FocusTarget | null) => void;
  save: ReturnType<typeof useSaveMemo>;
}) => {
  const [isSubmitting, startSubmit] = useTransition();
  const submittingRef = useRef(false);
  const isSaving = isSubmitting || save.isPending;
  const saveLabel = isSaving ? "保存しています" : "保存";

  const submitDraft = () => {
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    const draft = editor.getDraft();
    const result = validateMemoDraft(draft);

    if (!result.ok) {
      submittingRef.current = false;
      editor.showErrors(result.errors);
      focusAfterValidation(resolveFocusTarget(result.errors, draft));

      return;
    }

    editor.showErrors({});
    const { payload } = result;

    startSubmit(async () => {
      try {
        await save.submitAction(payload);
      } catch {
        // submitAction は内部で失敗を処理する。ここへ来てもガードを戻す。
      }

      submittingRef.current = false;
    });
  };

  const submitDraftOnShortcut = useEffectEvent(() => {
    submitDraft();
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.key === "Process") {
        return;
      }

      if (event.key.toLowerCase() !== "s") {
        return;
      }

      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) {
        return;
      }

      event.preventDefault();

      if (event.repeat) {
        return;
      }

      submitDraftOnShortcut();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitDraft();
  };

  return { isSaving, onSubmit, saveLabel, submitDraft };
};

export const MemoEditor = ({ memo }: { memo?: MemoDetail }) => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const leavingRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const editor = useMemoDraft(memo);
  const isWide = useIsWide(rootRef);
  const [addedTags, setAddedTags] = useState<MemoTag[]>([]);

  const [mobileToolbarHost, setMobileToolbarHost] =
    useState<HTMLElement | null>(null);

  const formId = useId();

  const ids = useMemo(
    () =>
      ({
        body: `${formId}-body`,
        raceDate: `${formId}-race-date`,
        raceName: `${formId}-race-name`,
        raceNumber: `${formId}-race-number`,
        refQuery: `${formId}-ref-query`,
        tagName: `${formId}-tag-name`,
        title: `${formId}-title`,
        venue: `${formId}-venue`,
      }) satisfies Record<FocusTarget, string>,
    [formId]
  );

  const callbacks = useStableEditorCallbacks(editor);

  const {
    addLink: handleAddLink,
    applyTags: handleApplyTags,
    removeLink: handleRemoveLink,
    removePendingTag: handleRemovePendingTag,
    removeTag: handleRemoveTag,
    setBody: handleBodyChange,
    setRaceDate: handleRaceDateChange,
    setRaceName: handleRaceNameChange,
    setRaceNumber: handleRaceNumberChange,
    setTitle: handleTitleChange,
    setVenue: handleVenueChange,
  } = callbacks;

  const focusField = useCallback(
    (target: FocusTarget) => {
      const node = document.querySelector<HTMLElement>(`[id="${ids[target]}"]`);

      /* v8 ignore else -- @preserve 検証で指した欄の id は必ず文書内にある */
      if (node !== null) {
        const focusable = firstFocusableInside(node);

        /* v8 ignore else -- @preserve 検証で指す欄は必ずフォーカス可能な要素を含む */
        if (focusable !== null) {
          focusable.focus();
          focusable.scrollIntoView({ block: "nearest" });
        }
      }
    },
    [ids]
  );

  const attrPanel = useAttrPanel({ focusField, isWide });
  const handleOpenAttrs = attrPanel.openAndFocus;
  const handleToggleAttrs = attrPanel.toggle;
  const handleCloseAttrs = attrPanel.close;
  const { blocker } = editor;
  const pendingNavigation = blocker.status === "blocked" ? blocker : null;

  const save = useSaveMemo({
    memo,
    onSaved: editor.markSaved,
    pendingNavigation,
    pendingTags: editor.draft.pendingTags,
  });

  const submission = useDraftSubmission({
    editor,
    focusAfterValidation: attrPanel.focusAfterValidation,
    save,
  });

  const handleSubmitDraft = submission.submitDraft;
  const handleFormSubmit = submission.onSubmit;

  const raceValue = useMemo(
    () => ({
      date: editor.draft.raceDate,
      name: editor.draft.raceName,
      number: editor.draft.raceNumber,
      venue: editor.draft.venue,
    }),
    [
      editor.draft.raceDate,
      editor.draft.raceName,
      editor.draft.raceNumber,
      editor.draft.venue,
    ]
  );

  const initialTags = useMemo(() => memo?.tags ?? [], [memo]);

  const handleKnownTagsChange = useCallback((tags: MemoTag[]) => {
    setAddedTags(tags);
  }, []);

  const goBack = () => {
    if (leavingRef.current || pendingNavigation !== null) {
      return;
    }

    leavingRef.current = true;

    startTransition(() => {
      if (canGoBack) {
        router.history.back();

        return;
      }

      if (memo === undefined) {
        void navigate({ replace: true, to: "/" });

        return;
      }

      void navigate({
        params: { memoId: memo.id },
        replace: true,
        to: "/memos/$memoId",
      });
    });
  };

  const onContinue = () => {
    leavingRef.current = false;
    pendingNavigation?.reset();

    const el = editor.consumeLastFocusedBeforeBlock();

    if (el?.isConnected === true) {
      el.focus();
    } else {
      focusField("title");
    }
  };

  const attributeFields = (
    <AttributeFields
      editor={editor}
      ids={ids}
      initialTags={initialTags}
      memo={memo}
      onAddLink={handleAddLink}
      onApplyTags={handleApplyTags}
      onDateChange={handleRaceDateChange}
      onKnownTagsChange={handleKnownTagsChange}
      onNameChange={handleRaceNameChange}
      onNumberChange={handleRaceNumberChange}
      onRemoveLink={handleRemoveLink}
      onRemovePendingTag={handleRemovePendingTag}
      onRemoveTag={handleRemoveTag}
      onVenueChange={handleVenueChange}
      raceValue={raceValue}
    />
  );

  return (
    <div className={root} ref={rootRef}>
      <DiscardPrompt
        onContinue={onContinue}
        onDiscard={() => {
          pendingNavigation?.proceed();
        }}
        pendingNavigation={pendingNavigation}
      />
      <MobileHeaderBar
        isDirty={editor.isDirty}
        isSaving={submission.isSaving}
        onBack={goBack}
        onSave={handleSubmitDraft}
        saveLabel={submission.saveLabel}
      />
      <form
        aria-label={memo === undefined ? "新規メモ" : "メモを編集"}
        className={formLayout}
        noValidate
        onSubmit={handleFormSubmit}
        ref={formRef}
      >
        <h1 className={visuallyHidden()}>
          {memo === undefined ? "新規メモ" : "メモを編集"}
        </h1>
        <PcTopbar
          isDirty={editor.isDirty}
          isSaving={submission.isSaving}
          onBack={goBack}
          onSave={handleSubmitDraft}
          saveErrorMessage={save.saveErrorMessage}
          saveLabel={submission.saveLabel}
        />

        <div className={cx(bodyRow, isWide === true && bodyRowWide)}>
          <div className={editorPane}>
            {isWide === true ? null : (
              <ChipStrip
                addedTags={addedTags}
                attrsPanelId={attrPanel.attrsPanelId}
                attrsToggleRef={attrPanel.attrsToggleRef}
                draft={editor.draft}
                errors={editor.errors}
                initialTags={initialTags}
                isAttrsOpen={attrPanel.isOpen}
                onOpenAttrs={handleOpenAttrs}
                onToggleAttrs={handleToggleAttrs}
              />
            )}
            <EditorScroll
              attributeFields={attributeFields}
              attrsPanelId={attrPanel.attrsPanelId}
              editor={editor}
              ids={ids}
              isAttrsOpen={attrPanel.isOpen}
              isWide={isWide}
              mobileToolbarHost={mobileToolbarHost}
              onBodyChange={handleBodyChange}
              onCloseAttrs={handleCloseAttrs}
              onTitleChange={handleTitleChange}
            />
          </div>

          {isWide === false ? null : (
            <aside aria-label="メモの属性" className={rail}>
              {attributeFields}
            </aside>
          )}
        </div>
      </form>

      {save.saveErrorMessage === null ? null : (
        <div className={mobileErrorSlot}>
          <ErrorBanner>{save.saveErrorMessage}</ErrorBanner>
        </div>
      )}

      <div className={mobileFormatBarHost} ref={setMobileToolbarHost}>
        {mobileToolbarHost === null ? <MobileToolbarFallback /> : null}
      </div>
    </div>
  );
};
