import { useNavigate } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import {
  BodyField,
  Button,
  DiscardBar,
  ErrorBanner,
  MobileHeader,
  RaceFields,
  TagSection,
  TitleField,
  label,
  resolveFocusTarget,
  validateMemoDraft,
} from "@turf-notes/ui";
import type { FocusTarget, TagPickerProps } from "@turf-notes/ui";
import { ChevronLeft, Clock, Save } from "lucide-react";
import type { SyntheticEvent } from "react";
import {
  ViewTransition,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useTransition,
} from "react";
import { css } from "styled-system/css";

import { ReferenceSection } from "./components/reference-section";
import { TagPicker } from "./components/tag-picker";
import { useMemoDraft } from "./hooks/use-memo-draft";
import { useSaveMemo } from "./hooks/use-save-memo";

/** タグ追加の中身。一覧を取りに行く器はアプリ側に置く。 */
const renderTagPicker = (props: TagPickerProps) => <TagPicker {...props} />;

const root = css({
  // 2カラムにするかは画面の幅ではなく、このエディタに与えられた幅で決める
  // （サイドバーの有無・分割表示・拡大で main の幅は変わる）。
  container: "pane / inline-size",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

/** DiscardBar と MobileHeader は form の外に置く（送信に巻き込まない）。 */
const formLayout = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

const topbar = css({
  alignItems: "center",
  bg: "surface",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホではモバイル用の下部バーに切り替える（バーが二重にならないように）。
  _shortTouch: { "&&": { display: "none" } },
  gap: "lg",
  px: "4xl",
  py: "lg",
});

const scrollArea = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflow: { base: "auto", "@pane/split": "hidden" },
});

const body = css({
  display: "flex",
  flex: { base: "none", "@pane/split": 1 },
  flexDirection: { base: "column", "@pane/split": "row" },
  minHeight: 0,
});

const editorCol = css({
  flex: 1,
  // 行長の上限。広い画面では本文の左右に余白を足す（右レールは右端のまま）。
  maxW: "measure",
  minWidth: 0,
  // 右レールは右端に残し、本文は左のページ端から始める。
  mr: "auto",
  overflow: { base: "visible", "@pane/split": "auto" },
  p: { base: "2xl" },
  py: { "@pane/split": "4xl" },
  // 2カラムの左右 48px はこのシートだけの広い余白なので生値（rem 相対）。
  px: { "@pane/split": "3rem" },
});

const rail = css({
  bg: "surface",
  borderLeftColor: "border",
  borderLeftStyle: "solid",
  borderLeftWidth: { base: "0", "@pane/split": "1px" },
  borderTopColor: "border",
  borderTopStyle: "solid",
  borderTopWidth: { base: "1px", "@pane/split": "0" },
  display: "flex",
  flex: { base: "none", "@pane/split": "0 0 296px" },
  flexDirection: "column",
  gap: "xl",
  // 横向きスマホのように高さが足りないとき、右レールは自分の枠でスクロールする
  // （split の本文は overflow: hidden なので、ここが visible だと下が切れる）。
  minHeight: 0,
  overflowY: { base: "visible", "@pane/split": "auto" },
  p: "3xl",
  width: { base: "auto", "@pane/split": "296px" },
});

const saveErrorSpacing = css({ mb: "sm" });

// モバイルの保存エラー欄。常に高さを確保し、エラー表示で保存ボタンが押されないようにする。
const saveErrorSlot = css({
  mb: "sm",
  minHeight: "20px",
});

const topbarError = css({ flex: 1, minWidth: 0 });

const mobileBar = css({
  bg: "surface",
  borderTopColor: "border",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: { base: "block", md: "none" },
  _shortTouch: { "&&": { display: "block" } },
  flex: "0 0 auto",
  py: "lg",
  px: "xl",
});

const focusableSelector =
  "button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

const firstFocusableInside = (node: HTMLElement) =>
  node.matches(focusableSelector)
    ? node
    : (node.querySelector<HTMLElement>(focusableSelector) ??
      node.querySelector<HTMLElement>('[role="spinbutton"]'));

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

export const MemoEditor = ({ memo }: { memo?: MemoDetail }) => {
  const navigate = useNavigate();

  const editor = useMemoDraft(memo);

  const save = useSaveMemo({
    memo,
    onSaved: editor.markSaved,
    pendingTags: editor.draft.pendingTags,
  });

  const { blocker } = editor;
  const pendingNavigation = blocker.status === "blocked" ? blocker : null;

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

  return (
    <div className={root}>
      {pendingNavigation === null ? null : (
        <ViewTransition default="none" enter="auto" exit="auto">
          <DiscardBar
            onContinue={() => {
              pendingNavigation.reset();
            }}
            onDiscard={() => {
              pendingNavigation.proceed();
            }}
          />
        </ViewTransition>
      )}
      <MobileHeader
        onBack={() => {
          void navigate({ to: "/" });
        }}
        title={memo === undefined ? "新規メモ" : "メモを編集"}
      />
      <form
        aria-label={memo === undefined ? "新規メモ" : "メモを編集"}
        className={formLayout}
        noValidate
        onSubmit={onSubmit}
      >
        <h1 className="visually-hidden">
          {memo === undefined ? "新規メモ" : "メモを編集"}
        </h1>
        <div className={topbar}>
          <Button
            onPress={() => {
              void navigate({ to: "/" });
            }}
            variant="ghost"
          >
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

        <div className={scrollArea}>
          <div className={body}>
            <div className={editorCol}>
              <TitleField
                error={editor.errors.title}
                id={ids.title}
                onChange={setTitle}
                value={editor.draft.title}
              />

              <BodyField
                error={editor.errors.body}
                id={ids.body}
                onChange={setBody}
                value={editor.draft.body}
              />
            </div>

            <aside className={rail}>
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

              {memo === undefined ? null : (
                <div className={css({ mt: "auto" })}>
                  <div className={label}>
                    <Clock aria-hidden="true" size={12} />
                    投稿
                  </div>
                  <div className={css({ fontSize: "0.71875rem" })}>
                    {new Date(memo.createdAt).toLocaleString("ja-JP", {
                      timeZone: "Asia/Tokyo",
                    })}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>

        <div
          className={mobileBar}
          style={{
            paddingBottom:
              "calc(var(--spacing-lg) + env(safe-area-inset-bottom))",
          }}
        >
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
