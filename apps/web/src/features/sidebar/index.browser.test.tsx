import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind, User } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { css } from "styled-system/css";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { Sidebar } from ".";
import { createTestRouter } from "../../mocks/router";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import type { RpcMockOverrides } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { SearchProvider } from "../search";

const makeTag = (
  id: number,
  name: string,
  kind: TagKind,
  memoCount: number,
  lastUsedAt: number | null
): TagWithCount => ({
  id: tagId(id),
  kind,
  lastUsedAt,
  memoCount,
  name,
});

const user: User = {
  email: "koralle@example.com",
  id: userId("user-1"),
  name: "koralle",
};

const longUser: User = {
  email: "koralle.turf-notes.workbench@example.com",
  id: userId("user-2"),
  name: "競馬メモ収集担当（koralle）",
};

/** よくある一覧。最近のタグは使用順に10件までで、11件目以降は出ない。 */
const tagsFixture: TagWithCount[] = [
  makeTag(1, "キタサンブラック", "horse", 4, 16_000),
  makeTag(2, "川田将雅", "person", 3, 15_000),
  makeTag(3, "東京芝2000", "theme", 5, 14_000),
  makeTag(4, "ダノンダックス", "horse", 1, 13_000),
  makeTag(5, "菅原明良", "person", 2, 12_000),
  makeTag(6, "ニジンスキー（Nijinsky）長距離血統検証メモ", "horse", 1, 11_000),
  makeTag(7, "道悪巧者・パワー型血統", "theme", 2, 10_000),
  makeTag(8, "戸崎圭太", "person", 1, 9000),
  makeTag(9, "シルバーステート", "horse", 1, 8000),
  makeTag(10, "ダービー", "theme", 1, 7000),
  makeTag(11, "フレンチデピュティ", "horse", 1, 6000),
  makeTag(12, "松山弘平", "person", 1, 5000),
  makeTag(13, "トニービン", "horse", 1, 4000),
  makeTag(14, "田辺裕信", "person", 1, 3000),
  makeTag(15, "エリザベス女王杯", "theme", 0, null),
  makeTag(16, "短期免許外国人", "horse", 0, null),
];

/** タグはあるが、まだどのメモにも付けていない。 */
const unusedTags: TagWithCount[] = [
  makeTag(1, "キタサンブラック", "horse", 0, null),
  makeTag(2, "川田将雅", "person", 0, null),
  makeTag(3, "東京芝2000", "theme", 0, null),
  makeTag(4, "ダノンダックス", "horse", 0, null),
  makeTag(5, "エリザベス女王杯", "theme", 0, null),
];

/** 省略記号に潰れる名前。 */
const longTags: TagWithCount[] = [
  makeTag(
    1,
    "ニジンスキー（Nijinsky）＝サドラーズウェルズ系の底力とスタミナを再評価する",
    "horse",
    12,
    16_000
  ),
  makeTag(2, "川田将雅", "person", 3, 15_000),
  makeTag(
    3,
    "東京芝2000m・道悪・先行有利という3条件が重なったレースの反省",
    "theme",
    7,
    14_000
  ),
  makeTag(4, "ダノンダックス", "horse", 1, 13_000),
  makeTag(5, "菅原明良", "person", 2, 12_000),
];

/** 種類を順番に割り当てるための並び。 */
const kindsCycle: readonly TagKind[] = ["horse", "person", "theme"];

/** 全件使用中のタグを N 件作る。表示順は id 昇順になる。 */
const usedTagsFixture = (count: number): TagWithCount[] =>
  Array.from({ length: count }, (_, i) =>
    makeTag(
      i + 1,
      `タグ${i + 1}`,
      kindsCycle[i % 3] ?? "theme",
      (i % 3) + 1,
      (count - i) * 1000
    )
  );

// サイドバーは高さのある親の中でしか足元が下に落ちないので、画面いっぱいの箱に入れる。
const stage = css({ display: "flex", height: "viewport" });

// リンクの遷移先だけ用意する。タブバー側の画面はここでは描かない。
const sidebarPaths = ["/", "/tags", "/tags/$tagId", "/settings"] as const;

