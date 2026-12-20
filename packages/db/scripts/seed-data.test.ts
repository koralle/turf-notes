import { describe, expect, test } from "vite-plus/test";

import { memoSeeds, tagSeeds } from "./seed-data";
import { generateMemoSeeds, generatedTagSeeds } from "./seed-generated";

const memoKeys = new Set(memoSeeds.map((memo) => memo.key));
const tagNames = new Set(tagSeeds.map((tag) => tag.name));

const linkTargets = (memo: (typeof memoSeeds)[number]): readonly string[] =>
  memo.linkTo ?? [];

const referenceKeys = memoSeeds.slice(0, 2).map((memo) => memo.key);

describe("seed データの約束ごと", () => {
  test("メモの key が一意", () => {
    expect(memoKeys.size).toBe(memoSeeds.length);
  });

  test("参照先のメモが実在する", () => {
    const missing = memoSeeds.flatMap((memo) =>
      linkTargets(memo)
        .filter((target) => !memoKeys.has(target))
        .map((target) => `${memo.key} → ${target}`)
    );

    expect(missing).toStrictEqual([]);
  });

  test("自分自身を参照しない", () => {
    const selfLinks = memoSeeds
      .filter((memo) => linkTargets(memo).includes(memo.key))
      .map((memo) => memo.key);

    expect(selfLinks).toStrictEqual([]);
  });

  test("タグ名が tagSeeds に実在する", () => {
    const missing = memoSeeds.flatMap((memo) =>
      (memo.tagNames ?? [])
        .filter((name) => !tagNames.has(name))
        .map((name) => `${memo.key}: ${name}`)
    );

    expect(missing).toStrictEqual([]);
  });

  test("生成メモが生成タグをすべて使う", () => {
    const used = new Set(
      generateMemoSeeds(referenceKeys).flatMap((memo) => memo.tagNames ?? [])
    );

    const unused = generatedTagSeeds
      .map((tag) => tag.name)
      .filter((name) => !used.has(name));

    expect(unused).toStrictEqual([]);
  });

  test("1 メモあたりのタグ・参照が上限以内", () => {
    for (const memo of memoSeeds) {
      expect(memo.tagNames?.length ?? 0).toBeLessThanOrEqual(20);
      expect(linkTargets(memo).length).toBeLessThanOrEqual(50);
    }
  });
});

describe("生成メモ", () => {
  test("同じ入力からは同じ結果になる", () => {
    expect(generateMemoSeeds(referenceKeys)).toStrictEqual(
      generateMemoSeeds(referenceKeys)
    );
  });

  test("生成タグの名前が一意", () => {
    const names = generatedTagSeeds.map((tag) => tag.name);

    expect(new Set(names).size).toBe(names.length);
  });
});
