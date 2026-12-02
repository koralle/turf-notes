import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import { normalizeTagName } from "@turf-notes/domain";
import type { TagId } from "@turf-notes/domain";
import { useEffect, useRef, useState } from "react";
import { Button as RacButton } from "react-aria-components";
import { css } from "styled-system/css";

import { client, errorCode, orpc } from "../../rpc/client";
import { InlineError } from "../inline-error";
import { MobileHeader } from "../mobile-header";
import { RaceFields } from "./race-fields";
import { ReferenceSection } from "./reference-section";
import type { PendingTag } from "./save";
import { createPendingTags, raceOfInput, saveErrorMessages } from "./save";
import { label } from "./styles";
import { TagSection } from "./tag-section";

const root = css({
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
  px: "14px",
  py: "8px",
});

const discardBar = css({
  alignItems: "center",
  bg: "panel",
  borderBottomColor: "line",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  p: "10px 16px",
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
  fontWeight: 600,
  h: "48px",
  justifyContent: "center",
  w: "100%",
});

const saveErrorSpacing = css({
  mb: "6px",
  textAlign: "center",
});

export const MemoEditor = ({ memo }: { memo?: MemoDetail }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(memo?.title ?? "");
  const [text, setText] = useState(memo?.body ?? "");
  const [raceDate, setRaceDate] = useState(memo?.race?.date ?? "");
  const [venue, setVenue] = useState(memo?.race?.venue ?? "");

  const [raceNumber, setRaceNumber] = useState(
    () => memo?.race?.number.toString() ?? ""
  );

  const [raceName, setRaceName] = useState(memo?.race?.name ?? "");

  const [tagIds, setTagIds] = useState<TagId[]>(
    () => memo?.tags.map((tag) => tag.id) ?? []
  );

  const [pendingTags, setPendingTags] = useState<PendingTag[]>([]);

  const [links, setLinks] = useState<MemoRef[]>(memo?.links ?? []);

  // 入力が最初の状態から変わったか。保存せずに離れるときの確認に使う（FR-M3）。
  const currentState = JSON.stringify({
    links,
    pendingTags,
    raceDate,
    raceName,
    raceNumber,
    tagIds,
    text,
    title,
    venue,
  });

  const [initialState] = useState(currentState);
  const isDirty = currentState !== initialState;

  const dirty = useRef(false);
  useEffect(() => {
    dirty.current = isDirty;
  }, [isDirty]);

  // 保存に成功したあとの遷移は確認しない。
  const saved = useRef(false);

  const blocker = useBlocker({
    enableBeforeUnload: () => dirty.current && !saved.current,
    shouldBlockFn: () => dirty.current && !saved.current,
    withResolver: true,
  });

  const save = useMutation({
    mutationFn: async () => {
      // 値の検証は契約（サーバー）に任せる。ここでは3つ組がそろっているかだけを見る。
      const race = raceOfInput({
        date: raceDate,
        name: raceName,
        number: raceNumber,
        venue,
      });

      const createdTagIds = await createPendingTags(pendingTags);

      const payload = {
        body: text,
        linkIds: links.map((link) => link.id),
        race,
        tagIds: [...tagIds, ...createdTagIds],
        title: title.trim() === "" ? null : title.trim(),
      };

      return memo === undefined
        ? await client.memos.create(payload)
        : await client.memos.update({
            id: memo.id,
            version: memo.version,
            ...payload,
          });
    },
    onSuccess: async (result) => {
      saved.current = true;
      await queryClient.invalidateQueries({ queryKey: orpc.memos.key() });
      await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
      await navigate({ params: { memoId: result.id }, to: "/memos/$memoId" });
    },
  });

  const addTag = (id: TagId) => {
    setTagIds((prev) => [...new Set([...prev, id])]);
  };

  const removeTag = (id: TagId) => {
    setTagIds((prev) => prev.filter((item) => item !== id));
  };

  const addPendingTag = (tag: PendingTag) => {
    setPendingTags((prev) =>
      prev.some(
        (item) => normalizeTagName(item.name) === normalizeTagName(tag.name)
      )
        ? prev
        : [...prev, tag]
    );
  };

  const removePendingTag = (index: number) => {
    setPendingTags((prev) =>
      prev.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const addLink = (link: MemoRef) => {
    setLinks((prev) => [...prev, link]);
  };

  const removeLink = (id: MemoRef["id"]) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
  };

  // 他の画面で先に保存されていたら、こちらの内容は上書きせずに知らせる。
  const saveErrorMessage =
    saveErrorMessages.get(errorCode(save.error)) ?? "保存に失敗しました";

  return (
    <div className={root}>
      {blocker.status === "blocked" ? (
        <div className={discardBar}>
          <span className={css({ flex: 1, fontSize: "12.5px" })}>
            保存していない変更があります。
          </span>
          <RacButton
            className={primaryBtn}
            onPress={() => {
              blocker.proceed();
            }}
          >
            破棄して移動
          </RacButton>
          <button
            // 何も起きていないように見えないよう、安全側の選択肢にフォーカスを移す。
            autoFocus
            className={css({
              color: "muted",
              cursor: "pointer",
              fontSize: "12.5px",
              p: "8px",
            })}
            onClick={() => {
              blocker.reset();
            }}
            type="button"
          >
            編集を続ける
          </button>
        </div>
      ) : null}
      <MobileHeader
        onBack={() => {
          void navigate({ to: "/" });
        }}
        title={memo === undefined ? "新規メモ" : "メモを編集"}
      />
      <div className={topbar}>
        <button
          className={css({
            color: "muted",
            cursor: "pointer",
            fontSize: "12.5px",
          })}
          onClick={() => {
            void navigate({ to: "/" });
          }}
          type="button"
        >
          ← 戻る
        </button>
        {save.isError ? <InlineError>{saveErrorMessage}</InlineError> : null}
        <RacButton
          className={primaryBtn}
          isDisabled={save.isPending || text.trim().length === 0}
          onPress={() => {
            save.mutate();
          }}
          style={{ marginLeft: "auto" }}
        >
          保存
        </RacButton>
      </div>

      <div className={scrollArea}>
        <div className={body}>
          <div className={editorCol}>
            <input
              aria-label="タイトル"
              name="title"
              className={titleInput}
              onChange={(event) => {
                setTitle(event.target.value);
              }}
              placeholder="タイトル（任意）"
              value={title}
            />
            <div
              className={css({ color: "faint", fontSize: "11.5px", mt: "6px" })}
            >
              本文は Markdown。タイトルが空なら本文の1行目が見出しになる
            </div>
            <textarea
              aria-label="本文"
              name="body"
              className={bodyArea}
              onChange={(event) => {
                setText(event.target.value);
              }}
              placeholder="レースの感想、馬の観察、買い方の反省など"
              value={text}
            />
          </div>

          <aside className={rail}>
            <RaceFields
              date={raceDate}
              name={raceName}
              number={raceNumber}
              onDateChange={setRaceDate}
              onNameChange={setRaceName}
              onNumberChange={setRaceNumber}
              onVenueChange={setVenue}
              venue={venue}
            />
            <TagSection
              onCreatePending={addPendingTag}
              onAdd={addTag}
              onRemove={removeTag}
              onRemovePending={removePendingTag}
              pendingTags={pendingTags}
              selectedIds={tagIds}
            />
            <ReferenceSection
              links={links}
              memoId={memo?.id}
              onAdd={addLink}
              onRemove={removeLink}
            />

            {memo === undefined ? null : (
              <div className={css({ mt: "auto" })}>
                <div className={label}>投稿</div>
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
        style={{ paddingBottom: "calc(10px + env(safe-area-inset-bottom))" }}
      >
        {save.isError ? (
          <InlineError className={saveErrorSpacing}>
            {saveErrorMessage}
          </InlineError>
        ) : null}
        <RacButton
          className={primaryBtnFull}
          isDisabled={save.isPending || text.trim().length === 0}
          onPress={() => {
            save.mutate();
          }}
        >
          保存
        </RacButton>
      </div>
    </div>
  );
};
