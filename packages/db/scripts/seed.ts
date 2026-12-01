import { createHash } from "node:crypto";

import type { MemoId, TagId, UserId } from "@turf-notes/domain";
import {
  memoId,
  normalizeTagName,
  raceOf,
  tagDisplayName,
  userId as toUserId,
} from "@turf-notes/domain";
import { eq, like } from "drizzle-orm";

import { isLocalDbUrl, openEnvDb } from "../src/dev";
import { memoLinks, memos, memoTags, tags, users } from "../src/schema";
import { memoSeeds, tagSeeds } from "./seed-data";
import type { MemoSeed } from "./seed-types";

const SEED_ID_PREFIX = "01930000-0000-7000-8000-";

const { db, url } = openEnvDb();

if (!isLocalDbUrl(url) && process.env["TURSO_SEED_ALLOW_REMOTE"] !== "1") {
  console.error(`開発用のサンプルデータはローカル DB にだけ流します: ${url}`);
  console.error("流すなら TURSO_SEED_ALLOW_REMOTE=1 を付けてください");
  process.exit(1);
}

const seedMemoId = (key: string): MemoId =>
  memoId(
    `${SEED_ID_PREFIX}${createHash("sha256").update(key).digest("hex").slice(0, 12)}`
  );

const memoIdsByKey = new Map(
  memoSeeds.map((seed) => [seed.key, seedMemoId(seed.key)] as const)
);

if (memoIdsByKey.size !== memoSeeds.length) {
  throw new Error("メモの key が重複しています");
}

const memoIdOfKey = (key: string): MemoId => {
  const id = memoIdsByKey.get(key);

  if (id === undefined) {
    throw new Error(`参照先のメモがありません: ${key}`);
  }

  return id;
};

const findOwnerId = async (email: string): Promise<UserId | undefined> => {
  const [owner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));

  return owner === undefined ? undefined : toUserId(owner.id);
};

const ensureTags = async (ownerId: UserId): Promise<Map<string, TagId>> => {
  await db
    .insert(tags)
    .values(
      tagSeeds.map((seed) => ({
        kind: seed.kind,
        name: tagDisplayName(seed.name),
        normalizedName: normalizeTagName(seed.name),
        userId: ownerId,
      }))
    )
    .onConflictDoNothing();

  const rows = await db
    .select({ id: tags.id, normalizedName: tags.normalizedName })
    .from(tags)
    .where(eq(tags.userId, ownerId));

  return new Map(rows.map((row) => [row.normalizedName, row.id] as const));
};

const tagIdOf = (tagIdsByName: Map<string, TagId>, name: string): TagId => {
  const id = tagIdsByName.get(normalizeTagName(name));

  if (id === undefined) {
    throw new Error(`タグを作れませんでした: ${name}`);
  }

  return id;
};

const toMemoRow = (seed: MemoSeed, ownerId: UserId) => {
  const race = seed.race === undefined ? null : raceOf(seed.race);

  return {
    body: seed.body,
    id: memoIdOfKey(seed.key),
    raceDate: race?.date ?? null,
    raceName: race?.name ?? null,
    raceNumber: race?.number ?? null,
    title: seed.title ?? null,
    userId: ownerId,
    venue: race?.venue ?? null,
  };
};

const toMemoTagRows = (tagIdsByName: Map<string, TagId>) =>
  memoSeeds.flatMap((seed) =>
    (seed.tagNames ?? []).map((name) => ({
      memoId: memoIdOfKey(seed.key),
      tagId: tagIdOf(tagIdsByName, name),
    }))
  );

const toMemoLinkRows = () =>
  memoSeeds.flatMap((seed) =>
    (seed.linkTo ?? []).map((key) => ({
      fromMemoId: memoIdOfKey(seed.key),
      toMemoId: memoIdOfKey(key),
    }))
  );

const clearSeedNamespace = async (): Promise<void> => {
  await db.delete(memoTags).where(like(memoTags.memoId, `${SEED_ID_PREFIX}%`));

  await db
    .delete(memoLinks)
    .where(like(memoLinks.fromMemoId, `${SEED_ID_PREFIX}%`));

  await db.delete(memos).where(like(memos.id, `${SEED_ID_PREFIX}%`));
};

const email = process.argv[2] ?? "me@example.com";
const ownerId = await findOwnerId(email);

if (ownerId === undefined) {
  console.error(`ユーザーが見つかりません: ${email}`);
  console.error(
    `先に作成してください: pnpm --filter @turf-notes/api create-user ${email}`
  );
  process.exit(1);
}

const tagIdsByName = await ensureTags(ownerId);

await clearSeedNamespace();

await db
  .insert(memos)
  .values(memoSeeds.map((seed) => toMemoRow(seed, ownerId)));

await db.insert(memoTags).values(toMemoTagRows(tagIdsByName));

const memoLinkRows = toMemoLinkRows();

await db.insert(memoLinks).values(memoLinkRows);

console.log(
  `seeded: ${memoSeeds.length} memos / ${tagSeeds.length} tags / ${memoLinkRows.length} links → ${email} (${url})`
);
