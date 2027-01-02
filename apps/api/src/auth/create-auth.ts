import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { passkey } from "@better-auth/passkey";
import type { AppDb } from "@turf-notes/db";
import { authSchema } from "@turf-notes/db/schema";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import * as v from "valibot";

import { isPasswordSignInAllowed } from "../features/settings/queries";

/** Better Auth が parse した sign-in の body。JSON と form-urlencoded の両方がここへ来る。 */
const signInUsernameBody = v.object({ username: v.string() });

export interface CreateAuthOptions {
  db: AppDb;
  secret: string;
  baseURL: string;
}

/**
 * passkey の rpID / origin を `BETTER_AUTH_URL` から導く。
 * ブラウザは web の origin で WebAuthn を行い、web が Request をそのまま転送するので、
 * `BETTER_AUTH_URL` は web の公開 URL と一致させる（要件 NFR-1）。
 * 壊れた値は既定値でごまかさず、設定ミスとして落とす。
 */
const parseBaseUrl = (baseURL: string): URL => {
  try {
    return new URL(baseURL);
  } catch (error) {
    throw new Error(`BETTER_AUTH_URL is not a valid URL: ${baseURL}`, {
      cause: error,
    });
  }
};

const passkeyPluginOptions = (baseURL: string) => {
  const url = parseBaseUrl(baseURL);

  return { origin: url.origin, rpID: url.hostname, rpName: "Turf Notes" };
};

/**
 * パスワードサインインが無効なユーザーを止める（ADR-0002）。
 *
 * Better Auth は `/sign-in/username` で JSON と form-urlencoded の両方を受け付ける。
 * media type ごとに手前で body を読み分けると取りこぼすため、Better Auth が
 * parse した後の body を見る `hooks.before` で判定する。
 * 応答は未知ユーザーと同じにして、ユーザーの存在を漏らさない。
 */
const passwordSignInGate = (db: AppDb) =>
  createAuthMiddleware(async (ctx) => {
    if (ctx.path !== "/sign-in/username") {
      return;
    }

    const body = v.safeParse(signInUsernameBody, ctx.body);

    if (!body.success) {
      return;
    }

    if (await isPasswordSignInAllowed(db, body.output.username)) {
      return;
    }

    throw APIError.from("UNAUTHORIZED", {
      code: "INVALID_USERNAME_OR_PASSWORD",
      message: "Invalid username or password",
    });
  });

/**
 * Better Auth の正本構成。
 *
 * サインアップはここでは止めていない（CLI が内部 API でユーザーを作るため）。
 * HTTP 面では `app.ts` が `/api/auth/sign-up/*` を 404 で塞ぐ。
 */
export const createAuth = ({ db, secret, baseURL }: CreateAuthOptions) =>
  betterAuth({
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    baseURL,
    database: drizzleAdapter(db, { provider: "sqlite", schema: authSchema }),
    emailAndPassword: { enabled: true },
    hooks: { before: passwordSignInGate(db) },
    plugins: [username(), passkey(passkeyPluginOptions(baseURL))],
    rateLimit: {
      customRules: {
        "/sign-in/username": { max: 5, window: 60 },
      },
      enabled: true,
      storage: "database",
    },
    secret,
    session: { freshAge: 0 },
  });

export type Auth = ReturnType<typeof createAuth>;
