import { fc, test } from "@fast-check/vitest";
import type { MemoRef } from "@turf-notes/api-contract/schemas";
import { memoId, normalizeTagName, tagId, tagKinds } from "@turf-notes/domain";
import { describe, expect } from "vite-plus/test";

import type { PendingTag } from "./draft";
import {
  addLink,
  addPendingTagIfNew,
  addTagId,
  isDraftDirty,
  isPlainEnter,
  removeLink,
  removePendingTagAt,
  removeTagId,
} from "./draft";

const anyTagId = fc.integer({ max: 50, min: 1 }).map(tagId);

/** 画面が作れる状態と同じく、同じタグを二度は持たない。 */
const anyTagIds = fc.uniqueArray(anyTagId, { maxLength: 25 });

const anyLink: fc.Arbitrary<MemoRef> = fc.record({
  heading: fc.string(),
  id: fc.uuid({ version: 4 }).map(memoId),
});

const anyLinks = fc.uniqueArray(anyLink, {
  maxLength: 10,
  selector: (link) => link.id,
});

/** 名前は全角・半角や連続空白が混ざりうる。正規化形が重ならないものだけを作る。 */
const anyPendingTags = fc.uniqueArray(
  fc.record({
    kind: fc.constantFrom(...tagKinds),
    name: fc.string(),
  }) as fc.Arbitrary<PendingTag>,
  { maxLength: 5, selector: (tag) => normalizeTagName(tag.name) }
);

describe("addTagId", () => {
  test.prop([anyTagIds, anyTagId])(
    "同じタグを二度積まず、積んだあとは必ず含む",
    (ids, id) => {
      // Arrange
      const added = addTagId(ids, id);

      // Act
      const again = addTagId(added, id);

      // Assert
      expect(again).toStrictEqual(added);
      expect(added).toContain(id);
      expect(new Set(added).size).toBe(added.length);
    }
  );

  test.prop([anyTagIds, anyTagId])(
    "既にある順序を変えず、新しいタグだけを末尾に足す",
    (ids, id) => {
      // Arrange
      const added = addTagId(ids, id);

      // Act
      const kept = added.filter((item) => ids.includes(item));

      // Assert
      expect(kept).toStrictEqual(ids);
      expect(added.length - ids.length).toBe(ids.includes(id) ? 0 : 1);
    }
  );
});

describe("removeTagId", () => {
  test.prop([anyTagIds, anyTagId])("指定したタグを1つも残さない", (ids, id) => {
    // Arrange
    const removed = removeTagId(ids, id);

    // Act
    const rest = ids.filter((item) => item !== id);

    // Assert
    expect(removed).toStrictEqual(rest);
    expect(removed).not.toContain(id);
  });

  test.prop([anyTagIds])("積んで外すと元に戻る", (ids) => {
    // Arrange
    const id = tagId(51);

    // Act
    const roundTripped = removeTagId(addTagId(ids, id), id);

    // Assert
    expect(roundTripped).toStrictEqual(ids);
  });
});

describe("addPendingTagIfNew", () => {
  test.prop([
    anyPendingTags,
    fc.record({ kind: fc.constantFrom(...tagKinds), name: fc.string() }),
  ])("正規化形が同じなら積まず、違えば末尾に足す", (pending, tag) => {
    // Arrange
    const duplicated = pending.some(
      (item) => normalizeTagName(item.name) === normalizeTagName(tag.name)
    );

    // Act
    const added = addPendingTagIfNew(pending, tag);

    // Assert
    expect(added).toHaveLength(pending.length + (duplicated ? 0 : 1));
    expect(new Set(added.map((item) => normalizeTagName(item.name))).size).toBe(
      added.length
    );
  });

  test.prop([anyPendingTags])("二度積んでも増えない", (pending) => {
    // Arrange
    const tag: PendingTag = { kind: "horse", name: "ソダシ" };

    // Act
    const once = addPendingTagIfNew(pending, tag);
    const twice = addPendingTagIfNew(once, tag);

    // Assert
    expect(twice).toStrictEqual(once);
  });
});

describe("removePendingTagAt", () => {
  test.prop([anyPendingTags, fc.nat()])(
    "範囲内なら位置で1つだけ外し、範囲外なら何もしない",
    (pending, rawIndex) => {
      // Arrange
      const index = rawIndex % (pending.length + 1);

      // Act
      const removed = removePendingTagAt(pending, index);

      // Assert
      expect(removed).toStrictEqual(
        pending.filter((_, itemIndex) => itemIndex !== index)
      );
    }
  );
});

describe("addLink", () => {
  test.prop([anyLinks, anyLink])(
    "末尾に足し、既にある参照は消さない",
    (links, link) => {
      // Arrange
      const added = addLink(links, link);

      // Act
      const withoutAdded = removeLink(added, link.id);

      // Assert
      expect(added.at(-1)).toStrictEqual(link);
      expect(added).toHaveLength(links.length + 1);
      expect(withoutAdded).toStrictEqual(links);
    }
  );
});

describe("removeLink", () => {
  test.prop([anyLinks, anyLink])(
    "指定した id の参照だけを外し、残りは順序ごと保つ",
    (links, link) => {
      // Arrange
      const withLink = addLink(links, link);

      // Act
      const removed = removeLink(withLink, link.id);

      // Assert
      expect(removed).toStrictEqual(links);
      expect(removed.some((item) => item.id === link.id)).toBe(false);
    }
  );
});

describe("isPlainEnter", () => {
  test.prop([fc.string(), fc.boolean()])(
    "素の Enter だけが送信につながる（IME の変換確定は通す）",
    (key, isComposing) => {
      // Arrange
      const event = { isComposing, key };

      // Act
      const plain = isPlainEnter(event);

      // Assert
      expect(plain).toBe(key === "Enter" && !isComposing);
    }
  );
});

describe("isDraftDirty", () => {
  test.prop([fc.string()])("同じ内容どうしは変更と見ない", (body) => {
    // Arrange
    const draft = { body } as Parameters<typeof isDraftDirty>[0];

    // Act
    const dirty = isDraftDirty(draft, { ...draft });

    // Assert
    expect(dirty).toBe(false);
  });

  test.prop([fc.string()])("1文字でも変われば変更と見る", (body) => {
    // Arrange
    const initial = { body } as Parameters<typeof isDraftDirty>[0];
    const edited = { ...initial, body: `${body}x` };

    // Act
    const dirty = isDraftDirty(edited, initial);

    // Assert
    expect(dirty).toBe(true);
  });
});
