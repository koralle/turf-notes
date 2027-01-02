import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { isAllowedLinkUrl } from "./allowed-url";
import { normalizeLinkUrl } from "./normalize-link-url";

const allowedSchemes = fc.constantFrom("http", "https", "mailto");
const disallowedSchemes = fc.constantFrom("javascript", "data", "ftp", "file");

describe("normalizeLinkUrl", () => {
  test.prop([allowedSchemes, fc.string()])(
    "許可スキームを持つ URL は前後の空白だけ除いて返し、正規化は冪等",
    (scheme, body) => {
      const input = `${scheme}:${body}`;
      const normalized = normalizeLinkUrl(input);

      expect(normalized).toBe(input.trim());
      expect(isAllowedLinkUrl(normalized ?? "")).toBe(true);
      expect(normalizeLinkUrl(normalized ?? "")).toBe(normalized);
    }
  );

  test.prop([disallowedSchemes, fc.string()])(
    "許可されないスキームは null になる",
    (scheme, body) => {
      expect(normalizeLinkUrl(`${scheme}:${body}`)).toBeNull();
    }
  );

  test.prop([fc.stringMatching(/^[a-z][a-z0-9.-]*$/u)])(
    "スキームの無い入力には https を補う",
    (hostLike) => {
      expect(normalizeLinkUrl(hostLike)).toBe(`https://${hostLike}`);
    }
  );

  test.prop([allowedSchemes, fc.string()])(
    "前後の空白は結果を変えない",
    (scheme, body) => {
      const input = `${scheme}:${body}`;

      expect(normalizeLinkUrl(` \t${input}\n `)).toBe(normalizeLinkUrl(input));
    }
  );

  test("空文字と空白だけの入力は null", () => {
    expect(normalizeLinkUrl("")).toBeNull();
    expect(normalizeLinkUrl("   \n")).toBeNull();
  });
});

describe("normalizeLinkUrl のスキーム判定", () => {
  test("大文字のスキームも許可し、元の表記を残す", () => {
    expect(normalizeLinkUrl("HTTP://example.com")).toBe("HTTP://example.com");
    expect(isAllowedLinkUrl("HTTPS://example.com")).toBe(true);
  });

  test("Unicode の case folding で一致する文字も許可する", () => {
    expect(isAllowedLinkUrl("httpſ://example.com")).toBe(true);
    expect(normalizeLinkUrl("httpſ://example.com")).toBe("httpſ://example.com");
  });

  test("先頭以外のスキームは解釈しない", () => {
    expect(isAllowedLinkUrl("x http://example.com")).toBe(false);
    expect(normalizeLinkUrl("x http://example.com")).toBe(
      "https://x http://example.com"
    );
  });
});
