import { createRouterClient } from "@orpc/server";
import {
  memos as memoTable,
  memoTags as memoTagTable,
} from "@turf-notes/db/schema";
import type { MemoId } from "@turf-notes/domain";
import { eq } from "drizzle-orm";
import { expect } from "vite-plus/test";

import { test } from "../../api.fixture";
import { testDb } from "../../test-db";
import type { RouterKit } from "../base";
import { createMemosRouter } from "../memos";
import { createTagsRouter } from "./index";

const memosOf = (kit: RouterKit, headers: Headers) =>
  createRouterClient(createMemosRouter(kit), { context: { headers } });

const tagsOf = (kit: RouterKit, headers: Headers) =>
  createRouterClient(createTagsRouter(kit), { context: { headers } });

test("メモを削除するとタグの件数が減る", async ({ kit, ownerHeaders }) => {
  const memos = memosOf(kit, ownerHeaders);
  const tags = tagsOf(kit, ownerHeaders);

  const tag = await tags.create({ kind: "theme", name: "展開" });

  const { id } = await memos.create({ body: "本文", tagIds: [tag.id] });

  const countOf = async () =>
    (await tags.list()).find((item) => item.id === tag.id)?.memoCount;

  await expect(countOf()).resolves.toBe(1);
  await memos.delete({ id });
  await expect(countOf()).resolves.toBe(0);
});

/** 付与日時を固定する。時刻の経過を待たずに「動かないこと」を確かめるため。 */
const pinAddedAt = async (id: MemoId, at: number): Promise<void> => {
  await testDb
    .update(memoTagTable)
    .set({ addedAt: new Date(at) })
    .where(eq(memoTagTable.memoId, id));
};

test("lastUsedAt はメモの作成日時ではなく、タグを付けた日時になる", async ({
  kit,
  ownerHeaders,
}) => {
  const memos = memosOf(kit, ownerHeaders);
  const tags = tagsOf(kit, ownerHeaders);

  const tag = await tags.create({ kind: "horse", name: "ソダシ" });

  const findTag = async () =>
    (await tags.list()).find((item) => item.id === tag.id);

  await expect(findTag()).resolves.toMatchObject({
    lastUsedAt: null,
    memoCount: 0,
  });

  const { id } = await memos.create({
    body: "昔に書いたメモ",
    tagIds: [tag.id],
  });

  // 昔に書いたメモに今タグを付けても、付与日時は「付けた時刻」になる。
  const memoCreatedAt = Date.now() - 600_000;
  await testDb
    .update(memoTable)
    .set({ createdAt: new Date(memoCreatedAt) })
    .where(eq(memoTable.id, id));

  expect((await findTag())?.lastUsedAt ?? 0).toBeGreaterThan(memoCreatedAt);

  // 保存し直しても、付いていたタグの付与日時は動かない。
  const pinnedAt = Date.parse("2026-03-01T12:00:00+09:00");
  await pinAddedAt(id, pinnedAt);

  const { version } = await memos.detail({ id });
  await memos.update({ body: "書き直しただけ", id, tagIds: [tag.id], version });

  await expect(findTag()).resolves.toMatchObject({
    lastUsedAt: pinnedAt,
    memoCount: 1,
  });
});

test("付け直すと付与日時が上がり、メモを消すと残った日時に戻る", async ({
  kit,
  ownerHeaders,
}) => {
  const memos = memosOf(kit, ownerHeaders);
  const tags = tagsOf(kit, ownerHeaders);

  const tag = await tags.create({ kind: "horse", name: "ソダシ" });

  const { id } = await memos.create({
    body: "昔に書いたメモ",
    tagIds: [tag.id],
  });

  const pinnedAt = Date.parse("2026-03-01T12:00:00+09:00");
  await pinAddedAt(id, pinnedAt);

  const findTag = async () =>
    (await tags.list()).find((item) => item.id === tag.id);

  const second = await memos.create({
    body: "今日書いたメモ",
    tagIds: [tag.id],
  });

  expect((await findTag())?.lastUsedAt ?? 0).toBeGreaterThan(pinnedAt);

  await memos.delete({ id: second.id });

  await expect(findTag()).resolves.toMatchObject({
    lastUsedAt: pinnedAt,
    memoCount: 1,
  });

  await memos.delete({ id });

  await expect(findTag()).resolves.toMatchObject({
    lastUsedAt: null,
    memoCount: 0,
  });
});

