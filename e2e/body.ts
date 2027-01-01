import type { Screen } from "@e2e-dev/core";
import type { Browser } from "@e2e-dev/web";

/**
 * 本文エディタの値を入れ替える。contenteditable への fill は DOM だけを書き換えて
 * ProseMirror の state に載らないため、全選択してから貼り付ける。
 */
export const replaceBody = async (
  screen: Screen,
  browser: Browser,
  value: string
) => {
  const body = screen.getByLabel("本文");

  await body.waitFor();
  await body.click();
  await browser.keyboard.press("ControlOrMeta+a");
  await browser.keyboard.press("Backspace");
  await browser.evaluate(`(() => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement)) {
      throw new Error("本文エディタにフォーカスがありません");
    }
    const data = new DataTransfer();
    data.setData("text/plain", ${JSON.stringify(value)});
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      })
    );
    return true;
  })()`);
  // 貼り付けの入力を確実に下書きへ反映させてから画面の操作へ進む。
  await browser.keyboard.type("x");
  await browser.keyboard.press("Backspace");
};
