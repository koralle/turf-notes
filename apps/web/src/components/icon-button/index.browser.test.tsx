import { X } from "lucide-react";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { IconButton } from ".";

test("label が読み上げ名になり、押すと pending になる", async () => {
  const gate = Promise.withResolvers<undefined>();

  await render(
    <IconButton
      action={async () => {
        await gate.promise;
      }}
      label="検索をクリア"
    >
      <X aria-hidden="true" />
    </IconButton>
  );

  const button = page.getByRole("button", { name: "検索をクリア" });
  await userEvent.click(button);

  await expect.element(button).toHaveAttribute("data-pending", "true");

  gate.resolve(undefined);
  await expect.element(button).not.toHaveAttribute("data-pending");
});