const defaultOverrides = (): RpcMockOverrides => ({
  me: mockImpl.me.handler(() => user),
  tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
});

const renderSidebar = async (
  options: { overrides?: RpcMockOverrides; path?: string } = {}
) => {
  network.use(rpcMockHandler(options.overrides ?? defaultOverrides()));

  return await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <SearchProvider>
        <div className={stage}>
          <RouterProvider
            router={createTestRouter(
              Sidebar,
              sidebarPaths,
              options.path ?? "/"
            )}
          />
        </div>
      </SearchProvider>
    </QueryClientProvider>
  );
};

// 表示幅を変えたテストが後続へ漏れないよう、毎回 PC 幅に戻す。
afterEach(async () => {
  await page.viewport(1280, 720);
});

/** 足元行のアバター（人アイコン）を読む。ユーザー未取得時は `null`。 */
const avatarIconOf = (container: HTMLElement): Element | null => {
  // アバターは足元の設定リンクの中にある（歯車は span で包まないので拾わない）。
  const avatar = container
    .querySelector('a[href="/settings"]')
    ?.querySelector('span[aria-hidden="true"]');

  return avatar?.querySelector("svg") ?? null;
};

/** 最近のタグ行の href を表示順に並べる。 */
const recentTagHrefs = (container: HTMLElement): (string | null)[] =>
  [...container.querySelectorAll('a[href^="/tags/"]')].map((a) =>
    a.getAttribute("href")
  );

/** 行の末尾にある件数ピルの背景色を読む。 */
const pillBgOf = (row: Element): string | null => {
  const pill = row.lastElementChild;

  return pill === null ? null : getComputedStyle(pill).backgroundColor;
};

/** 要素内のアイコンに実際に適用されている線幅を読む。 */
const iconStrokeOf = (el: Element | null): string | null => {
  const icon = el?.querySelector("svg");

  return icon === null || icon === undefined
    ? null
    : getComputedStyle(icon).strokeWidth;
};

/** 要素上で走っているトランジションの完了を待つ。 */
const waitForTransitions = async (el: Element): Promise<void> => {
  await Promise.all(
    el.getAnimations().map(async (animation) => await animation.finished)
  );
};

/** `bgHover` の計算済み background-color を返す。 */
const hoverBackground = (): string => {
  const probe = document.createElement("div");

  probe.style.backgroundColor = "var(--colors-bg-hover)";
  document.body.append(probe);

  const color = getComputedStyle(probe).backgroundColor;

  probe.remove();

  return color;
};

/** hover の色が当たってトランジションが終わるまで待ち、background-color を返す。 */
const settledBackgroundOf = async (
  el: Element,
  expected: string
): Promise<string> => {
  await expect.poll(() => getComputedStyle(el).backgroundColor).toBe(expected);

  return getComputedStyle(el).backgroundColor;
};

/** 常に失敗するモック用。 */
const failRequest = (): never => {
  throw new ORPCError("INTERNAL_SERVER_ERROR");
};

/** サイドバー根元の表示種別を読む。幅で畳まれると `none` になる。 */
const sidebarDisplayOf = (container: HTMLElement): string | null => {
  const cta = container.querySelector('a[href="/memos/new"]');
  const root = cta?.parentElement;

  return root === null || root === undefined
    ? null
    : getComputedStyle(root).display;
};

