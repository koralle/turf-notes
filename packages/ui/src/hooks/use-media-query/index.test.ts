import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { useMediaQuery } from ".";

const Probe = ({ fallback }: { fallback?: boolean | undefined }) => {
  const matches = useMediaQuery("(min-width: 768px)", fallback);

  return createElement("span", null, String(matches));
};

describe("useMediaQuery の SSR", () => {
  test("サーバーでは fallback を返す", () => {
    expect(renderToString(createElement(Probe))).toContain("false");
    expect(renderToString(createElement(Probe, { fallback: true }))).toContain(
      "true"
    );
  });
});
