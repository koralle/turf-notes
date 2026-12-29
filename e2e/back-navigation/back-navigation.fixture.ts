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

/** ブラウザのセッションで RPC を呼び、作成されたメモの id を返す。 */
const createMemo = async (
  browser: Browser,
  input: CreateMemoInput
): Promise<string> => {
  const result = await browser.evaluate<{
    id: string;
    ok: boolean;
    status: number;
  }>(
    `(async () => {
      const response = await fetch("/rpc/memos/create", {
        body: JSON.stringify({ json: ${JSON.stringify(input)} }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body = await response.json();
      return { id: body.json.id, ok: response.ok, status: response.status };
    })()`
  );

  if (!result.ok) {
    throw new Error(`memos.create failed: ${result.status}`);
  }

  return result.id;
};

/** ブラウザのセッションで RPC を呼び、作成されたタグを返す。 */
const createTag = async (
  browser: Browser,
  input: CreateTagInput
): Promise<{ id: number; name: string }> => {
  const result = await browser.evaluate<{
    id: number;
    name: string;
    ok: boolean;
    status: number;
  }>(
    `(async () => {
      const response = await fetch("/rpc/tags/create", {
        body: JSON.stringify({ json: ${JSON.stringify(input)} }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body = await response.json();
      return {
        id: body.json.id,
        name: body.json.name,
        ok: response.ok,
        status: response.status,
      };
    })()`
  );

  if (!result.ok) {
    throw new Error(`tags.create failed: ${result.status}`);
  }

  return { id: result.id, name: result.name };
};

/** テストで作ったメモ・タグをブラウザのセッションで削除する。 */
const deleteRpc = async (
  browser: Browser,
  path: "/rpc/memos/delete" | "/rpc/tags/delete",
  id: string | number
): Promise<void> => {
  const result = await browser.evaluate<{
    ok: boolean;
    status: number;
  }>(
    `(async () => {
      const response = await fetch(${JSON.stringify(path)}, {
        body: JSON.stringify({ json: { id: ${JSON.stringify(id)} } }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      return { ok: response.ok, status: response.status };
    })()`
  );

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
      await Promise.all(
        createdMemoIds.toReversed().map(async (id) => {
          await deleteRpc(browser, "/rpc/memos/delete", id);
        })
      );
      await deleteRpc(browser, "/rpc/tags/delete", tag.id);
    }
  },
});
