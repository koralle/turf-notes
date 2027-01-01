import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { memoIdOf } from "@turf-notes/domain";
import { Button, RaceBadge, TagChip } from "@turf-notes/ui";
import { CircleCheck, Plus } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { css } from "styled-system/css";

import {
  MissingMemo,
  ReadError,
} from "../../../../../components/query-fallbacks";
import { stampLabel } from "../../../../../features/memo/stamp";
import { MobileHeader } from "../../../../../features/mobile-nav/mobile-header";
import { isMissing } from "../../../../../rpc/client";
import { memoQuery } from "../../../../../rpc/queries";

const validateSavedSearch = (search: {
  created?: unknown;
}): { created?: true } =>
  search.created === true || search.created === "true" ? { created: true } : {};

export const Route = createFileRoute("/_authenticated/memos/$memoId/saved/")({
  validateSearch: validateSavedSearch,
  loader: async ({ context, params }) => {
    const id = memoIdOf(params.memoId);

    if (id === null) {
      return { missing: true };
    }

    try {
      await context.queryClient.query(memoQuery(id));
    } catch (error) {
      if (isMissing(error)) {
        return { missing: true };
      }

      throw error;
    }

    return { missing: false };
  },
  head: () => ({ meta: [{ title: "保存しました · Turf Notes" }] }),
  errorComponent: ReadError,
  component: SavedMemoPage,
});

function SavedMemoPage() {
  const { missing } = Route.useLoaderData();
  const { memoId } = Route.useParams();

  if (missing) {
    return <MissingMemo />;
  }

  return <SavedMemo memoId={memoId} />;
}

const wrap = css({
  maxWidth: { base: "measure", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pt: { base: "xl", md: "4xl" },
  pb: { base: "3xl", md: "4xl" },
  px: "page",
  w: "full",
});

const card = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "xs",
  display: "flex",
  flexDirection: "column",
  gap: "md",
  px: { base: "xl", md: "4xl" },
  py: { base: "2xl", md: "4xl" },
  textAlign: "center",
});

const iconWrap = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "pill",
  color: "accentText",
  display: "flex",
  h: "controlXl",
  justifyContent: "center",
  w: "controlXl",
});

const heading = css({
  fontSize: "display",
  m: 0,
  textStyle: "heading",
});

const stampLabelClass = css({
  color: "textSecondary",
  display: "block",
  fontSize: "meta",
  m: 0,
});

const stampValue = css({
  fontVariantNumeric: "tabular-nums",
  m: 0,
});

const memoHeading = css({
  fontSize: "subhead",
  fontWeight: "bold",
  m: 0,
  mt: "md",
});

const chipRow = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "sm",
  justifyContent: "center",
});

const actions = css({
  alignItems: "stretch",
  display: "flex",
  flexDirection: "column",
  gap: "sm",
  mt: "xl",
  w: "full",
});

const SavedMemo = ({ memoId }: { memoId: string }) => {
  const memo = useSuspenseQuery(memoQuery(memoId));
  const { created } = Route.useSearch();
  const navigate = useNavigate();
  const savedHeadingId = useId();
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const active = document.activeElement;

      if (active === document.body || active?.id === "main-content") {
        primaryButtonRef.current?.focus();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const item = memo.data;

  return (
    <>
      <MobileHeader />
      <div className={wrap}>
        <div className={card}>
          <div aria-hidden="true" className={iconWrap}>
            <CircleCheck size={32} />
          </div>
          <h1 className={heading} id={savedHeadingId}>
            保存しました
          </h1>
          <div>
            <span className={stampLabelClass}>保存した日時</span>
            <p className={stampValue}>{stampLabel(item.updatedAt)}</p>
          </div>
          <h2 className={memoHeading}>{item.heading}</h2>
          <div className={chipRow}>
            {item.race === null ? null : <RaceBadge race={item.race} />}
            {item.tags.map((tag) => (
              <TagChip key={tag.id} tag={tag} />
            ))}
          </div>
          <div className={actions}>
            <Button
              aria-describedby={savedHeadingId}
              onPress={() => {
                void navigate({
                  params: { memoId: item.id },
                  replace: true,
                  to: "/memos/$memoId",
                });
              }}
              ref={primaryButtonRef}
              size="md"
              type="button"
              variant="primary"
            >
              メモを見る
            </Button>
            <Button
              onPress={() => {
                void navigate({
                  params: { memoId: item.id },
                  replace: true,
                  to: "/memos/$memoId/edit",
                });
              }}
              size="md"
              type="button"
              variant="outline"
            >
              編集
            </Button>
            {created === true ? (
              <Button
                onPress={() => {
                  void navigate({ replace: true, to: "/memos/new" });
                }}
                size="md"
                type="button"
                variant="ghost"
              >
                <Plus aria-hidden="true" size={15} />
                新規メモ
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};
