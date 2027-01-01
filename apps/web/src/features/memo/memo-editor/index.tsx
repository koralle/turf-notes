import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import {
  Button,
  DiscardBar,
  ErrorBanner,
  RaceFields,
  TagSection,
  TitleField,
  label,
  resolveFocusTarget,
  validateMemoDraft,
} from "@turf-notes/ui";
import type { FocusTarget, TagPickerProps } from "@turf-notes/ui";
import { MarkdownEditor } from "@turf-notes/ui/markdown-editor";
import { ChevronLeft, History, Save, Send } from "lucide-react";
import type { SyntheticEvent } from "react";
import {
  ViewTransition,
  memo as reactMemo,
  startTransition,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useTransition,
} from "react";
import { css, cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { MobileBackButton } from "../../mobile-nav/back-button";
import { MobileHeader } from "../../mobile-nav/mobile-header";
import { MobileSearchButton } from "../../search";
import { stampLabel, updatedStampLabel } from "../stamp";
import { ReferenceSection } from "./components/reference-section";
import { TagPicker } from "./components/tag-picker";
import { useMemoDraft } from "./hooks/use-memo-draft";
import { useMobileDockOffset } from "./hooks/use-mobile-dock-offset";
import { useSaveMemo } from "./hooks/use-save-memo";

const stampBlock = css({
  color: "textTertiary",
  fontVariantNumeric: "tabular-nums",
});

const stampValue = css({ fontSize: "meta" });

/** タグ追加の中身。一覧を取りに行く器はアプリ側に置く。 */
const renderTagPicker = (props: TagPickerProps) => <TagPicker {...props} />;

/** 本文以外の項目を編集しても、本文エディタを再描画しない。 */
const BodyEditor = reactMemo(MarkdownEditor);

const root = css({
  display: "flex",
  // main の flex 子なので、内容が画面より高いときに縮まないようにする。
  flexShrink: 0,
  flexDirection: "column",
  minHeight: "100%",
});

const topbar = css({
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  boxShadow: "xs",
  display: "none",
  // 2カラムのときだけ。横向きスマホは下のモバイル用バーに切り替える（二重に出さない）。
  _sidebar: { display: "flex" },
  py: "lg",
  position: "sticky",
  top: 0,
  zIndex: 10,
});

// 本文（editorCol）の内側の余白と同じ `5xl` を広い画面で使う。紙には外側の余白
// （`mx: 4xl`）があるので、行頭とはその分だけ右にずれる（戻る・保存は紙の外に置く）。
const topbarInner = css({
  alignItems: "center",
  display: "flex",
  gap: "lg",
  px: "2xl",
  w: "100%",
  "@container (min-width: 56rem)": {
    px: "5xl",
  },
});

const formLayout = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
});

const scrollArea = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
});

// 2カラムは viewport ではなく main の幅で決める（rail 約18rem + 本文の最小幅 + 余白）。
const body = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  w: "100%",
  "@container (min-width: 56rem)": { flexDirection: "row" },
});

// 読む画面（memo-detail）と同じ紙の 1 枚。読む側と書く側で容器が変わらないようにする。
// 余白は詳細のカードと同型（外側は `page`、内側は `xl`〜`4xl`）にし、
// 広い画面では右のレールとの境界が地の面で見えるよう外側に余白を取る。
const editorCol = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "xs",
  flex: "none",
  m: "page",
  minWidth: 0,
  p: "xl",
  "@container (min-width: 56rem)": {
    flex: 1,
    my: "4xl",
    mx: "4xl",
    py: "4xl",
    px: "5xl",
  },
});

const rail = css({
  bg: "bgSurface",
  borderLeftColor: "borderSubtle",
  borderLeftStyle: "solid",
  borderLeftWidth: "0",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  flex: "none",
  flexDirection: "column",
  gap: "xl",
  minWidth: 0,
  p: "3xl",
  width: "auto",
  "@container (min-width: 56rem)": {
    borderLeftWidth: "1px",
    borderTopWidth: "0",
    flex: "0 0 clamp(17rem, 20cqi, 18.5rem)",
  },
});

