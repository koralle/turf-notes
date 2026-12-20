import { passkeys, users } from "@turf-notes/db/schema";
import { userId } from "@turf-notes/domain";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vite-plus/test";

import { resetTestDb, testDb } from "../../test-db";
import {
  getAuthMethods,
  isPasswordSignInAllowed,
  setPasswordSignIn,
} from "./queries";

const id = userId("user-settings");

const enabledInDb = async (): Promise<boolean | undefined> => {
  const rows = await testDb
    .select({ enabled: users.passwordSignInEnabled })
    .from(users)
    .where(eq(users.id, id));

  return rows[0]?.enabled;
};

const addPasskey = async (passkeyId: string) => {
  await testDb.insert(passkeys).values({
    backedUp: false,
    counter: 0,
    credentialID: `credential-${passkeyId}`,
    deviceType: "singleDevice",
    id: passkeyId,
    publicKey: "public-key",
    userId: id,
  });
};

beforeEach(async () => {
  await resetTestDb();
  await testDb
    .insert(users)
    .values({ email: "settings@example.com", id, name: "Owner" });
});

describe("setPasswordSignIn", () => {
  test("パスキーが無ければ無効化できず、DB も変わらない（FR-A4）", async () => {
    await expect(setPasswordSignIn(testDb, id, false)).resolves.toStrictEqual({
      kind: "no-passkey",
    });
    await expect(enabledInDb()).resolves.toBe(true);
  });

  test("パスキーが無くても有効化はできる", async () => {
    await expect(setPasswordSignIn(testDb, id, true)).resolves.toStrictEqual({
      kind: "ok",
    });
    await expect(enabledInDb()).resolves.toBe(true);
  });

  test("パスキーがあれば無効化できる", async () => {
    await addPasskey("passkey-1");

    await expect(setPasswordSignIn(testDb, id, false)).resolves.toStrictEqual({
      kind: "ok",
    });
    await expect(enabledInDb()).resolves.toBe(false);
  });

  test("無効化したあと有効化できる", async () => {
    await addPasskey("passkey-1");
    await testDb
      .update(users)
      .set({ passwordSignInEnabled: false })
      .where(eq(users.id, id));

    await expect(setPasswordSignIn(testDb, id, true)).resolves.toStrictEqual({
      kind: "ok",
    });
    await expect(enabledInDb()).resolves.toBe(true);
  });
});

describe("getAuthMethods", () => {
  // 既定値が false に転ぶと、初回セットアップでパスワード欄もパスキーも無くなり、
  // 誰もサインインできない状態で固定される。
  test("ユーザーが居なければパスワードは有効・パスキーなし", async () => {
    await testDb.delete(users);

    await expect(getAuthMethods(testDb)).resolves.toStrictEqual({
      hasPasskey: false,
      passwordSignInEnabled: true,
    });
  });

  test("パスキーがあり、パスワードが無効ならそのまま返す", async () => {
    await addPasskey("passkey-1");
    await testDb
      .update(users)
      .set({ passwordSignInEnabled: false })
      .where(eq(users.id, id));

    await expect(getAuthMethods(testDb)).resolves.toStrictEqual({
      hasPasskey: true,
      passwordSignInEnabled: false,
    });
  });
});

describe("isPasswordSignInAllowed", () => {
  // 既定値が false に転ぶと、存在するユーザーのパスワードサインインが勝手に塞がる。
  test("ユーザーが居ないメールアドレスでも許可する", async () => {
    await expect(
      isPasswordSignInAllowed(testDb, "nobody@example.com")
    ).resolves.toBe(true);
  });

  test("ユーザーの設定を大文字小文字を無視したメールアドレスで引く", async () => {
    await testDb
      .update(users)
      .set({ passwordSignInEnabled: false })
      .where(eq(users.id, id));

    await expect(
      isPasswordSignInAllowed(testDb, "SETTINGS@example.com")
    ).resolves.toBe(false);
    await expect(
      isPasswordSignInAllowed(testDb, "settings@example.com")
    ).resolves.toBe(false);
  });
});
