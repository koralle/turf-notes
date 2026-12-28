import { describe, expect, test } from "vite-plus/test";

import { assertSameOrigin } from "./origin";

const host = "turf-notes.example.com";

const expectForbidden = (headers: Headers) => {
  expect(() => {
    assertSameOrigin(headers);
  }).toThrow(expect.objectContaining({ code: "FORBIDDEN", status: 403 }));
};

describe("assertSameOrigin", () => {
  test("Sec-Fetch-Site: same-origin は通す", () => {
    expect(() => {
      assertSameOrigin(new Headers({ host, "sec-fetch-site": "same-origin" }));
    }).not.toThrow();
  });

  test.each(["same-site", "cross-site", "none"])(
    "Sec-Fetch-Site: %s は拒否する",
    (fetchSite) => {
      expectForbidden(new Headers({ host, "sec-fetch-site": fetchSite }));
    }
  );

  test("Sec-Fetch-Site が無く Origin が Host と一致すれば通す", () => {
    expect(() => {
      assertSameOrigin(new Headers({ host, origin: `https://${host}` }));
    }).not.toThrow();
  });

  test("Sec-Fetch-Site が無く Origin が Host と不一致なら拒否する", () => {
    expectForbidden(new Headers({ host, origin: "https://other.example.com" }));
  });

  test('Sec-Fetch-Site が無く Origin が "null" なら拒否する', () => {
    expectForbidden(new Headers({ host, origin: "null" }));
  });

  test("Sec-Fetch-Site が無く Origin が http / https 以外なら拒否する", () => {
    expectForbidden(new Headers({ host, origin: `ftp://${host}` }));
  });

  test("両ヘッダーが無ければ通す", () => {
    expect(() => {
      assertSameOrigin(new Headers({ host }));
    }).not.toThrow();
  });
});
