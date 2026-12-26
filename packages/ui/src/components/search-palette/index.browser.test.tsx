import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import type { ReactNode } from "react";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SearchPaletteCore } from ".";
import type { SearchPaletteCoreProps } from ".";

const memo = (id: string, heading: string, excerpt: string): MemoSummary => ({
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt,
  heading,
  id: memoId(id),
  linkCount: 0,
  race: null,
  tags: [],
  title: null,
});

const sodashi = memo(
  "01a175cd-b61e-7992-8d03-54303f56c654",
  "ソダシは道中で力みが出た",
  "道中で力みが出て、折り合いを欠いた。"
);

const sanrenpuku = memo(
  "01a175cd-b66d-7d8c-ab56-99e9e46cfefc",
  "三連複の1点あたりの金額が多すぎる",
  ""
);

const candidates = [sodashi, sanrenpuku];

const renderCandidate = (item: MemoSummary) => (
  <span>
    <span>{item.heading}</span>
    <span>{item.excerpt}</span>
  </span>
);

const noopRetry = vi.fn<() => void>();

const Harness = ({
  candidates: items = candidates,
  footerAction,
  initialQuery = "",
  isOpen = true,
  onOpenChange,
  onRetry = noopRetry,
  onSelect,
  stateAction,
  status = "ready",
}: {
  candidates?: MemoSummary[];
  footerAction?: ReactNode;
  initialQuery?: string;
  isOpen?: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onRetry?: () => void;
  onSelect: (id: MemoSummary["id"]) => void;
  stateAction?: ReactNode;
  status?: SearchPaletteCoreProps["status"];
}) => {
  const [query, setQuery] = useState(initialQuery);

  return (
    <SearchPaletteCore
      candidates={items}
      footerAction={footerAction}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onQueryChange={setQuery}
      onRetry={onRetry}
      onSelect={onSelect}
      query={query}
      renderCandidate={renderCandidate}
      stateAction={stateAction}
      status={status}
    />
  );
};

const dialog = () => page.getByRole("dialog", { name: "検索" });
const input = () => page.getByLabelText("メモを検索");

const optionOf = (heading: RegExp) =>
  page.getByRole("option", { name: heading });

const makeHandlers = () => ({
  onOpenChange: vi.fn<(isOpen: boolean) => void>(),
  onSelect: vi.fn<(id: MemoSummary["id"]) => void>(),
});

describe("SearchPaletteCore の表示状態", () => {
  test("idle・loading・empty・error の文言を出す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    const { rerender } = await render(
      <Harness
        initialQuery="ドウデュース"
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="idle"
      />
    );

    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();

    await rerender(
      <Harness
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="loading"
      />
    );
    await expect.element(page.getByText("検索中…")).toBeVisible();

    await rerender(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="empty" />
    );
    await expect
      .element(
        page.getByText("「ドウデュース」に一致するメモはありませんでした。")
      )
      .toBeVisible();
    await expect
      .element(
        page.getByText("検索語を変えるか、別のキーワードで試してください。")
      )
      .toBeVisible();

    await rerender(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="error" />
    );
    await expect.element(page.getByText("検索に失敗しました。")).toBeVisible();
    await expect
      .element(page.getByText("通信状況を確認して、もう一度お試しください。"))
      .toBeVisible();
  });

  test("非 ready は結果領域の中央に置き、次に取る操作を出し、移動・開くのヒントを隠す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    const { rerender } = await render(
      <Harness
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        stateAction={<button type="button">次の操作</button>}
        status="idle"
      />
    );

    await expect
      .element(page.getByRole("button", { name: "次の操作" }))
      .toBeVisible();
    await expect.element(page.getByText("移動")).not.toBeInTheDocument();
    await expect.element(page.getByText(/閉じる/u)).toBeVisible();

    const box = page
      .getByText("タイトル・本文・タグからメモを検索できます。")
      .element().parentElement?.parentElement;

    const results = input().element().closest('[role="dialog"]');

    if (box === null || box === undefined || results === null) {
      throw new Error("状態表示の構造が見つからない");
    }

    const boxRect = box.getBoundingClientRect();
    const dialogRect = results.getBoundingClientRect();

    const centerOffset = Math.abs(
      boxRect.top +
        boxRect.height / 2 -
        (dialogRect.top + dialogRect.height / 2)
    );

    expect(centerOffset).toBeLessThan(80);

    await rerender(
      <Harness
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="loading"
      />
    );
    await expect
      .element(page.getByRole("button", { name: "検索をやめる" }))
      .toBeVisible();
  });

  test("ready では候補を並べる", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await expect.element(optionOf(/ソダシは道中で力みが出た/u)).toBeVisible();
    await expect
      .element(optionOf(/三連複の1点あたりの金額が多すぎる/u))
      .toBeVisible();
  });
});

