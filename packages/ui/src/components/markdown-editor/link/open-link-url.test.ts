import { describe, expect, test } from "vite-plus/test";

import { openLinkUrl } from "./open-link-url";

const recordOpened = () => {
  const opened: { features: string; href: string; target: string }[] = [];

  return {
    opened,
    open: (href: string, target: string, features: string) => {
      opened.push({ features, href, target });
    },
  };
};

describe("openLinkUrl", () => {
  test("許可された URL を新しいタブで noopener / noreferrer 付きで開く", () => {
    const { open, opened } = recordOpened();

    openLinkUrl("https://example.com/path", open);

    expect(opened).toStrictEqual([
      {
        features: "noopener,noreferrer",
        href: "https://example.com/path",
        target: "_blank",
      },
    ]);
  });

  test("許可されない URL は開かない", () => {
    const { open, opened } = recordOpened();

    openLinkUrl("ftp://example.com", open);

    expect(opened).toStrictEqual([]);
  });
});
