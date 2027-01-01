import type { Screen } from "@e2e-dev/core";
import type { Browser } from "@e2e-dev/web";
import { expect } from "e2e";

import { replaceBody } from "./body";

interface RaceInput {
  date?: [string, string, string];
  venue?: string;
  number?: string;
  name?: string;
}

interface TagInput {
  kind?: "馬" | "人" | "主題";
  name: string;
}

interface MemoInput {
  body: string;
  race?: RaceInput;
  reference?: { heading: string; query?: string };
  tags?: TagInput[];
  title?: string;
}

interface AppLike {
  open: (path: string) => Promise<void>;
}

export const waitForEditor = async (
  screen: Screen,
  formName: "新規メモ" | "メモを編集"
) => {
  await screen.getByRole("form", formName).waitFor();
  await screen.getByLabel("本文").waitFor();
  await screen.getByRole("button", "保存", { visible: true }).waitFor();
};

export const openNewMemo = async (app: AppLike, screen: Screen) => {
  await app.open("/memos/new");
  await waitForEditor(screen, "新規メモ");
};

export const openEditMemo = async (
  app: AppLike,
  screen: Screen,
  memoId: string
) => {
  await app.open(`/memos/${memoId}/edit`);
  await waitForEditor(screen, "メモを編集");
};

export const waitForHome = async (screen: Screen) => {
  await screen.getByRole("button", "検索", { visible: true }).waitFor();
};

/** fill は DOM だけを差し替えるので、1打鍵で controlled な draft に載せる。 */
export const setFieldValue = async (
  screen: Screen,
  label: string,
  value: string
) => {
  const field = screen.getByLabel(label);

  await field.fill(value);
  await field.pressSequentially("x");
  await field.press("Backspace");
};

const clearSegment = async (
  screen: Screen,
  browser: Browser,
  index: number
) => {
  const segments = screen.getByRole("spinbutton");

  await segments.nth(index).tap();
  await browser.keyboard.press("Backspace");
  await browser.keyboard.press("Backspace");
  await browser.keyboard.press("Backspace");
  await browser.keyboard.press("Backspace");
};

const clearRaceDate = async (screen: Screen, browser: Browser) => {
  await clearSegment(screen, browser, 0);
  await clearSegment(screen, browser, 1);
  await clearSegment(screen, browser, 2);
};

const setRaceDate = async (
  screen: Screen,
  browser: Browser,
  date: [string, string, string]
) => {
  await clearRaceDate(screen, browser);
  const segments = screen.getByRole("spinbutton");

  await segments.nth(0).pressSequentially(date[0]);
  await segments.nth(1).pressSequentially(date[1]);
  await segments.nth(2).pressSequentially(date[2]);
};

const selectOption = async (screen: Screen, label: RegExp, option: string) => {
  await screen.getByRole("button", label, { visible: true }).tap();
  await screen.getByRole("option", option).tap();
};

export const setRace = async (
  screen: Screen,
  browser: Browser,
  race: RaceInput
) => {
  if (race.date !== undefined) {
    await setRaceDate(screen, browser, race.date);
  }

  if (race.venue !== undefined) {
    await selectOption(
      screen,
      /競馬場/u,
      race.venue === "" ? "選択しない" : race.venue
    );
  }

  if (race.number !== undefined) {
    await selectOption(
      screen,
      /レース番号/u,
      race.number === "" ? "選択しない" : race.number
    );
  }

  if (race.name !== undefined) {
    await setFieldValue(screen, "レース名", race.name);
  }
};

export const clearRace = async (screen: Screen, browser: Browser) => {
  await clearRaceDate(screen, browser);
  await selectOption(screen, /競馬場/u, "選択しない");
  await selectOption(screen, /レース番号/u, "選択しない");
  await setFieldValue(screen, "レース名", "");
};

const addOneTag = async (screen: Screen, tag: TagInput) => {
  const input = screen.getByLabel("タグを検索・追加");

  await input.pressSequentially(tag.name);

  if (tag.kind !== undefined) {
    await screen.getByRole("button", { name: /種類/u }).tap();
    await screen.getByRole("option", tag.kind).tap();
    await input.tap();
  }

  await input.press("Enter");
  await screen.getByLabel(`${tag.name}を外す`).waitFor();
};

export const addTags = async (screen: Screen, tags: TagInput[]) => {
  if (tags.length === 0) {
    return;
  }

  await screen.getByRole("button", "タグを追加").tap();

  for (const tag of tags) {
    // oxlint-disable-next-line no-await-in-loop -- タグごとに確定を待つ
    await addOneTag(screen, tag);
  }

  await screen.getByRole("button", "完了").tap();
  await screen.getByRole("dialog", "タグを追加").waitFor({ state: "hidden" });
};

export const removeTag = async (screen: Screen, name: string) => {
  await screen.getByLabel(`${name} を外す`).tap();
  await screen.getByLabel(`${name} を外す`).waitFor({ state: "hidden" });
};

export const addReference = async (
  screen: Screen,
  query: string,
  heading: string
) => {
  await setFieldValue(screen, "参照するメモを検索", query);
  await screen.getByRole("button", { name: heading }).waitFor();
  await screen.getByRole("button", { name: heading }).tap();
  await screen.getByLabel(`${heading} を外す`).waitFor();
};

export const removeReference = async (screen: Screen, heading: string) => {
  await screen.getByLabel(`${heading} を外す`).tap();
  await screen.getByLabel(`${heading} を外す`).waitFor({ state: "hidden" });
};

export const saveMemo = async (screen: Screen) => {
  await screen.getByRole("button", "保存", { visible: true }).tap();
  await screen.getByRole("heading", "保存しました").waitFor();
};

const memoIdFromUrl = async (browser: Browser) => {
  const url = new URL(await browser.url());
  const match = /^\/memos\/(?<id>[^/]+)\//u.exec(url.pathname);
  const id = match?.groups?.["id"];

  if (id === undefined || id === "") {
    throw new Error(`メモの id が URL にありません: ${url.pathname}`);
  }

  return id;
};

export const createMemo = async (
  { app, browser, screen }: { app: AppLike; browser: Browser; screen: Screen },
  input: MemoInput
) => {
  await openNewMemo(app, screen);

  if (input.title !== undefined) {
    await setFieldValue(screen, "タイトル", input.title);
  }

  await replaceBody(screen, browser, input.body);

  if (input.race !== undefined) {
    await setRace(screen, browser, input.race);
  }

  if (input.tags !== undefined) {
    await addTags(screen, input.tags);
  }

  if (input.reference !== undefined) {
    await addReference(
      screen,
      input.reference.query ?? input.reference.heading,
      input.reference.heading
    );
  }

  await saveMemo(screen);

  return await memoIdFromUrl(browser);
};

export const expectOnSavedPage = async (browser: Browser, screen: Screen) => {
  await expect(browser).toHaveURL(/\/memos\/[^/]+\/saved/u);
  await expect(screen.getByRole("heading", "保存しました")).toBeVisible();
};