describe("Sidebar の通常表示", () => {
  test("導線のリンク先と、アイコンの線幅が全体の指定どおりである", async () => {
    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();

    const cta = screen.container.querySelector('a[href="/memos/new"]');
    const home = screen.getByRole("link", { name: "ホーム" }).element();

    // 線幅の正本は index.css の `.lucide`。呼び出し側で上書きしていないことを、
    // 属性ではなく実際に描かれる値で見る。
    expect(iconStrokeOf(cta)).toBe("1.7px");
    expect(iconStrokeOf(home)).toBe("1.7px");
    expect(home.querySelector("path")?.getAttribute("vector-effect")).toBe(
      "non-scaling-stroke"
    );
    // 足元の行はユーザーを待ってから描かれる。
    await expect
      .element(screen.getByRole("link", { name: /設定/u }))
      .toHaveAttribute("href", "/settings");
  });

  test("ホームが現在地で、タグの件数と「すべて」への導線が出る", async () => {
    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "タグ 16件" }))
      .toBeVisible();
    expect(
      screen
        .getByRole("link", { name: "ホーム" })
        .element()
        .getAttribute("aria-current")
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "タグ 16件" })
        .element()
        .getAttribute("href")
    ).toBe("/tags");
    // 11件目以降があるので、切った位置に続きへの導線が出る。
    expect(
      screen.container
        .querySelector('a[aria-label="すべてのタグ"]')
        ?.getAttribute("href")
    ).toBe("/tags");
  });

  test("ブランドを押すとホームへ移動し、現在地では両方の導線が現在地になる", async () => {
    const screen = await renderSidebar({ path: "/tags" });
    const brand = screen.getByRole("link", { name: "Turf Notes" });

    await expect.element(brand).toHaveAttribute("href", "/");
    expect(brand.element().getAttribute("aria-current")).toBeNull();

    await userEvent.click(brand);

    await expect
      .element(screen.getByRole("link", { name: "ホーム" }))
      .toHaveAttribute("aria-current", "page");
    await expect
      .element(screen.getByRole("link", { name: "Turf Notes" }))
      .toHaveAttribute("aria-current", "page");
  });

  test("最近のタグは最終使用順に10件まで出る", async () => {
    const screen = await renderSidebar();

    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    expect(recentTagHrefs(screen.container)).toStrictEqual([
      "/tags/1",
      "/tags/2",
      "/tags/3",
      "/tags/4",
      "/tags/5",
      "/tags/6",
      "/tags/7",
      "/tags/8",
      "/tags/9",
      "/tags/10",
    ]);
    expect(screen.container.textContent).not.toContain("エリザベス女王杯");
  });

  test("ナビはランドマークで、スクロールは閉じ込められる", async () => {
    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();

    const mainNav = screen.container.querySelector('nav[aria-label="メイン"]');

    expect(mainNav).not.toBeNull();

    const scrollStyle =
      mainNav === null
        ? null
        : getComputedStyle(mainNav.parentElement ?? mainNav);

    const rootEl = mainNav?.parentElement?.parentElement;

    expect(scrollStyle?.overscrollBehavior).toBe("contain");
    expect(scrollStyle?.scrollbarWidth).toBe("thin");
    // バーの出現で行の幅が詰まらないよう、溝は常に確保する。
    expect(scrollStyle?.scrollbarGutter).toBe("stable");
    expect(
      rootEl === null || rootEl === undefined
        ? null
        : getComputedStyle(rootEl).display
    ).toBe("flex");
  });

  test("足元の行は名前とアバターだけの設定へのリンクになる", async () => {
    const screen = await renderSidebar();

    await expect.element(screen.getByText(user.name)).toBeVisible();
    // メールアドレスはサイドバーに出さない（設定画面で見せる）。
    expect(screen.container.textContent).not.toContain(user.email);
    // 画像を持たないので、アバターは人のアイコンで表す。
    expect(avatarIconOf(screen.container)).not.toBeNull();
    // 押せるのは行全体（アイコンだけではない）。
    const row = screen.getByRole("link", { name: /設定/u }).element();

    expect(row.getAttribute("href")).toBe("/settings");
    expect(row.textContent).toContain(user.name);
  });

  test("キーボードで最初に当たるのはブランドで、CTA へ続き、フォーカスリングが付く", async () => {
    await page.viewport(1280, 720);

    const screen = await renderSidebar();
    const brand = screen.getByRole("link", { name: "Turf Notes" });
    const cta = screen.getByRole("link", { name: "新規メモ" });

    await expect.element(cta).toBeVisible();
    await userEvent.tab();
    expect(document.activeElement).toBe(brand.element());
    expect(brand.element().matches(":focus-visible")).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(cta.element());
    expect(cta.element().matches(":focus-visible")).toBe(true);
  });

  test("ホバー面はタグ行と設定ボタンで同じ色になる", async () => {
    await page.viewport(1280, 720);

    const screen = await renderSidebar();

    const firstTag = screen.getByRole("link", {
      name: "馬 キタサンブラック メモ4件",
    });

    await expect.element(firstTag).toBeVisible();

    const expectedHoverBg = hoverBackground();

    await userEvent.hover(firstTag);

    const rowHoverBg = await settledBackgroundOf(
      firstTag.element(),
      expectedHoverBg
    );

    const settings = screen.getByRole("link", { name: /設定/u });

    await userEvent.hover(settings);

    const settingsHoverBg = await settledBackgroundOf(
      settings.element(),
      expectedHoverBg
    );

    expect(rowHoverBg).toBe(expectedHoverBg);
    expect(settingsHoverBg).toBe(rowHoverBg);
    await userEvent.unhover(settings);
  });
});

