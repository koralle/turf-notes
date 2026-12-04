import { useNavigate } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { ChevronLeft, Clock, Save } from "lucide-react";
import type { SyntheticEvent } from "react";
import { useId } from "react";
import {
  Button,
  FieldError,
  Input,
  Label,
  Text,
  TextArea,
  TextField,
} from "react-aria-components";
import { css } from "styled-system/css";

import { InlineError } from "../../../components/inline-error";
import { MobileHeader } from "../../../components/mobile-header";
import { DiscardBar } from "./components/discard-bar";
import { RaceFields } from "./components/race-fields";
import { ReferenceSection } from "./components/reference-section";
import { TagSection } from "./components/tag-section";
import { useMemoDraft } from "./hooks/use-memo-draft";
import { useSaveMemo } from "./hooks/use-save-memo";
import { preventSubmitOnEnter } from "./lib/draft";
import type { FocusTarget } from "./lib/validation";
import { resolveFocusTarget, validateMemoDraft } from "./lib/validation";
import { errorSpacing, hiddenLabel, label } from "./styles";

const root = css({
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
  bg: "panel",
  borderBottomColor: "line",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: { base: "none", md: "flex" },
  gap: "12px",
  px: "32px",
  py: "11px",
});

const scrollArea = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflow: { base: "auto", lg: "hidden" },
});

const body = css({
  display: "flex",
  flex: { base: "none", lg: 1 },
  flexDirection: { base: "column", lg: "row" },
  minHeight: 0,
});

const editorCol = css({
  flex: 1,
  minWidth: 0,
  overflow: { base: "visible", lg: "auto" },
  p: { base: "20px", lg: "30px 48px" },
});

const rail = css({
  bg: "panel",
  borderLeftColor: "line",
  borderLeftStyle: "solid",
  borderLeftWidth: { base: "0", lg: "1px" },
  borderTopColor: "line",
  borderTopStyle: "solid",
  borderTopWidth: { base: "1px", lg: "0" },
  display: "flex",
  flex: { base: "none", lg: "0 0 296px" },
  flexDirection: "column",
  gap: "18px",
  p: "24px",
  width: { base: "auto", lg: "296px" },
});

const titleInput = css({
  bg: "bg",
  border: "none",
  color: "ink",
  fontSize: { base: "19px", md: "21px" },
  outline: "none",
  p: "0",
  textStyle: "heading",
  w: "100%",
  _placeholder: { color: "faint" },
});

const bodyArea = css({
  borderColor: "line",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "ink",
  fontSize: { base: "16px", md: "14px" },
  mt: "18px",
  minHeight: { base: "320px", md: "360px" },
  outline: "none",
  p: "14px",
  resize: { base: "none", md: "vertical" },
  textStyle: "body",
  w: "100%",
  _focus: { borderColor: "accent" },
});

const titleHint = css({
  color: "faint",
  display: "block",
  fontSize: "11.5px",
  mt: "6px",
});

const bodyErrorSpacing = css({ display: "block", mt: "12px" });

const primaryBtn = css({
  alignItems: "center",
  bg: "accent",
  border: "none",
  borderRadius: "9px",
  color: "#fff",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "12.5px",
  fontWeight: 600,
  gap: "3px",
  px: "14px",
  py: "8px",
});

const mobileBar = css({
  bg: "panel",
  borderTopColor: "line",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: { base: "block", md: "none" },
  flex: "0 0 auto",
  p: "10px 18px",
});

const primaryBtnFull = css({
  alignItems: "center",
  bg: "accent",
  border: "none",
  borderRadius: "10px",
  color: "#fff",
  cursor: "pointer",
  display: "flex",
  fontSize: "15px",
  fontWeight: "600",
  gap: "6px",
  h: "48px",
  justifyContent: "center",
  w: "100%",
});

const saveErrorSpacing = css({ mb: "6px", textAlign: "center" });

const block = css({ display: "block" });

const focusableSelector =
  "button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

const firstFocusableInside = (node: HTMLElement) =>
  node.matches(focusableSelector)
    ? node
    : (node.querySelector<HTMLElement>(focusableSelector) ??
      node.querySelector<HTMLElement>('[role="spinbutton"]'));