const saveErrorSpacing = css({ mb: "sm" });

// モバイルの保存エラー欄。エラーが無いときは :empty で隠す。
const saveErrorSlot = css({
  mb: "sm",
  minHeight: "20px",
  // エラーが無いときは高さを空けない（短い画面で保存バーが嵩張るため）。
  "&:empty": { display: "none" },
});

const topbarError = css({ flex: 1, minWidth: 0 });

const mobileBar = css({
  bg: "bgSurface",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  bottom: 0,
  display: "block",
  _sidebar: { display: "none" },
  position: "sticky",
  py: "lg",
  px: "xl",
  zIndex: 10,
  "@media (max-height: 30rem)": { py: "md" },
});

const focusableSelector =
  "button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

const firstFocusableInside = (node: HTMLElement) =>
  node.matches(focusableSelector)
    ? node
    : node.querySelector<HTMLElement>(focusableSelector);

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

export const MemoEditor = ({ memo }: { memo?: MemoDetail }) => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  // 確認バー表示中の連打で history.back() が二重に走り、破棄先が飛ぶのを防ぐ。
  const leavingRef = useRef(false);

  const editor = useMemoDraft(memo);
  const editorColRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);

  useMobileDockOffset(editorColRef, mobileBarRef);

  const { blocker } = editor;
  const pendingNavigation = blocker.status === "blocked" ? blocker : null;

  const save = useSaveMemo({
    memo,
    onSaved: editor.markSaved,
    pendingNavigation,
    pendingTags: editor.draft.pendingTags,
  });

  const formId = useId();

  const ids = {
    body: `${formId}-body`,
    raceDate: `${formId}-race-date`,
    raceName: `${formId}-race-name`,
    raceNumber: `${formId}-race-number`,
    refQuery: `${formId}-ref-query`,
    tagName: `${formId}-tag-name`,
    title: `${formId}-title`,
    venue: `${formId}-venue`,
  } satisfies Record<FocusTarget, string>;

  const {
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
  } = useStableEditorCallbacks(editor);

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

  const raceIds = useMemo(
    () => ({
      date: ids.raceDate,
      name: ids.raceName,
      number: ids.raceNumber,
      venue: ids.venue,
    }),
    [ids.raceDate, ids.raceName, ids.raceNumber, ids.venue]
  );

  const initialTags = useMemo(() => memo?.tags ?? [], [memo]);

  const focusField = (target: FocusTarget) => {
    // useId の値は CSS の識別子に使えないので、属性セレクタで引く。
    const node = document.querySelector<HTMLElement>(`[id="${ids[target]}"]`);

    /* v8 ignore else -- @preserve 検証で指した欄の id は必ず文書内にある */
    if (node !== null) {
      firstFocusableInside(node)?.focus();
    }
  };

  // 送信の保留はフォーム単位で持つ。検証とフォーカス移動は緊急のまま先に済ませる。
  const [isSubmitting, startSubmit] = useTransition();
  const isSaving = isSubmitting || save.isPending;

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const result = validateMemoDraft(editor.draft);

    if (!result.ok) {
      editor.showErrors(result.errors);

      const target = resolveFocusTarget(result.errors, editor.draft);

      /* v8 ignore else -- @preserve 検証エラーは必ずどこかの欄に対応する（それ以外の理由では出ない） */
      if (target !== null) {
        focusField(target);
      }

      return;
    }

    editor.showErrors({});
    const { payload } = result;

    startSubmit(async () => {
      await save.submitAction(payload);
    });
  };

  const saveLabel = isSaving ? "保存しています" : "保存";

  // 既存のメモは詳細へ、新規なら履歴があれば前の画面、無ければホームへ戻る。
  const goBack = () => {
    if (leavingRef.current || pendingNavigation !== null) {
      return;
    }

    leavingRef.current = true;

    // 遷移の完了を待つと、ブロックした遷移の promise が保留のまま React の
    // transition を塞ぐため、navigate は await しない（画面の遷移は router が transition で行う）。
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

  return (
    <div className={root}>
      {pendingNavigation === null ? null : (
        <ViewTransition default="none" enter="auto" exit="auto">
          <DiscardBar
            onContinue={() => {
              leavingRef.current = false;
              pendingNavigation.reset();
              // バーが消えるとフォーカスが body に落ち、次の Tab が文書の先頭からになる。
              // 編集の先頭（タイトル欄）に戻す。
              document
                .querySelector<HTMLElement>(`[id="${ids.title}"]`)
                ?.focus();
            }}
            onDiscard={() => {
              pendingNavigation.proceed();
            }}
          />
        </ViewTransition>
      )}
      <MobileHeader
        leading={<MobileBackButton onBack={goBack} />}
        trailing={<MobileSearchButton />}
      />
      {/* DiscardBar と MobileHeader は form の外に置く（送信に巻き込まない）。 */}
      <form
        aria-label={memo === undefined ? "新規メモ" : "メモを編集"}
        className={formLayout}
        noValidate
        onSubmit={onSubmit}
      >
        <h1 className={visuallyHidden()}>
          {memo === undefined ? "新規メモ" : "メモを編集"}
        </h1>
        <div className={topbar}>
          <div className={topbarInner}>
            <Button onPress={goBack} variant="ghost">
              <ChevronLeft aria-hidden="true" size={14} />
              戻る
            </Button>
            {save.saveErrorMessage === null ? null : (
              <div className={topbarError}>
                <ErrorBanner>{save.saveErrorMessage}</ErrorBanner>
              </div>
            )}
            <Button
              aria-label={saveLabel}
              isPending={isSaving}
              style={{ marginLeft: "auto" }}
              type="submit"
            >
              <Save aria-hidden="true" size={14} />
              保存
            </Button>
          </div>
        </div>

        <div className={scrollArea}>
          <div className={body}>
            <div className={editorCol} ref={editorColRef}>
              <TitleField
                error={editor.errors.title}
                id={ids.title}
                onChange={setTitle}
                value={editor.draft.title}
              />

              <BodyEditor
                aria-label="本文"
                error={editor.errors.body}
                id={ids.body}
                isDirty={editor.isDirty}
                onChange={setBody}
                placeholder="レースの感想、馬の観察、買い方の反省など"
                value={editor.draft.body}
              />
            </div>

            <aside aria-label="メモの属性" className={rail}>
              <RaceFields
                errors={editor.errors}
                ids={raceIds}
                onDateChange={setRaceDate}
                onNameChange={setRaceName}
                onNumberChange={setRaceNumber}
                onVenueChange={setVenue}
                value={raceValue}
              />
              <TagSection
                errors={editor.errors}
                initialTags={initialTags}
                triggerId={ids.tagName}
                onApplyTags={applyTags}
                onRemove={removeTag}
                onRemovePending={removePendingTag}
                pendingTags={editor.draft.pendingTags}
                renderPicker={renderTagPicker}
                selectedIds={editor.draft.tagIds}
              />
              <ReferenceSection
                errors={editor.errors}
                inputId={ids.refQuery}
                links={editor.draft.links}
                memoId={memo?.id}
                onAdd={addLink}
                onRemove={removeLink}
              />

              {memo === undefined ? null : <MemoStamps memo={memo} />}
            </aside>
          </div>
        </div>

        <div className={mobileBar} ref={mobileBarRef}>
          <div className={saveErrorSlot}>
            {save.saveErrorMessage === null ? null : (
              <ErrorBanner className={saveErrorSpacing}>
                {save.saveErrorMessage}
              </ErrorBanner>
            )}
          </div>
          <Button
            aria-label={saveLabel}
            className={css({ w: "100%" })}
            isPending={isSaving}
            size="lg"
            type="submit"
          >
            <Save aria-hidden="true" size={14} />
            保存
          </Button>
        </div>
      </form>
    </div>
  );
};