describe("Sidebar の空と未使用", () => {
  test("タグ未登録では件数も行も出ず、最近のタグは空だと分かる", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => []) },
      },
    });

    await expect
      .element(screen.getByRole("link", { name: /設定/u }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "タグ" }))
      .toBeVisible();
    expect(screen.container.querySelector('a[href^="/tags/"]')).toBeNull();
    // 空の節を黙って消さない（読み込み中や壊れたのと見分けが付かなくなる）。
    await expect
      .element(screen.getByRole("navigation", { name: "最近のタグ" }))
      .toBeVisible();
    await expect.element(screen.getByText("まだありません")).toBeVisible();
    expect(
      screen.container.querySelector('a[aria-label="すべてのタグ"]')
    ).toBeNull();
  });

  test("未使用タグだけでは件数は出て、最近のタグは「まだありません」", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => unusedTags) },
      },
    });

    await expect
      .element(screen.getByRole("link", { name: "タグ 5件" }))
      .toBeVisible();
    expect(screen.container.querySelector('a[href^="/tags/"]')).toBeNull();
    await expect
      .element(screen.getByRole("navigation", { name: "最近のタグ" }))
      .toBeVisible();
    await expect.element(screen.getByText("まだありません")).toBeVisible();
    // 未使用のタグはあるので、一覧への導線は出す。
    expect(
      screen.container.querySelector('a[aria-label="すべてのタグ"]')
    ).not.toBeNull();
  });
});

describe("Sidebar の長い名前", () => {
  test("省略されるタグ名とアカウント名は title で読める", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => longUser),
        tags: { list: mockImpl.tags.list.handler(() => longTags) },
      },
    });

    await expect
      .element(
        screen.getByRole("link", { name: /サドラーズウェルズ系の底力/u })
      )
      .toBeVisible();
    await expect
      .element(
        screen.getByTitle(
          "ニジンスキー（Nijinsky）＝サドラーズウェルズ系の底力とスタミナを再評価する"
        )
      )
      .toBeInTheDocument();
    await expect.element(screen.getByTitle(longUser.name)).toBeInTheDocument();
  });

  test("アバターのアイコンが出て「すべて」は出ない", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => longUser),
        tags: { list: mockImpl.tags.list.handler(() => longTags) },
      },
    });

    await expect.element(screen.getByText(longUser.name)).toBeVisible();
    expect(avatarIconOf(screen.container)).not.toBeNull();
    expect(
      screen.container.querySelector('a[aria-label="すべてのタグ"]')
    ).toBeNull();
  });
});

