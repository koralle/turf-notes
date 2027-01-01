import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderEditor, replaceBody, savedMemoId } from "./test-utils";

const memoWithAttributes = (): MemoDetail => ({
  backlinks: [],
  body: "元の本文",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  updatedAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt: "元の本文",
  heading: "元の本文",
  id: savedMemoId,
  linkCount: 1,
  links: [
    {
      heading: "三連複の1点あたりの金額が多すぎる",
      id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
    },
  ],
  race: raceOf({
    date: "2026-11-02",
    name: "天皇賞(秋)",
    number: 11,
    venue: "東京",
  }),
  tags: [
    { id: tagId(1), kind: "horse", name: "ソダシ" },
    { id: tagId(3), kind: "theme", name: "展開" },
  ],
  title: "元のタイトル",
  version: 1,
});

const attrsPanel = () =>
  document.querySelector('section[aria-label="メモの属性"]');

describe("狭いコンテナの属性パネル", () => {
  test("初期状態は閉じており、チップからパネルを開いて対象欄へフォーカスする", async () => {
    const screen = await renderEditor(memoWithAttributes(), 800);
    const attrsButton = page.getByRole("button", { name: "属性" });

    expect(
      screen.container.querySelector('aside[aria-label="メモの属性"]')
    ).toBeNull();
    expect(attrsPanel()).toBeNull();
    await expect.element(attrsButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.container.querySelectorAll('[aria-label$=" を外す"]')
    ).toHaveLength(0);

    await userEvent.click(
      page.getByRole("button", { name: /11\/2 東京 11R/u })
    );
    await expect.element(attrsButton).toHaveAttribute("aria-expanded", "true");
    expect(attrsPanel()).not.toBeNull();
    await expect.element(page.getByRole("spinbutton").first()).toHaveFocus();

    await userEvent.click(page.getByRole("button", { name: "閉じる" }));
    expect(attrsPanel()).toBeNull();
    await expect.element(attrsButton).toHaveAttribute("aria-expanded", "false");
    await expect.element(attrsButton).toHaveFocus();

    await userEvent.click(page.getByRole("button", { name: /^馬 ソダシ/u }));
    await expect
      .element(page.getByRole("button", { name: "タグを追加" }))
      .toHaveFocus();
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));
    await userEvent.click(page.getByRole("button", { name: "参照 1" }));
    await expect
      .element(page.getByLabelText("参照するメモを検索"))
      .toHaveFocus();
  });

  test("パネルを開いたまま別のチップを押すと、その欄へすぐフォーカスする", async () => {
    await renderEditor(memoWithAttributes(), 800);

    await userEvent.click(
      page.getByRole("button", { name: /11\/2 東京 11R/u })
    );
    await expect.element(page.getByRole("spinbutton").first()).toHaveFocus();

    await userEvent.click(page.getByRole("button", { name: /^馬 ソダシ/u }));

    await expect
      .element(page.getByRole("button", { name: "タグを追加" }))
      .toHaveFocus();
  });

  test("まだ保存していない仮タグのチップからも属性パネルのタグ欄を開く", async () => {
    await renderEditor(undefined, 800);

    await userEvent.click(page.getByRole("button", { name: "属性" }));
    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.type(
      page.getByLabelText("タグを検索・追加"),
      "イクイノックス{Enter}"
    );
    await userEvent.click(page.getByRole("button", { name: "完了" }));
    await userEvent.click(page.getByRole("button", { name: "属性" }));
    await userEvent.click(
      page.getByRole("button", { name: /イクイノックス$/u })
    );

    await expect
      .element(page.getByRole("button", { name: "属性" }))
      .toHaveAttribute("aria-expanded", "true");
    await expect
      .element(page.getByRole("button", { name: "タグを追加" }))
      .toHaveFocus();
  });

  test("要約チップは 44px のタップ高さを持つ", async () => {
    await renderEditor(memoWithAttributes(), 800);

    const chip = page
      .getByRole("button", { name: /11\/2 東京 11R/u })
      .element();

    expect(chip.getBoundingClientRect().height).toBe(44);
  });

  test("属性ボタンで開閉でき、aria-controls がパネルを指す", async () => {
    await renderEditor(memoWithAttributes(), 800);
    const attrsButton = page.getByRole("button", { name: "属性" });

    await userEvent.click(attrsButton);
    const panel = attrsPanel();

    expect(panel).not.toBeNull();
    expect(attrsButton.element().getAttribute("aria-controls")).toBe(panel?.id);
    await expect.element(attrsButton).toHaveAttribute("aria-expanded", "true");
  });

  test("開催日だけ入れてパネルを畳んで保存すると、自動で開いて競馬場にフォーカスする", async () => {
    await renderEditor(undefined, 800);
    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "属性" }));

    const year = page.getByRole("spinbutton").first();

    await userEvent.click(year);
    await userEvent.type(year, "20261102");
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));
    expect(attrsPanel()).toBeNull();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page.getByText("開催日・競馬場・レース番号は3つそろえてください")
      )
      .toBeVisible();
    expect(attrsPanel()).not.toBeNull();
    await expect.element(page.getByLabelText("競馬場")).toHaveFocus();
  });

  test("パネルを開いたまま保存しても競馬場にフォーカスが当たる", async () => {
    await renderEditor(undefined, 800);
    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "属性" }));

    const year = page.getByRole("spinbutton").first();

    await userEvent.click(year);
    await userEvent.type(year, "20261102");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page.getByText("開催日・競馬場・レース番号は3つそろえてください")
      )
      .toBeVisible();
    await expect.element(page.getByLabelText("競馬場")).toHaveFocus();
  });

  test("本文が空のときはパネルを開かず、本文にフォーカスする", async () => {
    await renderEditor(undefined, 800);

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByText("本文を入力してください"))
      .toBeVisible();
    expect(attrsPanel()).toBeNull();
    await expect.element(page.getByLabelText("本文")).toHaveFocus();
  });

  test("幅の切り替えで右レールとパネルは同時にマウントされない", async () => {
    const screen = await renderEditor(memoWithAttributes(), 800);

    const wrapper = screen.container.querySelector<HTMLElement>(
      'div[style*="inline-size"]'
    );

    if (wrapper === null) {
      throw new TypeError("幅を指定した器が見つからない");
    }

    await userEvent.click(page.getByRole("button", { name: "属性" }));
    expect(attrsPanel()).not.toBeNull();
    expect(
      screen.container.querySelector('aside[aria-label="メモの属性"]')
    ).toBeNull();

    const fieldId = attrsPanel()?.querySelector("[id]")?.id ?? "";

    expect(screen.container.querySelectorAll(`[id="${fieldId}"]`)).toHaveLength(
      1
    );

    wrapper.style.width = "1100px";

    await expect
      .poll(() =>
        screen.container.querySelector('aside[aria-label="メモの属性"]')
      )
      .not.toBeNull();
    expect(attrsPanel()).toBeNull();
    expect(screen.container.querySelectorAll(`[id="${fieldId}"]`)).toHaveLength(
      1
    );
  });
});
