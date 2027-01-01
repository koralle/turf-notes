import {
  createBrowserHistory,
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import type { RouterHistory } from "@tanstack/react-router";
import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import { memoId, tagId } from "@turf-notes/domain";
import type { ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vite-plus/test";
import { renderHook } from "vitest-browser-react";

import { useMemoDraft } from ".";

const makeMemo = (linkCount: number): MemoDetail => ({
  backlinks: [],
  body: "本文",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  updatedAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt: "本文",
  heading: "見出し",
  id: memoId("01a175cd-b61e-7992-8d03-54303f56c655"),
  linkCount,
  links: Array.from({ length: linkCount }, (_, index) => ({
    heading: `参照${index}`,
    id: memoId(`01a175cd-b61e-7992-8d03-${String(index).padStart(12, "0")}`),
  })),
  race: null,
  tags: [],
  title: "タイトル",
  version: 1,
});

const beforeUnloadPrevented = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);

  return event.defaultPrevented;
};

const link = (id: number): MemoRef => ({
  heading: `追加${id}`,
  id: memoId(`01a175cd-b61e-7992-8d03-${String(id).padStart(12, "0")}`),
});

const renderDraft = async (memo?: MemoDetail, history?: RouterHistory) => {
  const router = createRouter({
    history: history ?? createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute(),
  });

  const rendered = await renderHook(() => useMemoDraft(memo), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <RouterContextProvider router={router}>{children}</RouterContextProvider>
    ),
  });

  return { ...rendered, router };
};

describe("useMemoDraft", () => {
  test("参照を追加し、外せる", async () => {
    const { result, act } = await renderDraft();

    expect(result.current.draft.links).toHaveLength(0);

    await act(() => {
      result.current.addLink(link(1));
    });
    expect(result.current.draft.links).toHaveLength(1);

    await act(() => {
      result.current.removeLink(link(1).id);
    });
    expect(result.current.draft.links).toHaveLength(0);
  });

  test("タグを付けて、保留タグと既存タグを外せる", async () => {
    const { result, act } = await renderDraft();

    await act(() => {
      result.current.applyTags({
        pendingTags: [{ kind: "theme", name: "新タグ" }],
        tagIds: [tagId(1)],
      });
    });
    expect(result.current.tagCount).toBe(2);
    expect(result.current.draft.tagIds).toStrictEqual([tagId(1)]);

    await act(() => {
      result.current.removePendingTag(0);
    });
    expect(result.current.draft.pendingTags).toHaveLength(0);

    await act(() => {
      result.current.removeTag(tagId(1));
    });
    expect(result.current.draft.tagIds).toHaveLength(0);
  });

  test("レース名を入れ、エラーを出したあと本文を変えると片付く", async () => {
    const { result, act } = await renderDraft();

    await act(() => {
      result.current.setRaceName("天皇賞");
    });
    expect(result.current.draft.raceName).toBe("天皇賞");

    await act(() => {
      result.current.showErrors({ body: "本文を入力してください" });
    });
    expect(result.current.errors.body).toBe("本文を入力してください");

    await act(() => {
      result.current.setBody("変更した本文");
    });
    expect(result.current.errors.body).toBeUndefined();
    expect(result.current.isDirty).toBe(true);
  });

  test("上限を超える参照とタグは足さずに理由を出す", async () => {
    const { result, act } = await renderDraft(makeMemo(50));

    await act(() => {
      result.current.addLink(link(1));
    });
    expect(result.current.draft.links).toHaveLength(50);
    expect(result.current.errors.links).toBe("参照は50件までです");

    await act(() => {
      result.current.applyTags({
        pendingTags: Array.from({ length: 21 }, (_, index) => ({
          kind: "theme",
          name: `タグ${index}`,
        })),
        tagIds: [],
      });
    });
    expect(result.current.errors.tags).toBe("タグは20個までです");
  });

  test("変更した直後（effect を待たず）にガードが未保存として止める", async () => {
    const history = createBrowserHistory();

    onTestFinished(() => {
      history.destroy();
    });

    const { result, act } = await renderDraft(undefined, history);
    let prevented = false;

    await act(() => {
      result.current.setBody("変更した本文");
      prevented = beforeUnloadPrevented();
    });

    expect(prevented).toBe(true);
  });

  test("保存後は未保存が解け、さらに編集すると再びガードが効く", async () => {
    const history = createBrowserHistory();

    onTestFinished(() => {
      history.destroy();
    });

    const { result, act } = await renderDraft(undefined, history);

    await act(() => {
      result.current.setBody("変更した本文");
    });
    expect({
      dirty: result.current.isDirty,
      prevented: beforeUnloadPrevented(),
    }).toStrictEqual({ dirty: true, prevented: true });

    await act(() => {
      result.current.markSaved();
    });
    expect({
      dirty: result.current.isDirty,
      prevented: beforeUnloadPrevented(),
    }).toStrictEqual({ dirty: false, prevented: false });

    let preventedAfterEdit = false;

    await act(() => {
      result.current.setBody("さらに変更した本文");
      preventedAfterEdit = beforeUnloadPrevented();
    });

    expect({
      dirty: result.current.isDirty,
      prevented: preventedAfterEdit,
    }).toStrictEqual({ dirty: true, prevented: true });
  });

  test("beforeunload は未保存のときだけ止める", async () => {
    const history = createBrowserHistory();

    onTestFinished(() => {
      history.destroy();
    });

    const { result, act } = await renderDraft(undefined, history);

    await act(() => {});
    expect(beforeUnloadPrevented()).toBe(false);

    await act(() => {
      result.current.setBody("変更した本文");
    });
    expect(result.current.isDirty).toBe(true);
    expect(beforeUnloadPrevented()).toBe(true);

    await act(() => {
      result.current.markSaved();
    });
    expect(beforeUnloadPrevented()).toBe(false);
  });
});