describe("Sidebar のエラーと再試行", () => {
  test("取得失敗時は件数なしで再試行アイコンが出る", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      },
    });

    await expect
      .element(screen.getByText(/タグを読み込めませんでした。/u))
      .toBeVisible();

    const tagsLink = screen.container.querySelector('a[href="/tags"]');

    expect(tagsLink?.textContent).not.toContain("16");
    expect(
      screen
        .getByRole("button", { name: "再試行" })
        .element()
        .querySelector("svg")
        ?.getAttribute("stroke-width")
    ).toBe("2");
  });

  test("再試行しても失敗が残り、ナビと設定は使える", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      },
    });

    await expect
      .element(screen.getByText(/タグを読み込めませんでした。/u))
      .toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "再試行" }));
    await expect
      .element(screen.getByText(/タグを読み込めませんでした。/u))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "ホーム" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: /設定/u }))
      .toBeVisible();
  });

  test("再試行で回復すると失敗表示が消えて一覧が出る", async () => {
    let attempts = 0;

    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => {
            attempts += 1;

            return attempts === 1 ? failRequest() : tagsFixture;
          }),
        },
      },
    });

    await expect
      .element(screen.getByText(/タグを読み込めませんでした。/u))
      .toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "再試行" }));
    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    await expect
      .element(screen.getByText(/タグを読み込めませんでした。/u))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("link", { name: "タグ 16件" }))
      .toBeVisible();
  });

  test("再試行の間は読み込み中を出す", async () => {
    const gate = Promise.withResolvers<undefined>();
    let attempts = 0;

    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(async () => {
            attempts += 1;

            if (attempts === 1) {
              failRequest();
            }

            await gate.promise;

            return tagsFixture;
          }),
        },
      },
    });

    await expect
      .element(screen.getByRole("button", { name: "再試行" }))
      .toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "再試行" }));

    // 再取得は transition なので、待っている間は Button が読み込み中を出す。
    await expect.element(screen.getByRole("progressbar")).toBeInTheDocument();

    gate.resolve(undefined);

    await expect
      .element(screen.getByRole("link", { name: "タグ 16件" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("progressbar"))
      .not.toBeInTheDocument();
  });
});

describe("Sidebar の取得中とユーザー失敗", () => {
  test("タグ取得中は件数とタグ行を出さず、見出しと読み込み中の箱を出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(async () => {
            await gate.promise;

            return tagsFixture;
          }),
        },
      },
    });

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();

    const tagsLink = screen.container.querySelector('a[href="/tags"]');

    expect(tagsLink?.textContent).not.toContain("16");
    expect(screen.container.querySelector('a[href^="/tags/"]')).toBeNull();
    await expect
      .element(screen.getByRole("link", { name: /設定/u }))
      .toBeVisible();
    await expect.element(screen.getByText("最近のタグ")).toBeVisible();
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("タグを読み込み中…");

    gate.resolve(undefined);
  });

  test("タグ取得が終わると件数と最近のタグが現れる", async () => {
    const gate = Promise.withResolvers<undefined>();

    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(async () => {
            await gate.promise;

            return tagsFixture;
          }),
        },
      },
    });

    gate.resolve(undefined);

    await expect
      .element(screen.getByRole("link", { name: "タグ 16件" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
  });

  test("ユーザーを取得するまでは足元の行ごと出ず、取得後に現れる", async () => {
    const gate = Promise.withResolvers<undefined>();

    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(async () => {
          await gate.promise;

          return user;
        }),
        tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
      },
    });

    // ユーザーが無い行は描かない（`_authenticated` の beforeLoad が待つので実際には起きない）。
    expect(screen.container.querySelector('a[href="/settings"]')).toBeNull();
    expect(avatarIconOf(screen.container)).toBeNull();

    gate.resolve(undefined);

    await expect.element(screen.getByText(user.name)).toBeVisible();
    expect(avatarIconOf(screen.container)).not.toBeNull();
  });

  test("ユーザー取得に失敗すると足元の行ごと出ない", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
        tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
      },
    });

    // 設定の導線も一緒に消える。この状態ではアプリ自体がエラー画面になる。
    expect(screen.container.querySelector('a[href="/settings"]')).toBeNull();
    await expect.element(screen.getByText(user.name)).not.toBeInTheDocument();
  });
});