test("タグを編集すると名前と種類が変わり、メモのタグ付けは id のまま残る", async ({
  kit,
  ownerHeaders,
}) => {
  const memos = memosOf(kit, ownerHeaders);
  const tags = tagsOf(kit, ownerHeaders);

  const tag = await tags.create({ kind: "horse", name: "ソダシ" });
  const { id } = await memos.create({ body: "本文", tagIds: [tag.id] });

  const updated = await tags.update({
    id: tag.id,
    kind: "theme",
    name: "白毛のソダシ",
  });

  expect(updated).toStrictEqual({
    id: tag.id,
    kind: "theme",
    name: "白毛のソダシ",
  });
  await expect(memos.detail({ id })).resolves.toMatchObject({
    tags: [{ id: tag.id, kind: "theme", name: "白毛のソダシ" }],
  });
});

test("別のタグと重なる名前へ編集すると tag-name-conflict", async ({
  kit,
  ownerHeaders,
}) => {
  const tags = tagsOf(kit, ownerHeaders);

  await tags.create({ kind: "horse", name: "ソダシ" });
  const other = await tags.create({ kind: "theme", name: "展開" });

  await expect(
    tags.update({ id: other.id, kind: "theme", name: "ソダシ" })
  ).rejects.toMatchObject({ code: "tag-name-conflict", status: 409 });
});

test("他人のタグは編集も削除もできない（tag-not-found）", async ({
  kit,
  ownerHeaders,
  strangerHeaders,
}) => {
  const mine = tagsOf(kit, ownerHeaders);
  const theirs = tagsOf(kit, strangerHeaders);

  const foreign = await theirs.create({ kind: "horse", name: "他人の馬" });

  await expect(
    mine.update({ id: foreign.id, kind: "horse", name: "盗まれた名前" })
  ).rejects.toMatchObject({ code: "tag-not-found", status: 404 });
  await expect(mine.delete({ id: foreign.id })).rejects.toMatchObject({
    code: "tag-not-found",
    status: 404,
  });
  await expect(theirs.list()).resolves.toMatchObject([
    { id: foreign.id, name: "他人の馬" },
  ]);
});

test("タグを削除すると一覧から消え、メモはタグ付けだけ外れて残る", async ({
  kit,
  ownerHeaders,
}) => {
  const memos = memosOf(kit, ownerHeaders);
  const tags = tagsOf(kit, ownerHeaders);

  const tag = await tags.create({ kind: "horse", name: "ソダシ" });
  const { id } = await memos.create({ body: "本文", tagIds: [tag.id] });

  await expect(tags.delete({ id: tag.id })).resolves.toStrictEqual({
    ok: true,
  });
  await expect(tags.list()).resolves.toStrictEqual([]);
  await expect(memos.detail({ id })).resolves.toMatchObject({
    body: "本文",
    tags: [],
  });
});

test("他人のタグは付けられない（tag-not-found）", async ({
  kit,
  ownerHeaders,
  strangerHeaders,
}) => {
  const mine = memosOf(kit, ownerHeaders);
  const theirs = tagsOf(kit, strangerHeaders);

  const foreign = await theirs.create({ kind: "horse", name: "他人の馬" });

  await expect(
    mine.create({ body: "本文", tagIds: [foreign.id] })
  ).rejects.toMatchObject({
    code: "tag-not-found",
  });
});
