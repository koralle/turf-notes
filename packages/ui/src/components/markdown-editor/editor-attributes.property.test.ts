import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { editorAttributesOf } from "./editor-attributes";

const anyInput = fc.record({
  ariaDescribedBy: fc.option(fc.string(), { nil: undefined }),
  ariaLabel: fc.string(),
  disabled: fc.boolean(),
  error: fc.option(fc.string(), { nil: undefined }),
  id: fc.option(fc.string(), { nil: undefined }),
  placeholder: fc.option(fc.string(), { nil: undefined }),
});

describe("editorAttributesOf", () => {
  test.prop([anyInput])(
    "基本属性は入力に対応し、aria-label を必ず持つ",
    (input) => {
      const attributes = editorAttributesOf(input);

      expect(attributes["aria-label"]).toBe(input.ariaLabel);
      expect(attributes["aria-describedby"]).toBe(input.ariaDescribedBy);
      expect(attributes["aria-disabled"]).toBe(
        input.disabled ? "true" : undefined
      );
      expect(attributes["aria-invalid"]).toBe(
        input.error === undefined ? undefined : "true"
      );
      expect(attributes.id).toBe(input.id);
    }
  );

  test.prop([anyInput])(
    "placeholder が空でないときだけ placeholder 属性を両方付ける",
    (input) => {
      const attributes = editorAttributesOf(input);

      const expected =
        input.placeholder === undefined || input.placeholder === ""
          ? undefined
          : input.placeholder;

      expect(attributes["aria-placeholder"]).toBe(expected);
      expect(attributes["data-placeholder"]).toBe(expected);
    }
  );
});