describe("Sidebar の現在地", () => {
  test("タグ一覧ではナビと「すべて」が現在地で、行は現在地でない", async () => {
    const screen = await renderSidebar({ path: "/tags" });

    await expect
      .element(screen.getByRole("link", { name: "タグ 16件" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    expect(
      screen
        .getByRole("link", { name: "タグ 16件" })
        .element()
        .getAttribute("aria-current")
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "すべてのタグ" })
        .element()
        .getAttribute("aria-current")
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "馬 キタサンブラック メモ4件" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
  });

  test("タグ詳細では該当行だけが現在地になる", async () => {
    const screen = await renderSidebar({ path: "/tags/2" });

    await expect
      .element(screen.getByRole("link", { name: "人 川田将雅 メモ3件" }))
      .toBeVisible();
    expect(
      screen
        .getByRole("link", { name: "人 川田将雅 メモ3件" })
        .element()
        .getAttribute("aria-current")
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "ホーム" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "タグ 16件" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "すべてのタグ" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
  });

  test("現在地の行の件数ピルだけベタ塗りになる", async () => {
    const screen = await renderSidebar({ path: "/tags/2" });

    await expect
      .element(screen.getByRole("link", { name: "人 川田将雅 メモ3件" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();

    const currentRow = screen
      .getByRole("link", { name: "人 川田将雅 メモ3件" })
      .element();

    const inactiveRow = screen
      .getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      .element();

    expect(inactiveRow.getAttribute("aria-current")).toBeNull();
    expect(pillBgOf(currentRow)).not.toBe("rgba(0, 0, 0, 0)");
    expect(pillBgOf(currentRow)).not.toBe(pillBgOf(inactiveRow));
  });

  test("現在地の面はその行をアンカーにしていて、行が変わると移動する", async () => {
    const screen = await renderSidebar({ path: "/tags/2" });

    await expect
      .element(screen.getByRole("link", { name: "人 川田将雅 メモ3件" }))
      .toBeVisible();

    const current = screen
      .getByRole("link", { name: "人 川田将雅 メモ3件" })
      .element();

    const list = current.closest("ol");

    if (list === null) {
      throw new Error("タグ行の一覧が見つからない");
    }

    const face = getComputedStyle(list, "::before");

    // 面は現在地の行をアンカーにする（anchor positioning）。名前が食い違うと面は出ない。
    expect(getComputedStyle(current).getPropertyValue("anchor-name")).toBe(
      face.getPropertyValue("position-anchor")
    );
    expect(face.getPropertyValue("position-anchor")).not.toBe("");
    // 面はインセットの差分で移動する。移動をアニメーションできないブラウザでは即座に切り替わる。
    // テストは reducedMotion: reduce で走るので、時間は globalCss の 0.01ms に潰れる。
    expect(face.getPropertyValue("transition-property")).toContain("inset");
    expect(face.getPropertyValue("transition-duration")).not.toBe("0s");
  });

  test("設定では設定だけが現在地になる", async () => {
    const screen = await renderSidebar({ path: "/settings" });

    const settings = screen.getByRole("link", { name: /設定/u });

    // 足元の行は me を待ってから描かれるので、先にこの行の出現を待つ
    // （タグの到着だけを待って読むと、CI のように遅い環境で取れない）。
    await expect.element(settings).toBeVisible();
    expect(settings.element().getAttribute("aria-current")).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "ホーム" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "タグ 16件" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
  });

  test("現在地の行は hover しても文字色が現在地のままになる", async () => {
    await page.viewport(1280, 720);

    const screen = await renderSidebar({ path: "/tags/2" });
    const current = screen.getByRole("link", { name: "人 川田将雅 メモ3件" });

    await expect.element(current).toBeVisible();

    const colorBefore = getComputedStyle(current.element()).color;

    await userEvent.hover(current);
    await waitForTransitions(current.element());

    // hover の規則は currentPage より後ろに出るので、上書きされていないことを見る。
    expect(getComputedStyle(current.element()).color).toBe(colorBefore);
    await userEvent.unhover(current);
  });

  test("設定の現在地は hover してもアクセントの面のままになる", async () => {
    await page.viewport(1280, 720);

    const screen = await renderSidebar({ path: "/settings" });
    const settings = screen.getByRole("link", { name: /設定/u });

    const tagRow = screen.getByRole("link", {
      name: "馬 キタサンブラック メモ4件",
    });

    await expect.element(settings).toBeVisible();

    const colorBefore = getComputedStyle(settings.element()).color;

    // 現在地でない行の hover 面（無彩色）を基準にする。
    await userEvent.hover(tagRow);
    await waitForTransitions(tagRow.element());
    const neutralHoverBg = getComputedStyle(tagRow.element()).backgroundColor;

    await userEvent.hover(settings);
    await waitForTransitions(settings.element());

    const settingsStyle = getComputedStyle(settings.element());

    expect(settingsStyle.backgroundColor).not.toBe(neutralHoverBg);
    expect(settingsStyle.color).toBe(colorBefore);
  });

  test("設定を開いてもタグ行は現在地にならない", async () => {
    const screen = await renderSidebar({ path: "/settings" });

    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    expect(
      screen
        .getByRole("link", { name: "馬 キタサンブラック メモ4件" })
        .element()
        .getAttribute("aria-current")
    ).toBeNull();
  });

  test("一覧に無いタグではどこも現在地でない", async () => {
    const screen = await renderSidebar({ path: "/tags/999" });

    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    expect(screen.container.querySelector('[aria-current="page"]')).toBeNull();
  });
});

describe("Sidebar の件数の境界と並び順", () => {
  test("使用中タグがちょうど10件では全部出て「すべて」は出ない", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => usedTagsFixture(10)),
        },
      },
    });

    await expect
      .element(screen.getByRole("link", { name: "タグ 10件" }))
      .toBeVisible();
    expect(recentTagHrefs(screen.container)).toStrictEqual([
      "/tags/1",
      "/tags/2",
      "/tags/3",
      "/tags/4",
      "/tags/5",
      "/tags/6",
      "/tags/7",
      "/tags/8",
      "/tags/9",
      "/tags/10",
    ]);
    expect(
      screen.container.querySelector('a[aria-label="すべてのタグ"]')
    ).toBeNull();
  });

  test("使用中タグが11件では10件まで出て「すべて」に残る", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => usedTagsFixture(11)),
        },
      },
    });

    await expect
      .element(screen.getByRole("link", { name: "タグ 11件" }))
      .toBeVisible();
    expect(recentTagHrefs(screen.container)).toStrictEqual([
      "/tags/1",
      "/tags/2",
      "/tags/3",
      "/tags/4",
      "/tags/5",
      "/tags/6",
      "/tags/7",
      "/tags/8",
      "/tags/9",
      "/tags/10",
    ]);
    expect(recentTagHrefs(screen.container)).not.toContain("/tags/11");
    expect(
      screen.container.querySelector('a[aria-label="すべてのタグ"]')
    ).not.toBeNull();
  });

  test("一覧の並びと最終使用順が逆でも表示順は最終使用順になる", async () => {
    const screen = await renderSidebar({
      overrides: {
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => tagsFixture.toReversed()),
        },
      },
    });

    await expect
      .element(
        screen.getByRole("link", { name: "馬 キタサンブラック メモ4件" })
      )
      .toBeVisible();
    expect(recentTagHrefs(screen.container)).toStrictEqual([
      "/tags/1",
      "/tags/2",
      "/tags/3",
      "/tags/4",
      "/tags/5",
      "/tags/6",
      "/tags/7",
      "/tags/8",
      "/tags/9",
      "/tags/10",
    ]);
  });
});

describe("Sidebar の表示幅", () => {
  test("PC 幅（1280px）ではサイドバーが見える", async () => {
    await page.viewport(1280, 720);

    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();
  });

  test("タブレット縦（768px境界）ではサイドバーが見える", async () => {
    await page.viewport(768, 1024);

    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();
  });

  test("768px未満ではサイドバーが畳まれる（境界の内側）", async () => {
    await page.viewport(767, 1024);

    const screen = await renderSidebar();

    expect(sidebarDisplayOf(screen.container)).toBe("none");
  });

  test("スマートフォン縦（390px）ではサイドバーが畳まれる", async () => {
    await page.viewport(390, 844);

    const screen = await renderSidebar();

    expect(sidebarDisplayOf(screen.container)).toBe("none");
  });

  test("横長でも高さが 32.5rem 未満ならサイドバーを畳む", async () => {
    await page.viewport(844, 390);

    const screen = await renderSidebar();

    expect(sidebarDisplayOf(screen.container)).toBe("none");
  });

  test("幅が 48rem 以上で高さが 32.5rem あればサイドバーを出す", async () => {
    await page.viewport(1280, 520);

    const screen = await renderSidebar();

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();
  });
});