const backButton = css({
  color: "muted",
  cursor: "pointer",
  fontSize: "12.5px",
});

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

  const focusField = (target: FocusTarget) => {
    // useId の値は CSS の識別子に使えないので、属性セレクタで引く。
    const node = document.querySelector<HTMLElement>(`[id="${ids[target]}"]`);

    if (node !== null) {
      firstFocusableInside(node)?.focus();
    }
  };

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (save.isPending) {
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
    save.submit(result.payload);
  };

  const saveLabel = save.isPending ? "保存しています" : "保存";

  return (
    <div className={root}>
      {pendingNavigation === null ? null : (
        <DiscardBar
          onContinue={() => {
            pendingNavigation.reset();
          }}
          onDiscard={() => {
            pendingNavigation.proceed();
          }}
        />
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
        <div className={topbar}>
          <Button
            className={backButton}
            onPress={() => {
              void navigate({ to: "/" });
            }}
          >
            <ChevronLeft aria-hidden="true" size={14} />
            戻る
          </Button>
          {save.saveErrorMessage === null ? null : (
            <InlineError>{save.saveErrorMessage}</InlineError>
          )}
          <Button
            aria-label={saveLabel}
            className={primaryBtn}
            isPending={save.isPending}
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
              <TextField
                className={block}
                id={ids.title}
                isInvalid={editor.errors.title !== undefined}
                onChange={(value) => {
                  editor.setTitle(value);
                }}
                value={editor.draft.title}
              >
                <Label className={hiddenLabel}>タイトル</Label>
                <FieldError className={errorSpacing}>
                  {editor.errors.title}
                </FieldError>
                <Input
                  className={titleInput}
                  name="title"
                  onKeyDown={preventSubmitOnEnter}
                  placeholder="タイトル（任意）"
                />
                <Text className={titleHint} slot="description">
                  本文は Markdown。タイトルが空なら本文の1行目が見出しになる
                </Text>
              </TextField>

              <TextField
                className={block}
                id={ids.body}
                isInvalid={editor.errors.body !== undefined}
                onChange={(value) => {
                  editor.setBody(value);
                }}
                value={editor.draft.body}
              >
                <Label className={hiddenLabel}>本文</Label>
                <FieldError className={bodyErrorSpacing}>
                  {editor.errors.body}
                </FieldError>
                <TextArea
                  className={bodyArea}
                  name="body"
                  placeholder="レースの感想、馬の観察、買い方の反省など"
                />
              </TextField>
            </div>

            <aside className={rail}>
              <RaceFields
                errors={editor.errors}
                ids={{
                  date: ids.raceDate,
                  name: ids.raceName,
                  number: ids.raceNumber,
                  venue: ids.venue,
                }}
                onDateChange={(value) => {
                  editor.setRaceDate(value);
                }}
                onNameChange={(value) => {
                  editor.setRaceName(value);
                }}
                onNumberChange={(value) => {
                  editor.setRaceNumber(value);
                }}
                onVenueChange={(value) => {
                  editor.setVenue(value);
                }}
                value={{
                  date: editor.draft.raceDate,
                  name: editor.draft.raceName,
                  number: editor.draft.raceNumber,
                  venue: editor.draft.venue,
                }}
              />
              <TagSection
                errors={editor.errors}
                initialTags={memo?.tags ?? []}
                triggerId={ids.tagName}
                onAdd={(id) => {
                  editor.addTag(id);
                }}
                onCreatePending={(tag) => {
                  editor.addPendingTag(tag);
                }}
                onRemove={(id) => {
                  editor.removeTag(id);
                }}
                onRemovePending={(index) => {
                  editor.removePendingTag(index);
                }}
                pendingTags={editor.draft.pendingTags}
                selectedIds={editor.draft.tagIds}
              />
              <ReferenceSection
                errors={editor.errors}
                inputId={ids.refQuery}
                links={editor.draft.links}
                memoId={memo?.id}
                onAdd={(link) => {
                  editor.addLink(link);
                }}
                onRemove={(id) => {
                  editor.removeLink(id);
                }}
              />

              {memo === undefined ? null : (
                <div className={css({ mt: "auto" })}>
                  <div className={label}>
                    <Clock aria-hidden="true" size={12} />
                    投稿
                  </div>
                  <div className={css({ fontSize: "11.5px" })}>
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
            paddingBottom: "calc(10px + env(safe-area-inset-bottom))",
          }}
        >
          {save.saveErrorMessage === null ? null : (
            <InlineError className={saveErrorSpacing}>
              {save.saveErrorMessage}
            </InlineError>
          )}
          <Button
            aria-label={saveLabel}
            className={primaryBtnFull}
            isPending={save.isPending}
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
