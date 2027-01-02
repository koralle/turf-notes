import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagDisplayName, tagKinds, tagNameLimit } from "@turf-notes/domain";
import type { TagKind } from "@turf-notes/domain";
import { CircleAlert, Pencil, X } from "lucide-react";
import type { SyntheticEvent } from "react";
import { useId, useState, useTransition } from "react";
import {
  Button as AriaButton,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { css } from "styled-system/css";

import { kindLabels } from "../../lib/tag-kind";
import { tagNameError } from "../../lib/validation";
import { Button } from "../button";
import { ErrorBanner } from "../error-banner";
import { SelectField } from "../select-field";
import { TextField } from "../text-field";

/** 背景。ConfirmDialog と同じ濃さと重ね順に揃える。 */
const overlay = css({
  alignItems: "center",
  bg: "bgOverlay",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  overscrollBehavior: "contain",
  // 横向きスマホのように高さが足りない画面でも、はんれつまで送れるようにする。
  overflowY: "auto",
  p: "xl",
  position: "fixed",
  zIndex: 30,
});

const panel = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "md",
  // overflow: auto の器の中で上下中央に置く（align-items: center だけだと上端が切れる）。
  my: "auto",
  maxW: "full",
  p: "2xl",
  w: "dialogWidth",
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

const form = css({
  display: "flex",
  flexDirection: "column",
  gap: "xl",
});

const header = css({
  alignItems: "center",
  display: "flex",
  gap: "lg",
});

const iconSlot = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "pill",
  color: "accentText",
  display: "flex",
  flexShrink: 0,
  h: "controlLg",
  justifyContent: "center",
  w: "controlLg",
});

const title = css({
  fontSize: "subhead",
  fontWeight: "bold",
  m: 0,
  textStyle: "heading",
});

/** タグ追加ダイアログ（tag-picker）の閉じるボタンと同じ大きさ・余白。 */
const closeButton = css({
  alignItems: "center",
  borderRadius: "sm",
  color: "textSecondary",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  h: { base: "touchTarget", md: "controlMd" },
  justifyContent: "center",
  ml: "auto",
  w: { base: "touchTarget", md: "controlMd" },
  _pointerCoarse: { h: "touchTarget", w: "touchTarget" },
  _focusVisible: { outline: "focusRing", outlineColor: "focusRing" },
  _hover: { bg: "accentSubtle" },
});

const kindField = css({ display: "block", w: "full" });

const kindLabel = css({
  display: "block",
  fontSize: "meta",
  mb: "sm",
});

/** 欄のエラーを警告印付きで欄の真下に出す（ログイン画面のエラー表記と同じ）。 */
const fieldErrorLine = css({
  alignItems: "flex-start",
  display: "inline-flex",
  gap: "xs",
});

const bannerIcon = css({
  alignItems: "center",
  display: "flex",
  flexShrink: 0,
  // oxlint-disable-next-line panda-ui/prefer-token -- 行高に追従する固有寸法
  h: "1lh",
});

const actions = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  justifyContent: "flex-end",
  mt: "xs",
});

const kindOptions = tagKinds.map((kind) => ({
  id: kind,
  label: kindLabels[kind],
}));

export interface TagEditValue {
  kind: TagKind;
  name: string;
}

/**
 * タグの名前と種類を編集するダイアログ。開閉は呼び出し側が持ち、
 * 値の初期化（開くたびに現在のタグへ戻す）・入力中の検証・変更の有無と、
 * 送信中の保留・閉じ防止だけをここで見る。
 * 送信に失敗したときは開いたまま理由を出せる（ConfirmDialog と同じ作り）。
 */
