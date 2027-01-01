import type { Browser } from "@e2e-dev/web";
import { expect } from "e2e";

/** SSR で描かれた DOM に React がハンドラを付け終えるまで待つ。 */
export const waitForHydration = async (browser: Browser, selector: string) => {
  await expect
    .poll(
      async () =>
        await browser.evaluate<boolean>(
          `(() => { const el = document.querySelector(${JSON.stringify(selector)}); return el !== null && Object.keys(el).some((key) => key.startsWith("__reactFiber$")); })()`
        )
    )
    .toBe(true);
};
