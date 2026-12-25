import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import {
  themeColorDark,
  themeColorLight,
  themeStorageKey,
} from "../hooks/use-theme";
import { RootDocument } from "./__root";

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

test("root はドキュメントの骨格とテーマ同期を描く", async () => {
  const rootRoute = createRootRoute({ shellComponent: RootDocument });

  const indexRoute = createRoute({
    component: () => <p>本文</p>,
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: rootRoute.addChildren([indexRoute]),
  });

  const screen = await render(<RouterProvider router={router} />);

  const themeScript = [...document.scripts].find((script) =>
    script.textContent.includes(themeStorageKey)
  );

  expect(document.documentElement.lang).toBe("ja");
  expect(
    document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
  ).toBe(themeColorLight);
  expect(themeScript?.textContent).toContain(themeStorageKey);
  expect(screen.container.textContent).toContain("本文");

  localStorage.setItem(themeStorageKey, "dark");
  window.dispatchEvent(new StorageEvent("storage", { key: themeStorageKey }));

  await expect
    .poll(() => document.documentElement.classList.contains("dark"))
    .toBe(true);
  await expect
    .poll(() =>
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content")
    )
    .toBe(themeColorDark);
});
