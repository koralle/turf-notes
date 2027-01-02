import type { MemoRef, MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { ReferenceCandidateList, ReferenceSectionCore } from "./core";

const inputId = "ref-query";

const noCandidates: Candidate[] = [];
const noErrors = {};
const noLinks: MemoRef[] = [];

type Candidate = Pick<MemoSummary, "heading" | "id">;

const candidate = (id: string, heading: string): Candidate => ({
  heading,
  id: memoId(id),
});

const link = (id: string, heading: string): MemoRef => ({
  heading,
  id: memoId(id),
});

/** 検索語が親にあるので、テストでも useState で受ける。 */
const Harness = ({
  candidates = noCandidates,
  errors = noErrors,
  links = noLinks,
  memoId: selfId,
  onAdd,
  onRemove,
}: {
  candidates?: Candidate[];
  errors?: { links?: string };
  links?: MemoRef[];
  memoId?: string;
  onAdd?: (added: MemoRef) => void;
  onRemove?: (id: MemoRef["id"]) => void;
}) => {
  const [query, setQuery] = useState("");

  return (
    <ReferenceSectionCore
      candidateList={
        <ReferenceCandidateList
          candidates={candidates}
          links={links}
          memoId={selfId}
          onAdd={onAdd ?? (() => {})}
          onQueryChange={setQuery}
        />
      }
      errors={errors}
      inputId={inputId}
      links={links}
      onQueryChange={setQuery}
      onRemove={onRemove ?? (() => {})}
      query={query}
    />
  );
};

const search = () =>
  page.getByRole("searchbox", { name: "参照するメモを検索" });

describe("ReferenceSectionCore", () => {
  test("参照の一覧を、見出しと外すボタンで出す", async () => {
    await render(
      <Harness
        links={[
          link("11111111-1111-4111-8111-111111111111", "秋華賞は前残りだった"),
          link("22222222-2222-4222-8222-222222222222", "血統の見方"),
        ]}
      />
    );

    await expect.element(page.getByText("秋華賞は前残りだった")).toBeVisible();
    await expect.element(page.getByText("血統の見方")).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "血統の見方 を外す" }))
      .toBeVisible();
  });

  test("外すと、その参照の id を親に伝える", async () => {
    const onRemove = vi.fn<(id: MemoRef["id"]) => void>();

    await render(
      <Harness
        links={[
          link("11111111-1111-4111-8111-111111111111", "秋華賞は前残りだった"),
        ]}
        onRemove={onRemove}
      />
    );

    await userEvent.click(
      page.getByRole("button", { name: "秋華賞は前残りだった を外す" })
    );

    expect(onRemove).toHaveBeenLastCalledWith(
      memoId("11111111-1111-4111-8111-111111111111")
    );
  });

  test("候補を押すと参照に加わり、検索語が空に戻る", async () => {
    const onAdd = vi.fn<(added: MemoRef) => void>();

    await render(
      <Harness
        candidates={[
          candidate("44444444-4444-4444-8444-444444444444", "京都11Rの馬場"),
        ]}
        onAdd={onAdd}
      />
    );

    await userEvent.type(search(), "馬場");

    await userEvent.click(page.getByRole("button", { name: "京都11Rの馬場" }));

    expect(onAdd).toHaveBeenLastCalledWith({
      heading: "京都11Rの馬場",
      id: memoId("44444444-4444-4444-8444-444444444444"),
    });
    await expect.element(search()).toHaveValue("");
  });

  test("自分自身と、すでに参照しているメモは候補から除く", async () => {
    await render(
      <Harness
        candidates={[
          candidate("11111111-1111-4111-8111-111111111111", "このメモ"),
          candidate(
            "22222222-2222-4222-8222-222222222222",
            "すでに参照しているメモ"
          ),
          candidate("33333333-3333-4333-8333-333333333333", "加えられるメモ"),
        ]}
        links={[
          link(
            "22222222-2222-4222-8222-222222222222",
            "すでに参照しているメモ"
          ),
        ]}
        memoId="11111111-1111-4111-8111-111111111111"
      />
    );

    expect(page.getByRole("button", { name: "このメモ" }).query()).toBeNull();
    expect(
      page.getByRole("button", { name: "すでに参照しているメモ" }).query()
    ).toBeNull();
    await expect
      .element(page.getByRole("button", { name: "加えられるメモ" }))
      .toBeVisible();
  });

  test("候補は 5 件までしか出さない", async () => {
    await render(
      <Harness
        candidates={Array.from({ length: 7 }, (_, index) =>
          candidate(
            `00000000-0000-4000-8000-00000000000${index}`,
            `候補${index}`
          )
        )}
      />
    );

    expect(
      page.getByRole("button", { name: /^候補\d$/u }).elements()
    ).toHaveLength(5);
  });

  test("加えられる候補が 0 件なら追加できるメモはありませんと出す", async () => {
    await render(
      <Harness
        candidates={[
          candidate("11111111-1111-4111-8111-111111111111", "このメモ"),
        ]}
        memoId="11111111-1111-4111-8111-111111111111"
      />
    );

    await expect
      .element(page.getByText("追加できるメモはありません"))
      .toBeVisible();
  });

  test("参照のエラーは、検索欄から参照できる id 付きで出す", async () => {
    await render(<Harness errors={{ links: "参照は12件までです" }} />);

    await expect.element(page.getByText("参照は12件までです")).toBeVisible();
    // 検索欄が aria-describedby で指すので、live region にはしない（二重に読ませない）。
    expect(page.getByText("参照は12件までです").element().id).toBe(
      `${inputId}-error`
    );
    expect(page.getByRole("status").query()).toBeNull();
    expect(search().element().getAttribute("aria-describedby")).toBe(
      `${inputId}-error`
    );
  });
});
