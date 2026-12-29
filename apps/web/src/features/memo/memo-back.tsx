import {
  useCanGoBack,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import type { HistoryState } from "@tanstack/react-router";
import { Button } from "@turf-notes/ui";
import { ArrowLeft } from "lucide-react";
import { startTransition, useSyncExternalStore } from "react";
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
 * メモ詳細へ遷移する Link / navigate に渡す state。
 * 既定では直前の履歴が戻り先そのものなので、戻るときは履歴を 1 つ戻す。
 * 検索モーダルのように push として扱いたくない遷移では viaHistory を false にする。
 */
export const memoOriginState =
  (
    origin: MemoDetailOrigin | undefined,
    options: { viaHistory?: boolean } = {}
  ) =>
  (previous: HistoryState) => ({
    ...previous,
    memoBackViaHistory: options.viaHistory ?? true,
    memoOrigin: origin,
  });

/** メモ詳細から編集画面へ移るときに、戻り先が詳細であることを示す state。 */
export const memoEditState = (previous: HistoryState) => ({
  ...previous,
  memoFromDetail: true,
});

const noop = () => null;
const subscribeNoop = () => noop;

/* v8 ignore next -- @preserve サーバーでは state を持たず、ハイドレーション後に実値へ切り替える */
const getServerHydrated = () => false;
const getHydrated = () => true;

/** サーバー描画とハイドレーションの食い違いを避けるため、ハイドレーション後にだけ state を読む。 */
export const useMemoBackState = (): MemoBackState => {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    getHydrated,
    getServerHydrated
  );

  const state = useRouterState({
    select: (routerState) => routerState.location.state,
  });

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

  return { href: origin.href, to: "/" as const };
};

/** メモ詳細の戻り先。削除後など、履歴を戻らず同じ行き先へ移動したい場面で使う。 */
export const useMemoBackTarget = () => {
  const { origin } = useMemoBackState();

  return memoBackTarget(origin);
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

/** デスクトップの「戻る」ボタン。モバイルのヘッダーと同じ行き先へ戻る。 */
export const MemoBackLink = ({ className }: { className: string }) => {
  const goBack = useMemoDetailBack();

  return (
    <Button className={className} onPress={goBack} size="md" variant="outline">
      <ArrowLeft aria-hidden="true" size={14} />
      戻る
    </Button>
  );
};