describe("SearchPaletteCore のフォールバック", () => {
  test("エラーで再試行を押すと onRetry を呼び、入力欄へフォーカスを戻す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();
    const onRetry = vi.fn<() => void>();

    await render(
      <Harness
        onOpenChange={onOpenChange}
        onRetry={onRetry}
        onSelect={onSelect}
        status="error"
      />
    );

    await expect.element(page.getByRole("alert")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "再試行" }));

    expect(onRetry).toHaveBeenCalledExactlyOnceWith();
    await expect.element(input()).toHaveFocus();
  });

  test("検索中をやめると入力を空にしてフォーカスを戻す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness
        initialQuery="ソダシ"
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="loading"
      />
    );

    await expect.element(page.getByRole("status")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "検索をやめる" }));

    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
  });

  test("キーヒントとフッターの操作を表示する", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness
        footerAction={<button type="button">すべての結果を見る</button>}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="ready"
      />
    );

    await expect.element(page.getByText(/移動/u)).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "すべての結果を見る" }))
      .toBeVisible();
  });
});

describe("SearchPaletteCore のマウス操作", () => {
  test("候補を押すと id を渡す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await userEvent.click(optionOf(/三連複の1点あたりの金額が多すぎる/u));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(sanrenpuku.id);
  });

  test("入力できて、クリアすると空に戻して入力欄へフォーカスし、選択を先頭に戻す", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await userEvent.type(input(), "abc");

    await expect.element(input()).toHaveValue("abc");

    await userEvent.keyboard("{ArrowDown}");

    expect(
      optionOf(/三連複の1点あたりの金額が多すぎる/u).element().dataset["active"]
    ).toBe("true");

    await userEvent.click(page.getByRole("button", { name: "検索をクリア" }));

    await expect.element(input()).toHaveFocus();

    await userEvent.type(input(), "abc");

    expect(
      optionOf(/ソダシは道中で力みが出た/u).element().dataset["active"]
    ).toBe("true");
  });
});

describe("SearchPaletteCore のキーボード操作", () => {
  test("上下キーで候補を移動し、端で止まる", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    const first = optionOf(/ソダシは道中で力みが出た/u).element();
    const second = optionOf(/三連複の1点あたりの金額が多すぎる/u).element();

    expect([first.dataset["active"], second.dataset["active"]]).toStrictEqual([
      "true",
      undefined,
    ]);

    await userEvent.keyboard("{ArrowDown}");

    expect([first.dataset["active"], second.dataset["active"]]).toStrictEqual([
      undefined,
      "true",
    ]);

    await userEvent.keyboard("{ArrowDown}");

    expect(second.dataset["active"]).toBe("true");

    await userEvent.keyboard("{ArrowUp}");

    expect(first.dataset["active"]).toBe("true");
  });

  test("Enter で選択中の候補を選ぶ", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await userEvent.keyboard("{ArrowDown}{Enter}");

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(sanrenpuku.id);
  });

  test("IME 変換中の Enter や Esc では選択も閉じもせず、ブラウザに任せる", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    const field = input().element();

    const enter = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      isComposing: true,
      key: "Enter",
    });

    const escape = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      isComposing: true,
      key: "Escape",
    });

    field.dispatchEvent(enter);
    field.dispatchEvent(escape);

    expect(onSelect).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect([enter.defaultPrevented, escape.defaultPrevented]).toStrictEqual([
      false,
      false,
    ]);
  });

  test("候補が無いときは上下キーと Enter が何もしない", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness
        candidates={[]}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="empty"
      />
    );

    await userEvent.keyboard("{ArrowDown}{ArrowUp}{Enter}");

    expect(onSelect).not.toHaveBeenCalled();
  });

  test("閉じるボタンは検索欄と同じ高さの正方形で、押すと onOpenChange(false) を呼ぶ", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    const field = input().element().parentElement;

    if (field === null) {
      throw new Error("検索欄が見つからない");
    }

    const close = page.getByRole("button", { name: "閉じる" }).element();
    const fieldRect = field.getBoundingClientRect();
    const closeRect = close.getBoundingClientRect();

    expect(closeRect.width).toBeCloseTo(fieldRect.height, 0);
    expect(closeRect.height).toBeCloseTo(fieldRect.height, 0);

    await userEvent.click(close);

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  test("Esc で onOpenChange(false) を呼ぶ", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await expect.element(dialog()).toBeVisible();
    await userEvent.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  test("j/k/i はショートカットにせず入力文字として扱う", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await userEvent.type(input(), "jki");

    await expect.element(input()).toHaveValue("jki");
  });

  test("開き直すと選択が先頭へ戻る", async () => {
    const { onOpenChange, onSelect } = makeHandlers();

    const { rerender } = await render(
      <Harness onOpenChange={onOpenChange} onSelect={onSelect} status="ready" />
    );

    await userEvent.keyboard("{ArrowDown}");

    await rerender(
      <Harness
        isOpen={false}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="ready"
      />
    );

    await rerender(
      <Harness
        isOpen
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        status="ready"
      />
    );

    expect(
      optionOf(/ソダシは道中で力みが出た/u).element().dataset["active"]
    ).toBe("true");
  });
});
