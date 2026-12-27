import type { RaceKey, TagId } from "@turf-notes/domain";

import { orpc } from "./client";

/**
 * サーバーの読み取りの定義。route の loader が温め、画面は useSuspenseQuery /
 * useSuspenseInfiniteQuery で同じ定義を読む。鮮度はここでだけ決める（loader と画面が
 * 同じ staleTime を見るので、温めた直後に画面が取り直すことはない）。
 *
 * queryKey は oRPC が contract のパスから作る（`[['memos','detail'], { input }]`）。
 * 無効化は `orpc.memos.key()` のように親のパスで行う。
 */
export const FRESH_FOR = 30_000;

/** サインイン中のユーザー。セッションは画面を開いている間に変わらない。 */
export const meQuery = orpc.me.queryOptions({
  staleTime: Number.POSITIVE_INFINITY,
});

/** タグ一覧。サイドバーとタグページ、メモ編集画面が同じものを見る。 */
export const tagsQuery = orpc.tags.list.queryOptions({ staleTime: FRESH_FOR });

export const authMethodsQuery = orpc.auth.methods.queryOptions({
  staleTime: FRESH_FOR,
});

/** タイムライン。 */
export const memoListQuery = () =>
  orpc.memos.list.infiniteOptions({
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // SAFETY: 最初のページはカーソル無しから始まる。ここだけ `undefined` を
    // `string | undefined` として渡す（次のページからはサーバーの値が入る）。
    initialPageParam: undefined as string | undefined,
    input: (cursor: string | undefined) =>
      cursor === undefined ? {} : { cursor },
    staleTime: FRESH_FOR,
  });

/** タグページ。 */
export const tagMemosQuery = (tagId: TagId) =>
  orpc.memos.list.infiniteOptions({
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // SAFETY: 最初のページはカーソル無しから始まる（`memoListQuery` と同じ）。
    initialPageParam: undefined as string | undefined,
    input: (cursor: string | undefined) =>
      cursor === undefined ? { tagIds: [tagId] } : { cursor, tagIds: [tagId] },
    staleTime: FRESH_FOR,
  });

/** レースページ。 */
export const raceMemosQuery = (race: RaceKey) =>
  orpc.memos.forRace.queryOptions({
    input: race,
    staleTime: FRESH_FOR,
  });

/** メモ詳細。編集画面も同じものを読む（保存時に `orpc.memos.key()` で無効化する）。 */
export const memoQuery = (id: string) =>
  orpc.memos.detail.queryOptions({ input: { id }, staleTime: FRESH_FOR });

/** 検索。検索結果ページ・検索モーダルの候補・編集画面の参照候補で同じ定義を使う。 */
export const memoSearchListQuery = (q: string) =>
  orpc.memos.list.infiniteOptions({
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // SAFETY: 最初のページはカーソル無しから始まる（`memoListQuery` と同じ）。
    initialPageParam: undefined as string | undefined,
    input: (cursor: string | undefined) =>
      cursor === undefined ? { q } : { q, cursor },
    staleTime: FRESH_FOR,
  });
