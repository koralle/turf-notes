import type { MemoId, TagId, TagKind, UserId } from "@turf-notes/domain";
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** 作成日時・更新日時の既定値。ミリ秒精度の Unix 時刻で持つ。 */
export const nowMs = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(nowMs),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(nowMs),
};

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  /** Better Auth の username プラグインが使うログイン名（正規化済み）。 */
  username: text("username").unique(),
  displayUsername: text("display_username"),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  /**
   * パスワードサインインを許可するか。パスキーを主にするためのユーザー設定。
   * 無効化はアプリ層で拒否する（ADR-0002）。
   */
  passwordSignInEnabled: integer("password_sign_in_enabled", {
    mode: "boolean",
  })
    .notNull()
    .default(true),
  ...timestamps,
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...timestamps,
});

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp_ms",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp_ms",
  }),
  scope: text("scope"),
  password: text("password"),
  ...timestamps,
});

export const verifications = sqliteTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  ...timestamps,
});

export const passkeys = sqliteTable(
  "passkeys",
  {
    id: text("id").primaryKey(),
    name: text("name"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    publicKey: text("public_key").notNull(),
    // フィールド名は Better Auth の passkey プラグインが要求する `credentialID` に合わせる
    credentialID: text("credential_id").notNull(),
    counter: integer("counter").notNull(),
    deviceType: text("device_type").notNull(),
    backedUp: integer("backed_up", { mode: "boolean" }).notNull(),
    transports: text("transports"),
    aaguid: text("aaguid"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [
    uniqueIndex("passkeys_credential_id").on(table.credentialID),
    index("passkeys_user_id").on(table.userId),
  ]
);

export const rateLimits = sqliteTable("rate_limits", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  // Better Auth はミリ秒の数値として読み書きする（timestamp_ms モードは Date を要求する）
  lastRequest: integer("last_request").notNull(),
});

export const authSchema = {
  user: users,
  session: sessions,
  account: accounts,
  passkey: passkeys,
  verification: verifications,
  rateLimit: rateLimits,
};

// id 列はドメインの値オブジェクトで型付けする。$type は型注釈だけで実行時検証はしない。
// 検証は書き込み時と oRPC の output 検証（既定で有効）で行う。
// users / accounts / sessions / passkeys は Better Auth が読み書きするので素の string のまま。
export const tags = sqliteTable(
  "tags",
  {
    id: integer("id").primaryKey({ autoIncrement: true }).$type<TagId>(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .$type<UserId>(),
    kind: text("kind").notNull().$type<TagKind>(),
    /** ユーザーが見て編集する書き形（名前の正本）。 */
    name: text("name").notNull(),
    /** `name` から常に導出される正規化形。一意性の判定に使う。 */
    normalizedName: text("normalized_name").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("tags_user_normalized").on(table.userId, table.normalizedName),
  ]
);

/**
 * Memo が指すレース。独立したテーブルを持たず、
 * 開催日・競馬場・レース番号の3つ組で同定する（ADR-0001）。
 */
export const memos = sqliteTable(
  "memos",
  {
    id: text("id").primaryKey().$type<MemoId>(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .$type<UserId>(),
    /** 任意の表題。未入力なら本文の1行目を見出しに使う。 */
    title: text("title"),
    body: text("body").notNull(),
    /** 開催日（YYYY-MM-DD）。レース情報は3項目そろって初めて意味を持つ。 */
    raceDate: text("race_date"),
    venue: text("venue"),
    raceNumber: integer("race_number"),
    /** 任意の表示名。平場では条件を書く。同定には使わない。 */
    raceName: text("race_name"),
    /**
     * 楽観ロック用の版番号。読み込んだ値と一致しない更新はアプリ層で拒否する。
     * 更新のたびに1増える。
     */
    version: integer("version").notNull().default(0),
    ...timestamps,
    deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
  },
  (table) => [
    // 一覧は「ユーザーの、削除されていないメモを新しい順」で引く。
    index("memos_user_deleted_created").on(
      table.userId,
      table.deletedAt,
      table.createdAt
    ),
  ]
);

export const memoTags = sqliteTable(
  "memo_tags",
  {
    memoId: text("memo_id")
      .notNull()
      .references(() => memos.id, { onDelete: "cascade" })
      .$type<MemoId>(),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" })
      .$type<TagId>(),
    /**
     * タグを付けた日時。メモの作成日時ではなく、付けた時刻を持つ（サイドバーの
     * 「最近のタグ」が、古いメモに今タグを付けたときに上がってくるように）。
     * メモを保存し直しただけでは動かさない。
     */
    addedAt: integer("added_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [uniqueIndex("memo_tags_memo_tag").on(table.memoId, table.tagId)]
);

/** メモからメモへの参照。保存は方向つき、表示は両方向。 */
export const memoLinks = sqliteTable(
  "memo_links",
  {
    fromMemoId: text("from_memo_id")
      .notNull()
      .references(() => memos.id, { onDelete: "cascade" })
      .$type<MemoId>(),
    toMemoId: text("to_memo_id")
      .notNull()
      .references(() => memos.id, { onDelete: "cascade" })
      .$type<MemoId>(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [
    uniqueIndex("memo_links_pair").on(table.fromMemoId, table.toMemoId),
  ]
);
