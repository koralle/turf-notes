import { Save } from "lucide-react";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { LoadingSpinner } from ".";
import { Button } from "../button";

/** アイコン枠の中の [待機中のアイコン, 回転する LoaderCircle]。 */
const boxes = (button: Element) => {
  const [idle, spinner] = button.querySelectorAll(":scope > span > span");

  if (!(idle instanceof HTMLElement) || !(spinner instanceof HTMLElement)) {
    throw new TypeError("アイコン枠が見つからない");
  }

  return { idle, spinner };
};

test("保留中のあいだだけ、アイコンが回転する LoaderCircle に変わる", async () => {
  const gate = Promise.withResolvers<undefined>();

  await render(
    <Button
      action={async () => {
        await gate.promise;
      }}
      startIcon={<LoadingSpinner idle={<Save />} />}
      variant="primary"
    >
      保存する
    </Button>
  );

  const button = page.getByRole("button", { name: "保存する" }).element();

  const before = boxes(button);

  expect(getComputedStyle(before.idle).display).toBe("block");
  expect(getComputedStyle(before.spinner).display).toBe("none");

  await userEvent.click(button);
  await expect.element(button).toHaveAttribute("data-pending", "true");

  const pending = boxes(button);

  expect(getComputedStyle(pending.idle).display).toBe("none");
  expect(getComputedStyle(pending.spinner).display).toBe("block");
  expect(getComputedStyle(pending.spinner).animationName).toBe("spin");

  gate.resolve(undefined);
});
