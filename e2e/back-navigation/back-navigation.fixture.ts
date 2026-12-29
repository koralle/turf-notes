import type { Screen } from "@e2e-dev/core";
import type { Browser, WebApp } from "@e2e-dev/web";
import { test } from "@e2e-dev/web";
import { expect } from "e2e";

interface SeededMemo {
  body: string;
  memoA: { id: string; title: string };
  memoB: { id: string; title: string };
  tag: { id: number; name: string };
}

interface CreateMemoInput {
  body: string;
  linkIds?: string[];
  race?: {
    date: string;
    name: string;
    number: number;
    venue: string;
  };
  tagIds?: number[];
  title: string;
}

interface CreateTagInput {
  kind: "theme";
  name: string;
}

interface RpcResult {
  id: string;
  name: string;
  ok: boolean;
  status: number;
}

/** ブラウザのセッションで RPC を呼び、結果の id/name を文字列で返す。 */
const rpcCall = async (
  browser: Browser,
  path: string,
  payload: string
): Promise<RpcResult> =>
  await browser.evaluate<{
    id: string;
    name: string;
    ok: boolean;
    status: number;
  }>(
    `(async () => {
      const response = await fetch(${JSON.stringify(path)}, {
        body: ${JSON.stringify(payload)},
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body = await response.json().catch(() => null);
      const id = body?.json?.id;
      const name = body?.json?.name;
      return {
        id: typeof id === "string" || typeof id === "number" ? String(id) : "",
        name: typeof name === "string" ? name : "",
        ok: response.ok,
        status: response.status,
      };
    })()`
  );

const createMemo = async (
  browser: Browser,
  input: CreateMemoInput
): Promise<string> => {
  const result = await rpcCall(
    browser,
    "/rpc/memos/create",
    JSON.stringify({ json: input })
  );

  if (!result.ok || result.id === "") {
    throw new Error(`memos.create failed: ${result.status}`);
  }

  return result.id;
};

const createTag = async (
  browser: Browser,
  input: CreateTagInput
): Promise<{ id: number; name: string }> => {
  const result = await rpcCall(
    browser,
    "/rpc/tags/create",
    JSON.stringify({ json: input })
  );

  const id = Number(result.id);

  if (!result.ok || !Number.isInteger(id) || id <= 0 || result.name === "") {
    throw new Error(`tags.create failed: ${result.status}`);
  }

  return { id, name: result.name };
};

const deleteRpc = async (
  browser: Browser,
  path: "/rpc/memos/delete" | "/rpc/tags/delete",
  id: string | number
): Promise<void> => {
  const result = await rpcCall(browser, path, JSON.stringify({ json: { id } }));

  if (!result.ok && result.status !== 404) {
    throw new Error(`${path} failed: ${result.status}`);
  }
};

/** Link の state はハイドレーション後にしか効かないので、操作前に待つ。 */
export const waitForHydrated = async (browser: Browser) => {
  await expect
    .poll(
      async () =>
        await browser.evaluate<boolean>(
          `(() => {
          const element = document.querySelector("main");
          return element !== null && Object.keys(element).some((key) => key.startsWith("__reactFiber$"));
        })()`
        )
    )
    .toBe(true);
};

export const openMobile = async (
  app: WebApp,
  browser: Browser,
  path: string
) => {
  await browser.setViewport({ height: 844, width: 390 });
  await app.open(path);
  await waitForHydrated(browser);
};

/** 戻るボタンはモバイルヘッダーの icon button。 */
export const tapBack = async (screen: Screen) => {
  await screen.getByRole("button", "戻る", { visible: true }).tap();
};

export const backTest = test.extend<{ seeded: SeededMemo }>({
  seeded: async ({ app, browser }, use) => {
    await app.open("/");

    const suffix = crypto.randomUUID();
    const body = `戻る検証本文-${suffix}`;
    const tagName = `戻る検証-${suffix.slice(0, 8)}`;
    const titleB = `参照先メモ-${suffix}`;
    const titleA = `参照元メモ-${suffix}`;

    const tag = await createTag(browser, { kind: "theme", name: tagName });
    const createdMemoIds: string[] = [];

    try {
      const memoB = await createMemo(browser, {
        body: `${body}（参照先）`,
        title: titleB,
      });

      createdMemoIds.push(memoB);

      const memoA = await createMemo(browser, {
        body: `${body}（参照元）`,
        linkIds: [memoB],
        race: {
          date: "2026-11-02",
          name: "戻る検証レース",
          number: 11,
          venue: "東京",
        },
        tagIds: [tag.id],
        title: titleA,
      });

      createdMemoIds.push(memoA);

      await use({
        body,
        memoA: { id: memoA, title: titleA },
        memoB: { id: memoB, title: titleB },
        tag,
      });
    } finally {
      const memoDeletions: Promise<void>[] = [];

      for (const id of createdMemoIds) {
        memoDeletions.push(deleteRpc(browser, "/rpc/memos/delete", id));
      }

      await Promise.all(memoDeletions);
      await deleteRpc(browser, "/rpc/tags/delete", tag.id);
    }
  },
});
