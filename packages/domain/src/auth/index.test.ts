import * as v from "valibot";
import { describe, expect, expectTypeOf, test } from "vite-plus/test";

import {
  authMethodsSchema,
  canSetPasswordSignIn,
  isValidUsername,
  userId,
  userIdSchema,
  userSchema,
} from ".";
import type { UserId } from ".";

describe("userIdSchema / userId", () => {
  test("空でない文字列のみ UserId として受け付ける", () => {
    expect(v.safeParse(userIdSchema, "user-1").success).toBe(true);
    expect(v.safeParse(userIdSchema, "").success).toBe(false);
    expect(v.safeParse(userIdSchema, 1).success).toBe(false);
  });

  test("空文字からは UserId を作成できない", () => {
    expect(() => userId("")).toThrow();
    expect(userId("user-1")).toBe("user-1");
  });

  test("UserId は通常の string 型と区別される", () => {
    const raw = "user-1";
    const plain: string = raw;
    // @ts-expect-error brand されていない string は UserId として扱えない
    const branded: UserId = plain;
    expect(userId(branded)).toBe("user-1");
  });
});

describe("isValidUsername", () => {
  test("英数字と _ . の3〜30文字を受け付ける", () => {
    expect(isValidUsername("koralle")).toBe(true);
    expect(isValidUsername("me_user.1")).toBe(true);
    expect(isValidUsername("abc")).toBe(true);
    expect(isValidUsername("a".repeat(30))).toBe(true);
  });

  test("長さと文字種の境界を外れたら拒否する", () => {
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("a".repeat(31))).toBe(false);
    expect(isValidUsername("koralle-turf")).toBe(false);
    expect(isValidUsername("koralle turf")).toBe(false);
    expect(isValidUsername("")).toBe(false);
  });
});

describe("userSchema", () => {
  const user = {
    email: "me@example.com",
    id: userId("user-1"),
    name: "koralle",
  };

  test("id・名前・メールアドレスが揃っていればパースできる", () => {
    expect(v.parse(userSchema, user)).toStrictEqual(user);
  });

  test("id が有効な UserId でない場合はエラーになる", () => {
    expect(v.safeParse(userSchema, { ...user, id: "" }).success).toBe(false);
    expect(v.safeParse(userSchema, { ...user, id: undefined }).success).toBe(
      false
    );
  });

  test("名前が空、またはメールアドレスがメールの形でない場合はエラーになる", () => {
    expect(v.safeParse(userSchema, { ...user, name: "" }).success).toBe(false);
    expect(v.safeParse(userSchema, { ...user, email: "" }).success).toBe(false);
    expect(v.safeParse(userSchema, { ...user, email: "me" }).success).toBe(
      false
    );
  });

  test("パース結果のプロパティは型レベルで readonly になる", () => {
    const parsed = v.parse(userSchema, user);
    expectTypeOf(parsed.id).toEqualTypeOf<UserId>();
    // @ts-expect-error readonly なので書き換えられない
    parsed.email = "other@example.com";
  });
});

describe("authMethodsSchema", () => {
  test("パスキーの有無とパスワードサインインの有効状態を受け付け、不足時はエラーになる", () => {
    expect(
      v.parse(authMethodsSchema, {
        hasPasskey: true,
        passwordSignInEnabled: false,
      })
    ).toStrictEqual({ hasPasskey: true, passwordSignInEnabled: false });
    expect(v.safeParse(authMethodsSchema, { hasPasskey: true }).success).toBe(
      false
    );
  });
});

describe("canSetPasswordSignIn", () => {
  test("パスキーが1つも登録されていない場合は無効化できない（FR-A4）", () => {
    expect(
      canSetPasswordSignIn({ nextEnabled: false, hasPasskey: false })
    ).toBe(false);
  });

  test("パスキーが登録されていれば無効化できる", () => {
    expect(canSetPasswordSignIn({ nextEnabled: false, hasPasskey: true })).toBe(
      true
    );
  });

  test("有効化はパスキーの有無にかかわらずできる", () => {
    expect(canSetPasswordSignIn({ nextEnabled: true, hasPasskey: false })).toBe(
      true
    );
    expect(canSetPasswordSignIn({ nextEnabled: true, hasPasskey: true })).toBe(
      true
    );
  });
});
