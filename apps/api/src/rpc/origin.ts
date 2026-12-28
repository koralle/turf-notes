import { ORPCError } from "@orpc/server";

/**
 * リクエストが同一オリジンから来たことを確認する（NFR-7）。
 * 不合格なら ORPCError("FORBIDDEN") を投げる。
 *
 * Sec-Fetch-Site があれば same-origin だけを通す（same-site も拒否する）。
 * 無ければ Origin を Host と照合する。どちらも無い場合はサーバー間呼び出し・
 * CLI を塞がないため通す（将来の MCP 連携の前提）。
 */
export const assertSameOrigin = (headers: Headers): void => {
  const fetchSite = headers.get("sec-fetch-site");

  if (fetchSite !== null) {
    if (fetchSite !== "same-origin") {
      throw new ORPCError("FORBIDDEN");
    }

    return;
  }

  const origin = headers.get("origin");

  if (origin === null) {
    return;
  }

  let originUrl: URL;

  try {
    originUrl = new URL(origin);
  } catch {
    throw new ORPCError("FORBIDDEN");
  }

  if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") {
    throw new ORPCError("FORBIDDEN");
  }

  const host = headers.get("host");

  if (
    host === null ||
    originUrl.host.toLowerCase() !== host.trim().toLowerCase()
  ) {
    throw new ORPCError("FORBIDDEN");
  }
};