export const TagEditDialogBody = ({
  action,
  error,
  isOpen,
  nameError: serverNameErrorProp,
  onOpenChange,
  tag,
}: {
  /** 保存の操作。reject しても ErrorBoundary には届かない。 */
  action?: (value: TagEditValue) => void | Promise<void>;
  /** 送信そのものの失敗（通信など）の理由。名前欄ではなく箱で出す。 */
  error?: string | null;
  isOpen: boolean;
  /**
   * 保存時にサーバーが名前を弾いた理由（重複など）。名前欄のエラーとして出し、
   * 名前を変えたら消える。入力中の検証エラーとは別物。
   */
  nameError?: string | null;
  onOpenChange: (isOpen: boolean) => void;
  tag: Pick<TagSummary, "kind" | "name">;
}) => {
  const [isPending, startTransition] = useTransition();
  const serverNameError = serverNameErrorProp ?? null;

  // 開くたびに、現在のタグの形へ戻す。前回途中で閉じた入力を持ち越さない。
  // 開閉の変化に合わせて render 中に直す（effect での同期はしない）。
  // サーバー側の名前エラーも、届いた時点の名前と一緒に覚えておく。
  const [draft, setDraft] = useState<{
    fieldErrorFor: string | null;
    fieldErrorText: string | null;
    isOpen: boolean;
    kind: TagKind;
    name: string;
    prevServerNameError: string | null;
    touched: boolean;
  }>({
    fieldErrorFor: null,
    fieldErrorText: null,
    isOpen,
    kind: tag.kind,
    name: tag.name,
    prevServerNameError: null,
    touched: false,
  });

  if (draft.isOpen !== isOpen) {
    // 開いた時点で既にエラーが届いていたら、開いた名前に対してそのまま出す。
    setDraft({
      fieldErrorFor: serverNameError === null ? null : tag.name,
      fieldErrorText: serverNameError,
      isOpen,
      kind: tag.kind,
      name: tag.name,
      prevServerNameError: serverNameError,
      touched: false,
    });
  } else if (serverNameError !== draft.prevServerNameError) {
    setDraft({
      ...draft,
      fieldErrorFor:
        serverNameError === null ? draft.fieldErrorFor : draft.name,
      fieldErrorText: serverNameError ?? draft.fieldErrorText,
      prevServerNameError: serverNameError,
    });
  }

  const { kind, name, touched } = draft;
  const kindFieldId = useId();
  const nameFieldId = useId();

  const setName = (next: string) => {
    setDraft({ ...draft, name: next });
  };

  const setKind = (next: TagKind) => {
    setDraft({ ...draft, kind: next });
  };

  const markTouched = () => {
    if (!draft.touched) {
      setDraft({ ...draft, touched: true });
    }
  };

  const display = tagDisplayName(name);

  const clientNameError =
    display === "" ? "タグ名を入力してください" : tagNameError(name);

  // サーバーの名前エラーは、その名前でいる間だけ出す。入力中（全消し直後など）は叫ばない。
  const serverFieldError =
    serverNameError !== null &&
    draft.fieldErrorText === serverNameError &&
    draft.name === draft.fieldErrorFor
      ? serverNameError
      : null;

  const shownNameError = serverFieldError ?? (touched ? clientNameError : null);

  const unchanged = display === tag.name && kind === tag.kind;

  // 名前が不正でもボタンは押せるままにし、送信時に理由を出して欄へフォーカスを移す。
  // 不正で disabled にすると、blur するまで理由が出ないので行き止まりになる。
  const submitBlocked = unchanged || isPending;

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    markTouched();

    if (clientNameError !== null) {
      // useId の値は CSS の識別子に使えないので、属性セレクタで引く。
      document.querySelector<HTMLElement>(`[id="${nameFieldId}"]`)?.focus();

      return;
    }

    /* v8 ignore if -- @preserve 保存ボタンは未変更でも送信中でも disabled になり、Enter の暗黙送信も起きないため到達しない */
    if (submitBlocked) {
      return;
    }

    const value = { kind, name: display };

    startTransition(async () => {
      try {
        await action?.(value);
      } catch {
        // Transition 内の reject は ErrorBoundary に届くためここで止める（理由は error で出す）。
      }
    });
  };

  return (
    <ModalOverlay
      className={overlay}
      isDismissable
      isOpen={isOpen}
      onOpenChange={(open) => {
        // 送信中は閉じない（結果が確定する前に画面が戻ると失敗に気づけない）。
        if (open || !isPending) {
          onOpenChange(open);
        }
      }}
    >
      <Modal className={panel}>
        <Dialog>
          {({ close }) => (
            <form className={form} noValidate onSubmit={submit}>
              <div className={header}>
                <span aria-hidden="true" className={iconSlot}>
                  <Pencil aria-hidden="true" size={18} />
                </span>
                <Heading className={title} slot="title">
                  タグを編集
                </Heading>
                <AriaButton
                  aria-label="閉じる"
                  className={closeButton}
                  isDisabled={isPending}
                  onPress={close}
                >
                  <X aria-hidden="true" size={16} />
                </AriaButton>
              </div>
              <TextField
                autoFocus
                error={
                  shownNameError === null ? undefined : (
                    <span className={fieldErrorLine}>
                      <span aria-hidden="true" className={bannerIcon}>
                        <CircleAlert size={13} />
                      </span>
                      {shownNameError}
                    </span>
                  )
                }
                hint={`${tagNameLimit}文字まで。同じ名前のタグがあると保存できません。`}
                id={nameFieldId}
                isDisabled={isPending}
                label="名前"
                onBlur={() => {
                  markTouched();
                }}
                onChange={setName}
                value={name}
              />
              <div className={kindField}>
                {/* 読み上げ名は SelectField 内の Label が持つので、見た目だけの複製は隠す。 */}
                <span aria-hidden="true" className={kindLabel}>
                  種類
                </span>
                <SelectField
                  id={kindFieldId}
                  isDisabled={isPending}
                  label="種類"
                  onChange={(value) => {
                    const next = tagKinds.find(
                      (candidate) => candidate === value
                    );

                    /* v8 ignore else -- @preserve 選択肢は tagKinds から作るので、当たらない値は来ない */
                    if (next !== undefined) {
                      setKind(next);
                    }
                  }}
                  options={kindOptions}
                  placeholder={kindLabels[tag.kind]}
                  value={kind}
                />
              </div>
              {error === undefined || error === null ? null : (
                <ErrorBanner>{error}</ErrorBanner>
              )}
              <div className={actions}>
                <Button onPress={close} type="button" variant="outline">
                  <X aria-hidden="true" size={14} />
                  キャンセル
                </Button>
                <Button
                  isPending={isPending}
                  isDisabled={submitBlocked}
                  type="submit"
                >
                  保存
                </Button>
              </div>
            </form>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};

export type TagEditDialogProps = Parameters<typeof TagEditDialogBody>[0];
