import {
  Link,
  useCanGoBack,
  useHydrated,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import type { HistoryState } from "@tanstack/react-router";
import { buttonClass } from "@turf-notes/ui";
import { ArrowLeft } from "lucide-react";
import { startTransition, useId, useMemo } from "react";
import { cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";
import * as v from "valibot";

/**
 * メモ詳細を開いた一覧の種類。メモが持つタグではなく、遷移元の履歴 state で決める。
 * 一覧以外（直接 URL など）から開いたときは state が無く、戻り先はホームになる。
 */
const originSchema = v.variant("kind", [
  v.object({
    date: v.string(),
    kind: v.literal("race"),
    raceNumber: v.string(),
    venue: v.string(),
  }),
  v.object({ kind: v.literal("search"), q: v.string() }),
  v.object({ kind: v.literal("tag"), tagId: v.string() }),
  v.object({ kind: v.literal("memo"), memoId: v.string() }),
  v.object({ href: v.string(), kind: v.literal("path") }),
]);

export type MemoDetailOrigin = v.InferOutput<typeof originSchema>;

const stateSchema = v.object({
  memoBackViaHistory: v.optional(v.boolean()),
  memoFromDetail: v.optional(v.boolean()),
  memoOrigin: v.optional(originSchema),
});

interface MemoBackState {
  fromDetail: boolean;
  origin: MemoDetailOrigin | undefined;
  viaHistory: boolean;
}

/**
 * メモ詳細・新規メモへ遷移する Link / navigate に渡す state。
 * 直前の履歴が戻り先そのものなので、戻るときは履歴を 1 つ戻す。
 */
export const memoOriginState =
  (origin: MemoDetailOrigin | undefined) => (previous: HistoryState) => ({
    ...previous,
    memoBackViaHistory: true,
    memoOrigin: origin,
  });

/** 現在の画面を戻り先として、新規メモなどへ遷移する state。 */
export const useMemoPathOriginState = () => {
  const href = useRouterState({
    select: (routerState) => routerState.location.href,
  });

  const pathname = useRouterState({
    select: (routerState) => routerState.location.pathname,
  });

  const searchStr = useRouterState({
    select: (routerState) => routerState.location.searchStr,
  });

  return useMemo(() => {
    if (pathname === "/") {
      return memoOriginState(undefined);
    }

    const tagMatch = /^\/tags\/(?<tagId>[^/]+)\/?$/u.exec(pathname);

    if (tagMatch?.groups?.["tagId"] !== undefined) {
      return memoOriginState({ kind: "tag", tagId: tagMatch.groups["tagId"] });
    }

    const raceMatch =
      /^\/races\/(?<date>[^/]+)\/(?<venue>[^/]+)\/(?<raceNumber>[^/]+)\/?$/u.exec(
        pathname
      );

    if (
      raceMatch?.groups?.["date"] !== undefined &&
      raceMatch.groups["venue"] !== undefined &&
      raceMatch.groups["raceNumber"] !== undefined
    ) {
      return memoOriginState({
        date: raceMatch.groups["date"],
        kind: "race",
        raceNumber: raceMatch.groups["raceNumber"],
        venue: raceMatch.groups["venue"],
      });
    }

    if (pathname === "/search") {
      const q = new URLSearchParams(searchStr).get("q");

      if (q !== null) {
        return memoOriginState({ kind: "search", q });
      }
    }

    const memoMatch = /^\/memos\/(?<memoId>[^/]+)\/?$/u.exec(pathname);

    if (
      memoMatch?.groups?.["memoId"] !== undefined &&
      memoMatch.groups["memoId"] !== "new"
    ) {
      return memoOriginState({
        kind: "memo",
        memoId: memoMatch.groups["memoId"],
      });
    }

    return memoOriginState({ href, kind: "path" });
  }, [href, pathname, searchStr]);
};

/** メモ詳細から編集画面へ移るときに、戻り先が詳細であることを示す state。 */
export const memoEditState = (previous: HistoryState) => ({
  ...previous,
  memoFromDetail: true,
});

/** サーバー描画とハイドレーションの食い違いを避けるため、ハイドレーション後にだけ state を読む。 */
export const useMemoBackState = (): MemoBackState => {
  const hydrated = useHydrated();

  const state = useRouterState({
    select: (routerState) => routerState.location.state,
  });

  return useMemo(() => {
    if (!hydrated) {
      return { fromDetail: false, origin: undefined, viaHistory: false };
    }

    const parsed = v.safeParse(stateSchema, state);

    if (!parsed.success) {
      return { fromDetail: false, origin: undefined, viaHistory: false };
    }

    return {
      fromDetail: parsed.output.memoFromDetail ?? false,
      origin: parsed.output.memoOrigin,
      viaHistory: parsed.output.memoBackViaHistory ?? false,
    };
  }, [hydrated, state]);
};

const memoBackTarget = (origin: MemoDetailOrigin | undefined) => {
  if (origin === undefined) {
    return { to: "/" as const };
  }

  if (origin.kind === "tag") {
    return { params: { tagId: origin.tagId }, to: "/tags/$tagId" as const };
  }

  if (origin.kind === "race") {
    return {
      params: {
        date: origin.date,
        raceNumber: origin.raceNumber,
        venue: origin.venue,
      },
      to: "/races/$date/$venue/$raceNumber" as const,
    };
  }

  if (origin.kind === "search") {
    return { search: { q: origin.q }, to: "/search" as const };
  }

  if (origin.kind === "memo") {
    return {
      params: { memoId: origin.memoId },
      to: "/memos/$memoId" as const,
    };
  }

  // TanStack Router の型は to を要求するが、href があれば buildLocation が
  // href を優先して pathname / search を解釈する。
  return { href: origin.href, to: "/" as const };
};

const memoBackLabel = (origin: MemoDetailOrigin | undefined) => {
  if (origin === undefined) {
    return "メモ一覧に戻る";
  }

  if (origin.kind === "tag") {
    return "タグに戻る";
  }

  if (origin.kind === "race") {
    return "レースに戻る";
  }

  if (origin.kind === "search") {
    return "検索結果に戻る";
  }

  if (origin.kind === "memo") {
    return "前のメモに戻る";
  }

  return "前の画面に戻る";
};

/** メモ詳細の戻り先。削除後など、履歴を戻らず同じ行き先へ移動したい場面で使う。 */
export const useMemoBackTarget = () => {
  const { origin } = useMemoBackState();

  return useMemo(() => memoBackTarget(origin), [origin]);
};

/** メモ詳細の戻る。開いた一覧へ、一覧以外から開いたらホームへ戻る。 */
export const useMemoDetailBack = () => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const { origin, viaHistory } = useMemoBackState();
  const target = memoBackTarget(origin);

  return () => {
    startTransition(async () => {
      if (viaHistory && canGoBack) {
        router.history.back();

        return;
      }

      await navigate({ ...target, replace: true });
    });
  };
};

/** デスクトップの「戻る」リンク。モバイルのヘッダーと同じ行き先へ戻る。 */
export const MemoBackLink = ({ className }: { className: string }) => {
  const hydrated = useHydrated();
  const descriptionId = useId();
  const goBack = useMemoDetailBack();
  const { origin } = useMemoBackState();
  const target = memoBackTarget(origin);
  const destination = memoBackLabel(origin);

  const linkClass = cx(
    buttonClass({ size: "md", variant: "outline" }),
    className
  );

  // ハイドレーション前は行き先が確定しないので、操作できないプレースホルダを出す。
  if (!hydrated) {
    return (
      <span aria-hidden="true" className={linkClass}>
        <ArrowLeft aria-hidden="true" size={14} />
        戻る
      </span>
    );
  }

  return (
    <>
      <Link
        {...target}
        aria-describedby={descriptionId}
        className={linkClass}
        onClick={(event) => {
          // 修飾キー付きクリックは新しいタブで開けるよう、ブラウザの既定に任せる。
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }

          event.preventDefault();
          goBack();
        }}
        title={destination}
      >
        <ArrowLeft aria-hidden="true" size={14} />
        戻る
      </Link>
      <span className={visuallyHidden()} id={descriptionId}>
        {destination}
      </span>
    </>
  );
};
